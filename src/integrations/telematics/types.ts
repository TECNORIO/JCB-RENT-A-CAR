// Telemática — primeiro um fornecedor SaaS (a definir).
// NOTA: será substituído pelo dispositivo próprio JCBBORD. O contrato é neutro para que a troca
// se faça apenas em index.server.ts, sem alterar quem o usa.
export interface VehiclePosition {
  latitude: number;
  longitude: number;
  recordedAt: string;
}
export interface VehicleTelemetry {
  vehicleId: string;
  odometerKm: number | null;
  fuelPercent: number | null;
  position: VehiclePosition | null;
}

export interface TelematicsAdapter {
  getTelemetry(vehicleId: string): Promise<VehicleTelemetry>;
  lock(vehicleId: string): Promise<{ accepted: boolean }>;
  unlock(vehicleId: string): Promise<{ accepted: boolean }>;
}
