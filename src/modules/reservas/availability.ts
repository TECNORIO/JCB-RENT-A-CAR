// Cálculo puro da pesquisa de disponibilidade (partilhado entre servidor e testes).
import type { Vehicle } from "@/data/fleet";
import { youngDriverFee } from "./rules";

export const DELIVERY_RADIUS_KM = 10;

export type AvailabilityErrorCode =
  | "datas_invalidas"
  | "reserva_minima_2_dias"
  | "idade_insuficiente"
  | "carta_insuficiente"
  | "morada_nao_encontrada"
  | "fora_do_raio"
  | "balcao_inativo"
  | "sem_disponibilidade";

export interface DeliveryLeg {
  km: number;
  fee: number;
}

export interface AvailabilityResult {
  vehicle: Vehicle; // categoria no modelo do site; id = código da categoria
  days: number;
  perDay: number;
  base: number;
  young: number;
  deliveryFee: number;
  total: number;
  excess: number;
  minAge: number;
  availableCount: number;
  blockedByAge: boolean;
}

export interface AvailabilityResponse {
  ok: true;
  stationId: string;
  stationName: string;
  days: number;
  youngDriver: boolean;
  delivery: { pickup: DeliveryLeg | null; dropoff: DeliveryLeg | null };
  results: AvailabilityResult[];
}

export interface AvailabilityError {
  ok: false;
  error: AvailabilityErrorCode;
  detail?: string;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function deliveryFee(km: number, feePerKm: number): number {
  return round2(Math.max(0, km) * feePerKm);
}

export function priceResult(input: {
  vehicle: Vehicle;
  perDay: number;
  days: number;
  youngDriver: boolean;
  driverAge: number;
  deliveryFee: number;
  availableCount: number;
}): AvailabilityResult {
  const base = round2(input.perDay * input.days);
  const young = input.youngDriver ? youngDriverFee(input.days) : 0;
  return {
    vehicle: { ...input.vehicle, pricePerDay: input.perDay, available: input.availableCount > 0 },
    days: input.days,
    perDay: input.perDay,
    base,
    young,
    deliveryFee: input.deliveryFee,
    total: round2(base + young + input.deliveryFee),
    excess: input.vehicle.deductible,
    minAge: input.vehicle.minAge,
    availableCount: input.availableCount,
    blockedByAge: input.driverAge < input.vehicle.minAge,
  };
}
