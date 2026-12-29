// Leitura do catálogo (categorias + tarifas + viaturas) a partir da base de dados e
// conversão para o modelo `Vehicle` que o site já usa. Apenas servidor.
import type { Vehicle } from "@/data/fleet";
import { sql } from "@/lib/db.server";
import { MIN_RENTAL_DAYS } from "@/modules/reservas/rules";

interface CategoryRow {
  code: string;
  name: string;
  segment: "ligeiro" | "comercial";
  seats: number;
  doors: number | null;
  transmission: string;
  fuel: string;
  min_age: number;
  base_excess: string;
  deposit: string;
  luggage: string | null;
  features: string[];
  image_key: string | null;
  sort_order: number;
  price_per_day: string | null;
  available_count: number;
  models: string[];
}

const FUEL: Record<string, Vehicle["fuel"]> = {
  gasolina: "Gasolina",
  diesel: "Gasóleo",
  gasóleo: "Gasóleo",
  híbrido: "Híbrido",
  hibrido: "Híbrido",
  elétrico: "Elétrico",
  eletrico: "Elétrico",
};

export function imageForKey(key: string | null, segment: string): string[] {
  // Chaves correspondem a src/assets; imagens reais da JCB entram pelo Storage 'fleet' (Tarefa 0.6)
  const k = key ?? (segment === "comercial" ? "van-cargo" : "car-compact");
  return [`/assets/${k}.jpg`];
}

function toVehicle(r: CategoryRow): Vehicle {
  const models = r.models.filter(Boolean);
  const representative = models.length ? `${models.slice(0, 2).join(" / ")} ou similar` : r.name;
  return {
    id: r.code,
    name: representative,
    group: `Grupo ${r.code} · ${r.name}`,
    type: r.segment,
    category: r.segment === "comercial" ? "carrinhas" : "carros",
    transmission: r.transmission.startsWith("auto") ? "automatica" : "manual",
    fuel: FUEL[r.fuel.toLowerCase()] ?? "Gasolina",
    seats: r.seats,
    doors: r.doors ?? 5,
    luggage: r.luggage ?? "",
    minAge: r.min_age,
    pricePerDay: Number(r.price_per_day ?? 0),
    deductible: Number(r.base_excess),
    deposit: Number(r.deposit),
    available: r.available_count > 0,
    popular: r.code === "L-B" || r.code === "C-VAN-L",
    images: imageForKey(r.image_key, r.segment),
    features: r.features ?? [],
  };
}

const CATALOG = (where: string) => `
  select c.code, c.name, c.segment, c.seats, c.doors, c.transmission, c.fuel, c.min_age,
         c.base_excess, c.deposit, c.luggage, c.features, c.image_key, c.sort_order,
         (select r.price_per_day from core.applicable_rate(c.id, null, current_date, ${MIN_RENTAL_DAYS}) r) as price_per_day,
         (select count(*)::int from core.vehicles v where v.category_id = c.id and v.status not in ('manutencao','vendida')) as available_count,
         (select coalesce(array_agg(distinct v.make || ' ' || v.model), '{}') from core.vehicles v
            where v.category_id = c.id and v.status <> 'vendida') as models
  from core.vehicle_categories c
  where c.active ${where}
  order by c.sort_order`;

export async function listCatalog(): Promise<Vehicle[]> {
  const rows = await sql().unsafe<CategoryRow[]>(CATALOG(""));
  return rows.map(toVehicle);
}

export async function getCatalogItem(code: string): Promise<Vehicle | null> {
  const rows = await sql().unsafe<CategoryRow[]>(CATALOG("and c.code = $1"), [code]);
  return rows[0] ? toVehicle(rows[0]) : null;
}
