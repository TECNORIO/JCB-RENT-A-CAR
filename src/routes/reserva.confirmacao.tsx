import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { getBookingStatus } from "@/modules/reservas/submit.functions";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { loadConfirmed, type ConfirmedBooking } from "@/modules/reservas/draft";
import { t } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import { vehicleQuery } from "@/modules/frota/queries";
import { eur, extras, paymentModes, protectionPackages } from "@/modules/reservas/pricing";
import { describeLocation } from "@/modules/reservas/search";
import { CancellationNotice } from "@/modules/reservas/components/CancellationNotice";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reserva/confirmacao")({
  validateSearch: z.object({ ref: z.string().optional() }),
  head: () => ({
    meta: [
      { title: t.confirmation.metaTitle },
      { name: "description", content: t.confirmation.metaDescription },
      { property: "og:title", content: t.confirmation.metaTitle },
      { property: "og:description", content: t.confirmation.ogDescription },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Confirmacao,
});

function Confirmacao() {
  const [b, setB] = useState<ConfirmedBooking | null | undefined>(undefined);
  useEffect(() => setB(loadConfirmed()), []);
  const { data: v } = useQuery({
    ...vehicleQuery(b?.vehicleId ?? ""),
    enabled: Boolean(b?.vehicleId),
  });
  const { ref: refParam } = Route.useSearch();
  const live = useQuery({
    queryKey: ["estado-reserva", refParam],
    queryFn: () => getBookingStatus({ data: { ref: refParam! } }),
    enabled: Boolean(refParam),
    refetchInterval: (q) => (q.state.data?.status === "pendente_pagamento" ? 3000 : false),
  });

  if (b === undefined) return <div className="py-20" />;
  if (!b)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-4xl uppercase">{t.confirmation.empty}</h1>
        <Button asChild variant="cta" className="mt-6">
          <Link to="/reserva">{t.common.makeBooking}</Link>
        </Button>
      </div>
    );

  const mode = paymentModes.find((m) => m.id === b.paymentMode)!;
  const fmt = (s?: string) =>
    s ? new Date(s).toLocaleString("pt-PT", { dateStyle: "long", timeStyle: "short" }) : "—";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-[var(--radius-modal)] bg-ink p-6 text-ink-foreground">
        <CheckCircle2 className="size-10 text-available" />
        <h1 className="mt-3 text-4xl uppercase">{t.confirmation.title}</h1>
        <p className="mt-1">
          {t.confirmation.reference}
          <strong className="text-brand">{b.ref}</strong>
          {t.confirmation.sentTo(b.customer.email)}
        </p>
        {live.data && (
          <p className="mt-2 text-sm" data-testid="estado-reserva">
            {t.confirmationStatus[live.data.status] ?? live.data.status}
            {live.data.vehicle ? ` · ${live.data.vehicle}` : ""}
          </p>
        )}
      </div>
      <dl className="mt-6 divide-y divide-border rounded-[var(--radius-card)] border-l-4 border-brand bg-muted">
        {[
          [t.booking.vehicle, v?.name ?? b.vehicleId],
          [
            t.booking.pickup,
            `${describeLocation(b.search.lev, b.search.levMorada)} · ${fmt(b.search.levData)}`,
          ],
          [
            t.booking.dropoff,
            `${describeLocation(b.search.dev, b.search.devMorada)} · ${fmt(b.search.devData)}`,
          ],
          [t.confirmation.duration, t.common.days(b.days)],
          [t.booking.protection, protectionPackages.find((p) => p.id === b.protection)?.name ?? ""],
          [
            t.booking.extras,
            extras
              .filter((e) => b.extras[e.id])
              .map((e) => `${e.name} ×${b.extras[e.id]}`)
              .join(", ") || t.confirmation.none,
          ],
          [t.booking.driver, t.confirmation.driver(b.customer.nome, b.customer.nif)],
          ...(b.youngDriverFee > 0 ? [[t.booking.youngFee, eur(b.youngDriverFee)]] : []),
          [t.confirmation.mode, mode.name],
          [
            t.booking.method,
            b.paymentMode === "balcao"
              ? t.confirmation.atCounter
              : t.pricing.methods[b.paymentMethod],
          ],
          [t.booking.deductible, eur(b.deductible)],
          [t.confirmation.paidNow, eur(b.payNow)],
          [t.confirmation.payAtCounter, eur(b.payAtCounter)],
          ...(b.points > 0 ? [[t.points.name, t.confirmation.pointsValue(b.points)]] : []),
        ].map(([k, val]) => (
          <div key={k} className="flex justify-between gap-4 p-3 text-sm">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-medium">{val}</dd>
          </div>
        ))}
        <div className="flex justify-between p-3 font-display text-2xl font-extrabold">
          <dt>{t.booking.total}</dt>
          <dd>{eur(b.total)}</dd>
        </div>
      </dl>
      <div className="mt-6">
        <CancellationNotice />
      </div>
      <Button asChild variant="ink" className="mt-6">
        <Link to="/">{t.common.backHome}</Link>
      </Button>
    </div>
  );
}
