// Funções de servidor da frota: a base de dados é a fonte; sem DATABASE_URL usa os dados locais.
import { createServerFn } from "@tanstack/react-start";
import { fleet, type Vehicle } from "@/data/fleet";

export const listFleet = createServerFn({ method: "GET" }).handler(async (): Promise<Vehicle[]> => {
  const { hasDatabase } = await import("@/lib/db.server");
  if (!hasDatabase()) return fleet;
  const { listCatalog } = await import("./repository.server");
  return listCatalog();
});

export const getVehicle = createServerFn({ method: "GET" })
  .validator((id: string) => {
    if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,32}$/.test(id)) throw new Error("id inválido");
    return id;
  })
  .handler(async ({ data: id }): Promise<Vehicle | null> => {
    const { hasDatabase } = await import("@/lib/db.server");
    if (!hasDatabase()) return fleet.find((v) => v.id === id) ?? null;
    const { getCatalogItem } = await import("./repository.server");
    return getCatalogItem(id);
  });
