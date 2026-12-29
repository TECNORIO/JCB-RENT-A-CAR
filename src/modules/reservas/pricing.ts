// SIMULAÇÃO de preços para a Fase A. O cálculo oficial passará para o servidor
// (server function + base de dados) na fase seguinte; o browser só mostra estimativas.
import type { Vehicle } from "@/data/fleet";
import { t } from "@/i18n";
import { youngDriverFee } from "./rules";

export const protectionPackages = [
  { id: "base", ...t.pricing.protection.base, perDay: 0, deductibleFactor: 1 },
  { id: "plus", ...t.pricing.protection.plus, perDay: 9, deductibleFactor: 0.5 },
  { id: "total", ...t.pricing.protection.total, perDay: 16, deductibleFactor: 0 },
] as const;
export type ProtectionId = (typeof protectionPackages)[number]["id"];

export const extras = [
  { id: "gps", name: t.pricing.extras.gps, perDay: 5, max: 1 },
  { id: "cadeira", name: t.pricing.extras.cadeira, perDay: 6, max: 3 },
  { id: "condutor", name: t.pricing.extras.condutor, perDay: 7, max: 2 },
  { id: "km", name: t.pricing.extras.km, perDay: 6, max: 1 },
] as const;
export type ExtraId = (typeof extras)[number]["id"];

export const paymentModes = [
  { id: "online", ...t.pricing.payment.online, factor: 0.95, onlineShare: 1 },
  { id: "misto", ...t.pricing.payment.misto, factor: 1, onlineShare: 0.5 },
  { id: "balcao", ...t.pricing.payment.balcao, factor: 1.05, onlineShare: 0 },
] as const;
export type PaymentModeId = (typeof paymentModes)[number]["id"];

export interface QuoteInput {
  vehicle: Vehicle;
  days: number;
  youngDriver: boolean;
  protection?: ProtectionId;
  extras?: Partial<Record<ExtraId, number>>;
  paymentMode?: PaymentModeId;
}

export function quote(input: QuoteInput) {
  const { vehicle, days } = input;
  const base = vehicle.pricePerDay * days;
  const young = input.youngDriver ? youngDriverFee(days) : 0;
  const prot = protectionPackages.find((p) => p.id === (input.protection ?? "base"))!;
  const protection = prot.perDay * days;
  const extrasTotal = extras.reduce(
    (sum, e) => sum + (input.extras?.[e.id] ?? 0) * e.perDay * days,
    0,
  );
  const subtotal = base + young + protection + extrasTotal;
  const mode = paymentModes.find((m) => m.id === (input.paymentMode ?? "misto"))!;
  // O suplemento jovem fica fora do ajuste da modalidade, para nunca passar o máximo por aluguer.
  const total = Math.round(((subtotal - young) * mode.factor + young) * 100) / 100;
  return {
    base,
    young,
    protection,
    extrasTotal,
    subtotal,
    total,
    payNow: Math.round(total * mode.onlineShare * 100) / 100,
    payAtCounter: Math.round(total * (1 - mode.onlineShare) * 100) / 100,
    deductible: Math.round(vehicle.deductible * prot.deductibleFactor),
  };
}

export const eur = (v: number) =>
  new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(v);
