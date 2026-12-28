import type { CustomerDetails } from "@/modules/clientes/types";
import type { ExtraId, PaymentModeId, ProtectionId } from "./pricing";
import type { BookingSearch } from "./search";

export type PaymentMethod = "cartao" | "mbway" | "multibanco";

export interface ConfirmedBooking {
  ref: string;
  createdAt: string;
  search: BookingSearch;
  vehicleId: string;
  days: number;
  protection: ProtectionId;
  extras: Partial<Record<ExtraId, number>>;
  paymentMode: PaymentModeId;
  paymentMethod: PaymentMethod;
  customer: CustomerDetails;
  total: number;
  youngDriverFee: number;
  points: number;
  payNow: number;
  payAtCounter: number;
  deductible: number;
}

const KEY = "jcb:ultima-reserva";

// Persistência temporária (simulação). Será substituída por gravação na base de dados.
export function saveConfirmed(b: ConfirmedBooking) {
  sessionStorage.setItem(KEY, JSON.stringify(b));
}
export function loadConfirmed(): ConfirmedBooking | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ConfirmedBooking) : null;
  } catch {
    return null;
  }
}
