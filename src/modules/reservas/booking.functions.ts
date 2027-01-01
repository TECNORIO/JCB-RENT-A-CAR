// Funções de servidor da reserva: orçamento oficial, rascunho e retoma.
import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { fleet } from "@/data/fleet";
import { t } from "@/i18n";
import { defaultStation } from "@/modules/locais/stations.functions";
import { availabilityInputSchema } from "./availability.functions";
import {
  extras as staticExtras,
  protectionPackages,
  type ExtraId,
  type PaymentModeId,
  type ProtectionId,
} from "./pricing";
import { composeQuote, type Quote, type QuotePrices } from "./quote";
import { MIN_RENTAL_DAYS, rentalDays, YOUNG_DRIVER_AGE } from "./rules";

const extrasSchema = z
  .record(z.enum(["gps", "cadeira", "condutor", "km"]), z.number().int().min(0).max(3))
  .default({});

export const quoteInputSchema = z.object({
  search: availabilityInputSchema,
  vehicleId: z.string().min(1).max(32),
  protection: z.enum(["base", "plus", "total"]).default("base"),
  extras: extrasSchema,
  paymentMode: z.enum(["online", "misto", "balcao"]).default("online"),
  pointsToUse: z.number().int().min(0).max(100_000).default(0),
  deliveryFee: z.number().min(0).default(0), // vindo da pesquisa (já validado pelo servidor)
});
export type QuoteInput = z.infer<typeof quoteInputSchema>;

function staticPrices(input: QuoteInput, perDay: number): QuotePrices {
  const prot = protectionPackages.find((p) => p.id === input.protection) ?? protectionPackages[0];
  return {
    perDay,
    coveragePerDay: prot.perDay,
    coverageExcessFactor: prot.deductibleFactor,
    extras: staticExtras.map((e) => ({
      id: e.id,
      perDay: e.perDay,
      qty: Math.min(e.max, input.extras[e.id] ?? 0),
      name: e.name,
    })),
    deliveryFee: input.deliveryFee,
  };
}

async function buildQuote(input: QuoteInput): Promise<Quote> {
  const pickup = new Date(input.search.levData);
  const dropoff = new Date(input.search.devData);
  const days = rentalDays(pickup, dropoff);
  if (days < MIN_RENTAL_DAYS) throw new Error("reserva_minima_2_dias");
  const youngDriver = input.search.idade < YOUNG_DRIVER_AGE;
  const labels = t.quoteLines;
  const { hasDatabase } = await import("@/lib/db.server");
  if (!hasDatabase()) {
    const v = fleet.find((x) => x.id === input.vehicleId);
    if (!v) throw new Error("categoria_invalida");
    return composeQuote({
      vehicle: v,
      days,
      youngDriver,
      paymentMode: input.paymentMode,
      pointsToUse: input.pointsToUse,
      prices: staticPrices(input, v.pricePerDay),
      labels,
    });
  }
  const { getCatalogItem } = await import("@/modules/frota/repository.server");
  const { loadPriceInputs } = await import("./repository.server");
  const v = await getCatalogItem(input.vehicleId);
  if (!v) throw new Error("categoria_invalida");
  const p = await loadPriceInputs({
    categoryCode: input.vehicleId,
    stationId: input.search.balcao ?? defaultStation.id,
    pickupDate: pickup.toISOString().slice(0, 10),
    days,
    protection: input.protection,
    extras: input.extras,
  });
  if (!p) throw new Error("sem_tarifa");
  const prices: QuotePrices = {
    perDay: p.perDay,
    coveragePerDay: p.coverage?.perDay ?? 0,
    coverageExcessFactor: p.coverage?.excessFactor ?? 1,
    extras: p.extras.map((e) => ({
      id: e.id,
      perDay: e.perDay,
      qty: Math.min(e.max, input.extras[e.id] ?? 0),
      name: e.name,
    })),
    deliveryFee: input.deliveryFee,
  };
  return composeQuote({
    vehicle: v,
    days,
    youngDriver,
    paymentMode: input.paymentMode,
    pointsToUse: input.pointsToUse,
    prices,
    labels,
  });
}

export const getQuote = createServerFn({ method: "POST" })
  .validator((raw: unknown) => quoteInputSchema.parse(raw))
  .handler(async ({ data }) => buildQuote(data));

export const quoteQuery = (input: QuoteInput | null) =>
  queryOptions({
    queryKey: ["orcamento", input],
    queryFn: () => getQuote({ data: input! }),
    enabled: Boolean(input),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });

// ---- Rascunho -------------------------------------------------------------
const customerSchema = z.object({
  nome: z.string().min(2).max(120),
  email: z.string().email().max(160),
  telemovel: z.string().max(30).optional(),
  dataNascimento: z.string().optional(),
  documentoId: z.string().max(40).optional(),
  cartaConducao: z.string().max(40).optional(),
  morada: z.string().max(200).optional(),
  moradaFaturacao: z.string().max(200).optional(),
  nif: z.string().max(20).optional(),
});

export const draftInputSchema = quoteInputSchema.extend({
  draftId: z.string().uuid().optional(),
  step: z.number().int().min(0).max(3),
  customer: customerSchema.optional(),
  sendResumeEmail: z.boolean().default(false),
});
export type DraftInput = z.infer<typeof draftInputSchema>;

export const saveDraft = createServerFn({ method: "POST" })
  .validator((raw: unknown) => draftInputSchema.parse(raw))
  .handler(
    async ({
      data,
    }): Promise<{
      draftId: string | null;
      resumeToken: string | null;
      expiresAt: string | null;
      quote: Quote;
    }> => {
      const quote = await buildQuote(data);
      const { hasDatabase } = await import("@/lib/db.server");
      if (!hasDatabase()) return { draftId: null, resumeToken: null, expiresAt: null, quote };
      const { upsertDraft, attachCustomerToDraft } = await import("./repository.server");
      const s = data.search;
      const row = await upsertDraft({
        ...(data.draftId ? { id: data.draftId } : {}),
        stationId: s.balcao ?? defaultStation.id,
        categoryCode: data.vehicleId,
        pickupKind: s.lev,
        ...(s.levMorada ? { pickupAddress: s.levMorada } : {}),
        returnKind: s.dev,
        ...(s.devMorada ? { returnAddress: s.devMorada } : {}),
        pickupAt: new Date(s.levData).toISOString(),
        returnAt: new Date(s.devData).toISOString(),
        driverAge: s.idade,
        licenceYears: s.carta,
        segment: s.tipo,
        state: {
          step: data.step,
          protection: data.protection,
          extras: data.extras,
          paymentMode: data.paymentMode,
          pointsToUse: data.pointsToUse,
          deliveryFee: data.deliveryFee,
          search: s,
        },
        totals: {
          subtotal: quote.subtotal,
          discounts: quote.pointsDiscount - Math.min(0, quote.modeAdjustment),
          total: quote.total,
          deposit: quote.deposit,
          pointsUsed: quote.pointsUsed,
        },
      });
      if (data.customer) {
        await attachCustomerToDraft(row.id, {
          email: data.customer.email,
          fullName: data.customer.nome,
          ...(data.customer.telemovel ? { phone: data.customer.telemovel } : {}),
          ...(data.customer.dataNascimento ? { birthDate: data.customer.dataNascimento } : {}),
          ...(data.customer.nif ? { nif: data.customer.nif } : {}),
          ...(data.customer.documentoId ? { idDocNumber: data.customer.documentoId } : {}),
          ...(data.customer.cartaConducao ? { licenceNumber: data.customer.cartaConducao } : {}),
          ...(data.customer.morada ? { address: data.customer.morada } : {}),
          ...(data.customer.moradaFaturacao
            ? { billingAddress: data.customer.moradaFaturacao }
            : {}),
        });
        if (data.sendResumeEmail) {
          const { email } = await import("@/integrations/email/index.server");
          const base = process.env["PUBLIC_SITE_URL"] ?? "https://jcbrentacar.com";
          await email.send({
            to: data.customer.email,
            subject: t.draft.resumeSubject,
            text: t.draft.resumeBody(`${base}/reserva/retomar/${row.resume_token}`),
            idempotencyKey: `resume-${row.id}-${data.step}`,
          });
        }
      }
      return {
        draftId: row.id,
        resumeToken: row.resume_token,
        expiresAt: row.resume_expires_at,
        quote,
      };
    },
  );

export const loadDraft = createServerFn({ method: "GET" })
  .validator((token: string) => z.string().uuid().parse(token))
  .handler(async ({ data: token }) => {
    const { hasDatabase } = await import("@/lib/db.server");
    if (!hasDatabase()) return null;
    const { loadDraftByToken } = await import("./repository.server");
    const d = await loadDraftByToken(token);
    if (!d) return null;
    const state = (d.ai_notes ?? {}) as {
      step?: number;
      protection?: ProtectionId;
      extras?: Partial<Record<ExtraId, number>>;
      paymentMode?: PaymentModeId;
      pointsToUse?: number;
      search?: Record<string, unknown>;
    };
    const toLocal = (iso: string) => {
      const x = new Date(iso);
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
    };
    return {
      draftId: d.id,
      vehicleId: d.category_code,
      step: state.step ?? 1,
      protection: state.protection ?? "base",
      extras: state.extras ?? {},
      paymentMode: state.paymentMode ?? "online",
      search: {
        balcao: d.location_id,
        lev: d.pickup_kind,
        levMorada: d.pickup_address?.text,
        dev: d.return_kind,
        devMorada: d.return_address?.text,
        levData: toLocal(d.pickup_at),
        devData: toLocal(d.return_at),
        idade: d.driver_age,
        carta: d.licence_years,
        tipo: d.segment,
      },
      customerEmail: d.customer_email,
    };
  });
