// Regras de negócio da reserva. Na próxima fase serão também validadas no servidor.
import { t } from "@/i18n";

export const MIN_RENTAL_DAYS = 2;
export const MIN_DRIVER_AGE = 18;
export const YOUNG_DRIVER_AGE = 24;
export const YOUNG_DRIVER_FEE_PER_DAY = 12;
export const YOUNG_DRIVER_FEE_MAX = 120; // por aluguer
export const MIN_LICENCE_YEARS = 2;
export const FREE_CANCEL_HOURS = 48;

const MS_HOUR = 3_600_000;

export function rentalDays(pickup: Date, dropoff: Date): number {
  const hours = (dropoff.getTime() - pickup.getTime()) / MS_HOUR;
  return Math.max(0, Math.ceil(hours / 24));
}

export function validateDates(
  pickup: Date | null,
  dropoff: Date | null,
  now = new Date(),
): string | null {
  if (!pickup || !dropoff) return t.rules.datesMissing;
  if (pickup.getTime() < now.getTime()) return t.rules.pastPickup;
  if (dropoff.getTime() <= pickup.getTime()) return t.rules.dropoffBeforePickup;
  const hours = (dropoff.getTime() - pickup.getTime()) / MS_HOUR;
  if (hours < MIN_RENTAL_DAYS * 24) return t.rules.minDays(MIN_RENTAL_DAYS);
  return null;
}

export type AgeCheck = { ok: boolean; youngDriver: boolean; message: string | null };

export function checkDriverAge(age: number): AgeCheck {
  if (!Number.isFinite(age) || age < MIN_DRIVER_AGE)
    return { ok: false, youngDriver: false, message: t.rules.minAge(MIN_DRIVER_AGE) };
  if (age < YOUNG_DRIVER_AGE)
    return {
      ok: true,
      youngDriver: true,
      message: t.rules.youngDriver(
        MIN_DRIVER_AGE,
        YOUNG_DRIVER_AGE - 1,
        YOUNG_DRIVER_FEE_PER_DAY,
        YOUNG_DRIVER_FEE_MAX,
      ),
    };
  return { ok: true, youngDriver: false, message: null };
}

export const youngDriverFee = (days: number) =>
  Math.min(YOUNG_DRIVER_FEE_PER_DAY * days, YOUNG_DRIVER_FEE_MAX);

/** Idade em anos completos na data indicada. `birth` no formato "YYYY-MM-DD". */
export function ageAt(birth: string, at: Date): number {
  const [y = NaN, m = NaN, d = NaN] = birth.split("-").map(Number);
  const beforeBirthday = at.getMonth() + 1 < m || (at.getMonth() + 1 === m && at.getDate() < d);
  return at.getFullYear() - y - (beforeBirthday ? 1 : 0);
}

export type CancellationOutcome = "reembolso_total" | "cobranca_50" | "nao_cancelavel";

/** Política: reservas feitas com menos de 48h de antecedência não são canceláveis;
 * cancelamento até 48h antes do levantamento = reembolso total; depois = cobrança de 50%. */
export function cancellationOutcome(
  bookedAt: Date,
  pickup: Date,
  cancelAt: Date,
): CancellationOutcome {
  const leadHours = (pickup.getTime() - bookedAt.getTime()) / MS_HOUR;
  if (leadHours < FREE_CANCEL_HOURS) return "nao_cancelavel";
  const hoursBefore = (pickup.getTime() - cancelAt.getTime()) / MS_HOUR;
  return hoursBefore >= FREE_CANCEL_HOURS ? "reembolso_total" : "cobranca_50";
}
