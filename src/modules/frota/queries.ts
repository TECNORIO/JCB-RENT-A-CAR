// Camada de dados da frota para a UI (TanStack Query). Lê através de funções de servidor,
// que consultam a base de dados ou, sem DATABASE_URL, os dados locais de src/data/fleet.ts.
import { queryOptions } from "@tanstack/react-query";
import { getVehicle, listFleet } from "./fleet.functions";

export const fleetQuery = () => queryOptions({ queryKey: ["frota"], queryFn: () => listFleet() });
export const vehicleQuery = (id: string) =>
  queryOptions({ queryKey: ["frota", id], queryFn: () => getVehicle({ data: id }) });
