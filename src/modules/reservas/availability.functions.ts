// Pesquisa de disponibilidade — corre no servidor: valida regras, calcula o raio de entrega
// e devolve preço total por categoria. Com DATABASE_URL lê core.available_categories/applicable_rate;
// sem base usa os dados locais (desenvolvimento de UI).
import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { fleet, type Vehicle } from "@/data/fleet";
import { defaultStation } from "@/modules/locais/stations.functions";
import type { Station } from "@/modules/locais/types";
import {
  DELIVERY_RADIUS_KM,
  deliveryFee,
  priceResult,
  type AvailabilityError,
  type AvailabilityResponse,
  type DeliveryLeg,
} from "./availability";
import {
  MIN_DRIVER_AGE,
  MIN_LICENCE_YEARS,
  MIN_RENTAL_DAYS,
  rentalDays,
  YOUNG_DRIVER_AGE,
} from "./rules";
import { locationKinds } from "./search";

export const availabilityInputSchema = z.object({
  balcao: z.string().uuid().optional(),
  lev: z.enum(locationKinds).default("balcao"),
  levMorada: z.string().max(200).optional(),
  dev: z.enum(locationKinds).default("balcao"),
  devMorada: z.string().max(200).optional(),
  levData: z.string().min(16),
  devData: z.string().min(16),
  idade: z.coerce.number().int().min(0).max(120),
  carta: z.coerce.number().int().min(0).max(80).default(MIN_LICENCE_YEARS),
  tipo: z.enum(["comercial", "ligeiro"]).default("ligeiro"),
});
export type AvailabilityInput = z.infer<typeof availabilityInputSchema>;

const err = (error: AvailabilityError["error"], detail?: string): AvailabilityError =>
  detail ? { ok: false, error, detail } : { ok: false, error };

async function resolveLeg(
  kind: AvailabilityInput["lev"],
  address: string | undefined,
  station: Station,
  feePerKm: number,
): Promise<DeliveryLeg | null | AvailabilityError> {
  if (kind !== "morada") return null;
  const { maps } = await import("@/integrations/maps/index.server");
  const point = address ? await maps.geocode(address) : null;
  if (!point) return err("morada_nao_encontrada");
  const km = await maps.distanceKm({ lat: station.lat, lng: station.lng }, point);
  if (km > station.deliveryRadiusKm) return err("fora_do_raio", `${km} km`);
  return { km, fee: deliveryFee(km, feePerKm) };
}

export const searchAvailability = createServerFn({ method: "POST" })
  .validator((raw: unknown) => availabilityInputSchema.parse(raw))
  .handler(async ({ data }): Promise<AvailabilityResponse | AvailabilityError> => {
    const pickup = new Date(data.levData);
    const dropoff = new Date(data.devData);
    if (Number.isNaN(pickup.getTime()) || Number.isNaN(dropoff.getTime()) || dropoff <= pickup)
      return err("datas_invalidas");
    if (pickup.getTime() < Date.now() - 60_000) return err("datas_invalidas");
    const days = rentalDays(pickup, dropoff);
    if (days < MIN_RENTAL_DAYS) return err("reserva_minima_2_dias");
    if (data.idade < MIN_DRIVER_AGE) return err("idade_insuficiente");
    if (data.carta < MIN_LICENCE_YEARS) return err("carta_insuficiente");
    const youngDriver = data.idade < YOUNG_DRIVER_AGE;

    const { hasDatabase } = await import("@/lib/db.server");
    let station: Station = defaultStation;
    let feePerKm = 1;
    let categories: Array<{ vehicle: Vehicle; perDay: number; availableCount: number }> = [];

    if (hasDatabase()) {
      const { sql } = await import("@/lib/db.server");
      const { listActiveStations } = await import("@/modules/locais/repository.server");
      const stations = await listActiveStations();
      const found = data.balcao ? stations.find((s) => s.id === data.balcao) : stations[0];
      if (!found) return err("balcao_inativo");
      station = found;
      const feeRows = await sql()<
        Array<{ fee: string }>
      >`select delivery_fee_per_km as fee from core.locations where id = ${station.id}`;
      feePerKm = Number(feeRows[0]?.fee ?? 1);
      const { listCatalog } = await import("@/modules/frota/repository.server");
      const catalog = await listCatalog();
      const rows = await sql()<
        Array<{ code: string; available_count: number; per_day: string | null }>
      >`
        select c.code, a.available_count,
               (select r.price_per_day from core.applicable_rate(c.id, ${station.id}::uuid, ${pickup.toISOString().slice(0, 10)}::date, ${days}) r) as per_day
        from core.available_categories(${station.id}::uuid, tstzrange(${pickup.toISOString()}::timestamptz, ${dropoff.toISOString()}::timestamptz, '[)'), ${data.tipo}::core.vehicle_segment) a
        join core.vehicle_categories c on c.id = a.category_id`;
      categories = rows
        .filter((r) => r.per_day !== null)
        .map((r) => ({
          vehicle: catalog.find((v) => v.id === r.code)!,
          perDay: Number(r.per_day),
          availableCount: r.available_count,
        }))
        .filter((c) => c.vehicle);
    } else {
      categories = fleet
        .filter((v) => v.available && v.type === data.tipo)
        .map((v) => ({ vehicle: v, perDay: v.pricePerDay, availableCount: 1 }));
    }

    const legPickup = await resolveLeg(data.lev, data.levMorada, station, feePerKm);
    if (legPickup && "ok" in legPickup) return legPickup;
    const legDropoff = await resolveLeg(data.dev, data.devMorada, station, feePerKm);
    if (legDropoff && "ok" in legDropoff) return legDropoff;
    const totalDelivery = (legPickup?.fee ?? 0) + (legDropoff?.fee ?? 0);

    const results = categories
      .map((c) =>
        priceResult({
          vehicle: c.vehicle,
          perDay: c.perDay,
          days,
          youngDriver,
          driverAge: data.idade,
          deliveryFee: totalDelivery,
          availableCount: c.availableCount,
        }),
      )
      .sort((a, b) => a.total - b.total);
    if (results.length === 0) return err("sem_disponibilidade");

    return {
      ok: true,
      stationId: station.id,
      stationName: station.name,
      days,
      youngDriver,
      delivery: { pickup: legPickup, dropoff: legDropoff },
      results,
    };
  });

export const availabilityQuery = (input: AvailabilityInput) =>
  queryOptions({
    queryKey: ["disponibilidade", input],
    queryFn: () => searchAvailability({ data: input }),
    staleTime: 60_000,
  });

export { DELIVERY_RADIUS_KM };
