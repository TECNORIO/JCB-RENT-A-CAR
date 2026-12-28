// VALORES DE EXEMPLO — a substituir pela tabela oficial de longa duração (IVA incluído).
import type { LongTermCategory } from "@/modules/pedidos/schema";

export interface LongTermPlan {
  id: LongTermCategory;
  kmPerMonth: number;
  monthly: number;
  renting: number;
}

export const longTermPlans: LongTermPlan[] = [
  { id: "economico", kmPerMonth: 1500, monthly: 490, renting: 420 },
  { id: "familiar", kmPerMonth: 2000, monthly: 690, renting: 590 },
  { id: "comercial_pequeno", kmPerMonth: 2500, monthly: 720, renting: 620 },
  { id: "furgao", kmPerMonth: 3000, monthly: 1090, renting: 940 },
];
