import { mockTelematics } from "./mock.server";
import type { TelematicsAdapter } from "./types";

// Apenas servidor. Trocar aqui a simulação pela implementação real.
export const telematics: TelematicsAdapter = mockTelematics;
