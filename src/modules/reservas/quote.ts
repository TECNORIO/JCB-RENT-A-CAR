// Composição pura do orçamento: recebe preços (da base ou estáticos) e devolve linhas e totais.
import type { Vehicle } from "@/data/fleet";
import {
  discountForPoints,
  POINTS_PER_REWARD,
  pointsForOnlinePayment,
} from "@/modules/clientes/points";
import { round2 } from "./availability";
import { paymentModes, type ExtraId, type PaymentModeId, type ProtectionId } from "./pricing";
import { youngDriverFee } from "./rules";

export const COVERAGE_CODES: Record<ProtectionId, string> = {
  base: "BASICA",
  plus: "MEDIA",
  total: "PREMIUM",
};
export const EXTRA_CODES: Record<ExtraId, string> = {
  gps: "GPS",
  cadeira: "CADEIRA_CRIANCA",
  condutor: "CONDUTOR_ADICIONAL",
  km: "KM_ILIMITADOS",
};

export interface QuotePrices {
  perDay: number; // diária do escalão aplicável
  coveragePerDay: number;
  coverageExcessFactor: number; // 1 = franquia base, 0,5 = metade, 0 = zero
  extras: Array<{ id: ExtraId; perDay: number; qty: number; name: string }>;
  deliveryFee: number;
}

export interface QuoteLine {
  kind: "diaria" | "cobertura" | "extra" | "suplemento_jovem" | "entrega" | "desconto" | "pontos";
  description: string;
  qty: number;
  unitPrice: number;
  total: number;
  refId?: string;
}

export interface Quote {
  lines: QuoteLine[];
  base: number;
  young: number;
  protection: number;
  extrasTotal: number;
  deliveryFee: number;
  subtotal: number;
  modeAdjustment: number; // −5 % online / +5 % balcão (sobre o subtotal sem suplemento jovem)
  pointsDiscount: number;
  pointsUsed: number;
  total: number;
  payNow: number;
  payAtCounter: number;
  deductible: number;
  deposit: number;
  pointsEarned: number;
}

export function composeQuote(input: {
  vehicle: Pick<Vehicle, "deductible" | "deposit" | "name">;
  days: number;
  youngDriver: boolean;
  paymentMode: PaymentModeId;
  pointsToUse: number;
  prices: QuotePrices;
  labels: {
    daily: string;
    coverage: string;
    young: string;
    delivery: string;
    mode: string;
    points: string;
  };
}): Quote {
  const { days, prices } = input;
  const lines: QuoteLine[] = [];
  const base = round2(prices.perDay * days);
  lines.push({
    kind: "diaria",
    description: input.labels.daily,
    qty: days,
    unitPrice: prices.perDay,
    total: base,
  });
  const protection = round2(prices.coveragePerDay * days);
  if (protection > 0)
    lines.push({
      kind: "cobertura",
      description: input.labels.coverage,
      qty: days,
      unitPrice: prices.coveragePerDay,
      total: protection,
    });
  let extrasTotal = 0;
  for (const e of prices.extras) {
    if (e.qty <= 0) continue;
    const total = round2(e.perDay * e.qty * days);
    extrasTotal = round2(extrasTotal + total);
    lines.push({
      kind: "extra",
      description: e.name,
      qty: e.qty,
      unitPrice: round2(e.perDay * days),
      total,
      refId: e.id,
    });
  }
  const young = input.youngDriver ? youngDriverFee(days) : 0;
  if (young > 0)
    lines.push({
      kind: "suplemento_jovem",
      description: input.labels.young,
      qty: 1,
      unitPrice: young,
      total: young,
    });
  const deliveryFee = round2(prices.deliveryFee);
  if (deliveryFee > 0)
    lines.push({
      kind: "entrega",
      description: input.labels.delivery,
      qty: 1,
      unitPrice: deliveryFee,
      total: deliveryFee,
    });

  const subtotal = round2(base + protection + extrasTotal + young + deliveryFee);
  const mode = paymentModes.find((m) => m.id === input.paymentMode) ?? paymentModes[1];
  // A modalidade ajusta tudo menos o suplemento jovem (para nunca ultrapassar o teto por aluguer).
  const modeAdjustment = round2((subtotal - young) * (mode.factor - 1));
  if (modeAdjustment !== 0)
    lines.push({
      kind: "desconto",
      description: input.labels.mode,
      qty: 1,
      unitPrice: modeAdjustment,
      total: modeAdjustment,
    });

  const pointsUsed = Math.max(
    0,
    Math.floor(input.pointsToUse / POINTS_PER_REWARD) * POINTS_PER_REWARD,
  );
  const pointsDiscount = Math.min(discountForPoints(pointsUsed), round2(subtotal + modeAdjustment));
  if (pointsDiscount > 0)
    lines.push({
      kind: "pontos",
      description: input.labels.points,
      qty: pointsUsed,
      unitPrice: -pointsDiscount,
      total: -pointsDiscount,
    });

  const total = round2(subtotal + modeAdjustment - pointsDiscount);
  const payNow = round2(total * mode.onlineShare);
  return {
    lines,
    base,
    young,
    protection,
    extrasTotal,
    deliveryFee,
    subtotal,
    modeAdjustment,
    pointsDiscount,
    pointsUsed,
    total,
    payNow,
    payAtCounter: round2(total - payNow),
    deductible: Math.round(input.vehicle.deductible * prices.coverageExcessFactor),
    deposit: input.vehicle.deposit,
    pointsEarned: pointsForOnlinePayment(payNow),
  };
}
