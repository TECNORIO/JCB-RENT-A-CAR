import type { TelematicsAdapter } from "./types";

/** Simulação: sem dados reais e sem comandos à viatura. A substituir por SaaS e depois JCBBORD. */
export const mockTelematics: TelematicsAdapter = {
  async getTelemetry(vehicleId) {
    return { vehicleId, odometerKm: null, fuelPercent: null, position: null };
  },
  async lock() {
    return { accepted: false };
  },
  async unlock() {
    return { accepted: false };
  },
};
