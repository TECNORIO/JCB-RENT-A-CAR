import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { company } from "@/data/company";
import type { Station } from "./types";

/** Balcão por omissão quando não há base de dados (desenvolvimento de UI). */
export const defaultStation: Station = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Balcão Santo Tirso",
  address: company.address,
  lat: 41.3416,
  lng: -8.4778,
  kiosk24h: true,
  deliveryRadiusKm: 10,
  phone: company.phones[0],
  email: company.email,
};

export const listStations = createServerFn({ method: "GET" }).handler(
  async (): Promise<Station[]> => {
    const { hasDatabase } = await import("@/lib/db.server");
    if (!hasDatabase()) return [defaultStation];
    const { listActiveStations } = await import("./repository.server");
    return listActiveStations();
  },
);

export const stationsQuery = () =>
  queryOptions({ queryKey: ["balcoes"], queryFn: () => listStations(), staleTime: 5 * 60_000 });
