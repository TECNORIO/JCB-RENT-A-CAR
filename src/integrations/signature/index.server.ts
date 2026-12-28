import { mockSignature } from "./mock.server";
import type { SignatureAdapter } from "./types";

// Apenas servidor. Trocar aqui a simulação pela implementação real.
export const signature: SignatureAdapter = mockSignature;
