import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { CreditCard, Gift, Smartphone, Landmark, Minus, Plus } from "lucide-react";
import { fleetQuery } from "@/modules/frota/queries";
import { PaymentStep } from "@/modules/reservas/components/PaymentStep";
import {
  submitBooking,
  type SubmitInput,
  type SubmitResult,
} from "@/modules/reservas/submit.functions";
import {
  availabilityQuery,
  availabilityInputSchema,
} from "@/modules/reservas/availability.functions";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  quoteQuery,
  saveDraft,
  type DraftInput,
  type QuoteInput,
} from "@/modules/reservas/booking.functions";
import { bookingSearchSchema, describeLocation } from "@/modules/reservas/search";
import {
  ageAt,
  checkDriverAge,
  MIN_LICENCE_YEARS,
  rentalDays,
  validateDates,
  YOUNG_DRIVER_FEE_MAX,
  YOUNG_DRIVER_FEE_PER_DAY,
} from "@/modules/reservas/rules";
import {
  eur,
  extras,
  paymentModes,
  protectionPackages,
  quote,
  type ExtraId,
  type PaymentModeId,
  type ProtectionId,
} from "@/modules/reservas/pricing";
import { saveConfirmed, type PaymentMethod } from "@/modules/reservas/draft";
import { CancellationNotice } from "@/modules/reservas/components/CancellationNotice";
import { CustomerForm } from "@/modules/reservas/components/CustomerForm";
import type { CustomerDetails } from "@/modules/clientes/types";
import { BookingWidget } from "@/components/jcb/BookingWidget";
import { VehicleCard } from "@/components/jcb/VehicleCard";
import { StepProgress } from "@/components/jcb/primitives";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { pointsForOnlinePayment } from "@/modules/clientes/points";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reserva/")({
  validateSearch: bookingSearchSchema.extend({ rascunho: z.string().uuid().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(fleetQuery()),
  head: () => ({
    meta: [
      { title: t.booking.metaTitle },
      { name: "description", content: t.booking.metaDescription },
      { property: "og:title", content: t.booking.metaTitle },
      { property: "og:description", content: t.booking.ogDescription },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReservaPage,
});

function ReservaPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { data: fleet } = useSuspenseQuery(fleetQuery());
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [vehicleId, setVehicleId] = useState<string | undefined>(search.viatura);
  const resumed = useMemo(() => {
    if (typeof window === "undefined" || !search.rascunho) return null;
    try {
      const raw = sessionStorage.getItem(`jcb:rascunho:${search.rascunho}`);
      return raw
        ? (JSON.parse(raw) as {
            step: number;
            protection: ProtectionId;
            extras: Partial<Record<ExtraId, number>>;
            paymentMode: PaymentModeId;
          })
        : null;
    } catch {
      return null;
    }
  }, [search.rascunho]);
  const [protection, setProtection] = useState<ProtectionId>(resumed?.protection ?? "base");
  const [extraQty, setExtraQty] = useState<Partial<Record<ExtraId, number>>>(resumed?.extras ?? {});
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const [paymentMode, setPaymentMode] = useState<PaymentModeId>(resumed?.paymentMode ?? "online");
  useEffect(() => {
    if (resumed && resumed.step > 0) {
      setStep(Math.min(resumed.step, 1));
      setMaxReached(Math.min(resumed.step, 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [method, setMethod] = useState<PaymentMethod>("cartao");
  const [hasCreditCard, setHasCreditCard] = useState(false);

  const pickup = search.levData ? new Date(search.levData) : null;
  const dropoff = search.devData ? new Date(search.devData) : null;
  const itineraryError = search.levData
    ? validateDates(pickup, dropoff)
    : t.booking.itineraryMissing;
  // Depois do passo 3, a data de nascimento prevalece sobre a idade indicada no itinerário.
  const driverAge = customer && pickup ? ageAt(customer.dataNascimento, pickup) : search.idade;
  const age = checkDriverAge(driverAge ?? NaN);
  const itineraryOk = !itineraryError && age.ok;
  const days = pickup && dropoff ? rentalDays(pickup, dropoff) : 0;
  const chosen = fleet.find((v) => v.id === vehicleId);
  // Alterar o itinerário pode invalidar a escolha anterior (datas ou idade mínima da viatura).
  const vehicle = chosen && itineraryOk && (driverAge ?? 0) >= chosen.minAge ? chosen : undefined;

  const available = useMemo(
    () => fleet.filter((v) => v.available && (!search.tipo || v.type === search.tipo)),
    [fleet, search.tipo],
  );
  const availabilityInput = useMemo(() => {
    const parsed = availabilityInputSchema.safeParse({
      ...search,
      idade: driverAge ?? search.idade,
    });
    return parsed.success ? parsed.data : null;
  }, [search, driverAge]);
  const availability = useQuery({
    ...availabilityQuery(availabilityInput!),
    enabled: Boolean(availabilityInput) && itineraryOk,
  });

  // Orçamento oficial (servidor). O cálculo local serve só como pré-visualização imediata.
  const deliveryFee = availability.data?.ok
    ? (availability.data.delivery.pickup?.fee ?? 0) + (availability.data.delivery.dropoff?.fee ?? 0)
    : 0;
  const quoteInput: QuoteInput | null =
    vehicle && availabilityInput
      ? {
          search: availabilityInput,
          vehicleId: vehicle.id,
          protection,
          extras: extraQty,
          paymentMode,
          pointsToUse: 0,
          deliveryFee,
        }
      : null;
  const serverQuote = useQuery(quoteQuery(quoteInput));
  const localQuote = vehicle
    ? quote({
        vehicle,
        days,
        youngDriver: age.youngDriver,
        protection,
        extras: extraQty,
        paymentMode,
      })
    : null;
  const q = serverQuote.data ?? localQuote;

  // Rascunho no servidor: guardado ao avançar de passo; após os dados pessoais envia o link de retoma.
  const [draftId, setDraftId] = useState<string | undefined>(search.rascunho);
  const draft = useMutation({
    mutationFn: (input: DraftInput) => saveDraft({ data: input }),
    onSuccess: (r) => {
      if (r.draftId) setDraftId(r.draftId);
    },
  });
  const lastSaved = useRef<string>("");
  useEffect(() => {
    if (!quoteInput || step === 0) return;
    const payload: DraftInput = {
      ...quoteInput,
      ...(draftId ? { draftId } : {}),
      step,
      sendResumeEmail: Boolean(customer) && step >= 3,
      ...(customer ? { customer } : {}),
    };
    const key = JSON.stringify(payload);
    if (key === lastSaved.current) return;
    lastSaved.current = key;
    draft.mutate(payload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, quoteInput, customer, draftId]);

  function saveCustomer(c: CustomerDetails) {
    setCustomer(c);
    const realAge = pickup ? ageAt(c.dataNascimento, pickup) : driverAge;
    if (realAge !== undefined && realAge !== driverAge) toast.info(t.booking.ageUpdated(realAge));
    go(3);
  }

  function go(i: number) {
    setStep(i);
    setMaxReached((m) => Math.max(m, i));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const [submission, setSubmission] = useState<SubmitResult | null>(null);
  const submit = useMutation({
    mutationFn: (input: SubmitInput) => submitBooking({ data: input }),
    onSuccess: (r) => setSubmission(r),
  });

  function confirm() {
    if (!vehicle || !q || !customer || !hasCreditCard || !quoteInput) return;
    if (!draftId) {
      // Sem base de dados (dev de UI): mantém o fluxo local antigo
      const ref = `JCB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      finish(ref);
      return;
    }
    submit.mutate({
      ...quoteInput,
      draftId,
      step: 3,
      customer,
      sendResumeEmail: false,
      paymentMethod: method,
      acceptTerms: true,
      hasCreditCard: true,
    });
  }

  function finish(ref: string) {
    if (!vehicle || !q || !customer) return;
    saveConfirmed({
      ref,
      createdAt: new Date().toISOString(),
      search,
      vehicleId: vehicle.id,
      days,
      protection,
      extras: extraQty,
      paymentMode,
      paymentMethod: method,
      customer,
      total: q.total,
      youngDriverFee: q.young,
      points: serverQuote.data?.pointsEarned ?? pointsForOnlinePayment(q.payNow),
      payNow: q.payNow,
      payAtCounter: q.payAtCounter,
      deductible: q.deductible,
    });
    navigate({ to: "/reserva/confirmacao", search: { ref } });
  }

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-4xl uppercase">{t.booking.title}</h1>
        <StepProgress
          steps={t.booking.steps}
          current={step}
          maxReached={maxReached}
          onSelect={go}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <section aria-live="polite">
            {step === 0 && (
              <div className="space-y-6">
                {!itineraryOk && (
                  <div className="space-y-3">
                    {search.levData && (
                      <p
                        role="alert"
                        className="rounded-[var(--radius-card)] border-l-4 border-destructive bg-card p-3 text-sm font-medium text-destructive"
                      >
                        {itineraryError ?? age.message}
                      </p>
                    )}
                    <BookingWidget
                      key={JSON.stringify(search)}
                      initial={search}
                      title={t.booking.yourItinerary}
                      className="max-w-md"
                    />
                  </div>
                )}
                {itineraryOk && (
                  <>
                    <details className="rounded-[var(--radius-card)] bg-card p-4">
                      <summary className="cursor-pointer text-sm font-semibold">
                        {t.booking.changeItinerary}
                      </summary>
                      <BookingWidget
                        key={JSON.stringify(search)}
                        initial={search}
                        title={t.booking.itinerary}
                        className="mt-4 max-w-md shadow-none"
                      />
                    </details>
                    {availability.isPending && (
                      <p className="text-sm text-muted-foreground">{t.availability.searching}</p>
                    )}
                    {availability.data && !availability.data.ok && (
                      <p
                        role="alert"
                        className="rounded-[var(--radius-card)] border-l-4 border-destructive bg-card p-3 text-sm font-medium text-destructive"
                      >
                        {t.availability.errors[availability.data.error] ?? availability.data.error}
                      </p>
                    )}
                    {availability.data?.ok && (
                      <>
                        <p className="text-sm text-muted-foreground">
                          {t.booking.available(
                            availability.data.results.length,
                            availability.data.days,
                          )}
                          {" · "}
                          {t.availability.station(availability.data.stationName)}
                          {availability.data.delivery.pickup && (
                            <>
                              {" · "}
                              {t.availability.delivery(
                                availability.data.delivery.pickup.km,
                                eur(availability.data.delivery.pickup.fee),
                              )}
                            </>
                          )}
                        </p>
                        <p className="text-sm font-semibold">
                          {t.widget.licenceNotice(MIN_LICENCE_YEARS)}
                        </p>
                        <div className="grid gap-6 sm:grid-cols-2">
                          {availability.data.results.map((r) => {
                            const v = r.vehicle;
                            const blocked = r.blockedByAge || !v.available;
                            return (
                              <VehicleCard
                                key={v.id}
                                vehicle={v}
                                priceLabel={
                                  <div>
                                    <p className="font-display text-3xl font-extrabold">
                                      {eur(r.total)}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {t.booking.totalLine(r.days, eur(r.excess))}
                                    </p>
                                    {r.young > 0 && (
                                      <p className="text-xs font-semibold">
                                        {t.booking.youngIncluded(eur(r.young))}
                                      </p>
                                    )}
                                  </div>
                                }
                                action={
                                  <Button
                                    variant={vehicleId === v.id ? "ink" : "cta"}
                                    size="sm"
                                    disabled={blocked}
                                    onClick={() => {
                                      setVehicleId(v.id);
                                      go(1);
                                    }}
                                  >
                                    {r.blockedByAge
                                      ? t.vehicle.minAgeShort(v.minAge)
                                      : vehicleId === v.id
                                        ? t.booking.selected
                                        : t.booking.choose}
                                  </Button>
                                }
                              />
                            );
                          })}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {step === 1 && vehicle && (
              <div className="space-y-8">
                <div>
                  <h2 className="mb-4 text-3xl uppercase">{t.booking.protectionTitle}</h2>
                  <div className="grid gap-3 md:grid-cols-3">
                    {protectionPackages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setProtection(p.id)}
                        aria-pressed={protection === p.id}
                        className={cn(
                          "rounded-[var(--radius-card)] border-2 bg-card p-4 text-left",
                          protection === p.id
                            ? "border-brand ring-2 ring-brand"
                            : "border-border hover:border-brand",
                        )}
                      >
                        <p className="font-display text-xl font-extrabold uppercase">{p.name}</p>
                        <p className="text-sm text-muted-foreground">{p.description}</p>
                        <p className="mt-2 text-sm">
                          {t.booking.deductible}:{" "}
                          <strong>
                            {eur(Math.round(vehicle.deductible * p.deductibleFactor))}
                          </strong>
                        </p>
                        <p className="mt-1 font-semibold">
                          {p.perDay ? `+${eur(p.perDay)}${t.common.perDay}` : t.booking.included}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="mb-4 text-3xl uppercase">{t.booking.extrasTitle}</h2>
                  <ul className="divide-y divide-border rounded-[var(--radius-card)] bg-card">
                    {extras.map((e) => {
                      const n = extraQty[e.id] ?? 0;
                      const set = (v: number) =>
                        setExtraQty((s) => ({ ...s, [e.id]: Math.max(0, Math.min(e.max, v)) }));
                      return (
                        <li key={e.id} className="flex items-center justify-between gap-3 p-4">
                          <div>
                            <p className="font-semibold">{e.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {eur(e.perDay)}
                              {t.common.perDay}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              aria-label={t.booking.remove(e.name)}
                              onClick={() => set(n - 1)}
                              disabled={n === 0}
                            >
                              <Minus />
                            </Button>
                            <span className="w-6 text-center font-bold" aria-live="polite">
                              {n}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              aria-label={t.booking.add(e.name)}
                              onClick={() => set(n + 1)}
                              disabled={n >= e.max}
                            >
                              <Plus />
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <Button variant="cta" size="lg" onClick={() => go(2)}>
                  {t.booking.continue}
                </Button>
              </div>
            )}

            {step === 2 && vehicle && pickup && (
              <div className="rounded-[var(--radius-card)] bg-card p-5">
                <h2 className="mb-4 text-3xl uppercase">{t.booking.steps[2]}</h2>
                <CustomerForm
                  draftId={draftId}
                  pickup={pickup}
                  vehicleMinAge={vehicle.minAge}
                  defaultValues={customer ?? undefined}
                  onSubmit={saveCustomer}
                />
              </div>
            )}

            {step === 3 && q && (
              <div className="space-y-6">
                <div>
                  <h2 className="mb-4 text-3xl uppercase">{t.booking.paymentMode}</h2>
                  <div className="grid gap-3 md:grid-cols-3">
                    {paymentModes.map((m) => {
                      const modeTotal = vehicle
                        ? quote({
                            vehicle,
                            days,
                            youngDriver: age.youngDriver,
                            protection,
                            extras: extraQty,
                            paymentMode: m.id,
                          }).total
                        : 0;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMode(m.id)}
                          aria-pressed={paymentMode === m.id}
                          className={cn(
                            "rounded-[var(--radius-card)] border-2 bg-card p-4 text-left",
                            paymentMode === m.id
                              ? "border-brand ring-2 ring-brand"
                              : "border-border hover:border-brand",
                          )}
                        >
                          <p className="font-semibold">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.note}</p>
                          <p className="mt-2 font-display text-2xl font-extrabold">
                            {eur(modeTotal)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {paymentMode !== "balcao" && (
                  <div>
                    <h3 className="mb-3 text-2xl uppercase">{t.booking.method}</h3>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["cartao", t.pricing.methods.cartao, CreditCard],
                          ["mbway", t.pricing.methods.mbway, Smartphone],
                          ["multibanco", t.pricing.methods.multibanco, Landmark],
                        ] as const
                      ).map(([id, label, I]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setMethod(id)}
                          aria-pressed={method === id}
                          className={cn(
                            "flex items-center gap-2 rounded-[var(--radius-btn)] border-2 px-4 py-2 font-semibold",
                            method === id
                              ? "border-brand bg-ink text-brand"
                              : "border-border bg-card",
                          )}
                        >
                          <I className="size-4" />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <label className="flex items-start gap-2 rounded-[var(--radius-card)] border-l-4 border-brand bg-card p-4 text-sm">
                  <input
                    type="checkbox"
                    checked={hasCreditCard}
                    onChange={(e) => setHasCreditCard(e.target.checked)}
                    className="mt-0.5 size-4"
                  />
                  <span>
                    {t.booking.creditCardBefore}
                    <strong>{t.booking.creditCard}</strong>
                    {t.booking.creditCardAfter(vehicle ? eur(vehicle.deposit) : "")}
                  </span>
                </label>
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-[var(--radius-card)] bg-brand p-4 text-brand-foreground"
                >
                  <Gift className="size-6 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">
                      {q.payNow > 0
                        ? t.points.bookingEarn(pointsForOnlinePayment(q.payNow))
                        : t.points.bookingNone}
                    </p>
                    <p className="text-sm">
                      {t.points.name}: {t.points.bookingHint}
                    </p>
                  </div>
                </div>
                <CancellationNotice />
                {submission ? (
                  <PaymentStep submission={submission} onDone={finish} />
                ) : (
                  <>
                    <Button
                      variant="cta"
                      size="xl"
                      disabled={!hasCreditCard || submit.isPending}
                      onClick={confirm}
                    >
                      {submit.isPending
                        ? t.payment.processing
                        : paymentMode === "balcao"
                          ? t.booking.confirm
                          : t.booking.payAndConfirm(eur(q.payNow))}
                    </Button>
                    {submit.isError && (
                      <p className="text-sm text-destructive">{t.payment.failed}</p>
                    )}
                  </>
                )}
              </div>
            )}

            {step > 0 && !vehicle && (
              <p className="rounded-[var(--radius-card)] bg-card p-4">
                {t.booking.chooseVehicleFirst}{" "}
                <button className="underline" onClick={() => go(0)}>
                  {t.booking.backToStep1}
                </button>
              </p>
            )}
          </section>

          <aside className="lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-[var(--radius-card)] border-t-4 border-brand bg-ink p-5 text-ink-foreground">
              <h2 className="mb-3 text-2xl uppercase text-brand">{t.booking.summary}</h2>
              <dl className="space-y-2 text-sm">
                <Row
                  k={t.booking.pickup}
                  v={`${describeLocation(search.lev, search.levMorada)}${pickup ? ` · ${pickup.toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })}` : ""}`}
                />
                <Row
                  k={t.booking.dropoff}
                  v={`${describeLocation(search.dev, search.devMorada)}${dropoff ? ` · ${dropoff.toLocaleString("pt-PT", { dateStyle: "short", timeStyle: "short" })}` : ""}`}
                />
                <Row
                  k={t.booking.driver}
                  v={driverAge ? t.booking.driverAge(driverAge, age.youngDriver) : "—"}
                />
                <Row k={t.booking.vehicle} v={chosen?.name ?? "—"} />
              </dl>
              {q && (
                <dl className="mt-4 space-y-1 border-t border-sidebar-border pt-4 text-sm">
                  <Row k={t.booking.rental(days)} v={eur(q.base)} />
                  {q.young > 0 && (
                    <Row
                      k={`${t.booking.youngFee} (${t.booking.youngFeeDetail(YOUNG_DRIVER_FEE_PER_DAY, YOUNG_DRIVER_FEE_MAX)})`}
                      v={eur(q.young)}
                    />
                  )}
                  {q.protection > 0 && <Row k={t.booking.protection} v={eur(q.protection)} />}
                  {q.extrasTotal > 0 && <Row k={t.booking.extras} v={eur(q.extrasTotal)} />}
                  {step === 3 && <Row k={t.booking.modeAdjustment} v={eur(q.total - q.subtotal)} />}
                  <Row k={t.booking.deductible} v={eur(q.deductible)} />
                  <div className="flex justify-between border-t border-sidebar-border pt-2 font-display text-2xl font-extrabold">
                    <span>{t.booking.total}</span>
                    <span className="text-brand">{eur(step === 3 ? q.total : q.subtotal)}</span>
                  </div>
                  <p className="text-xs opacity-70">{t.booking.vatIncluded}</p>
                </dl>
              )}
            </div>
            <Link to="/contacto" className="mt-3 block text-center text-sm underline">
              {t.booking.help}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="opacity-70">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
