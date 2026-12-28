// Camada de dados isolada da frota. Hoje lê dados locais; na fase seguinte
// basta trocar estas funções por consultas à base de dados.
import { queryOptions } from "@tanstack/react-query";
import { fleet, type Vehicle } from "@/data/fleet";

async function fetchFleet(): Promise<Vehicle[]> {
  return fleet;
}

async function fetchVehicle(id: string): Promise<Vehicle | null> {
  return fleet.find((v) => v.id === id) ?? null;
}

export const fleetQuery = () => queryOptions({ queryKey: ["frota"], queryFn: fetchFleet });
export const vehicleQuery = (id: string) =>
  queryOptions({ queryKey: ["frota", id], queryFn: () => fetchVehicle(id) });
