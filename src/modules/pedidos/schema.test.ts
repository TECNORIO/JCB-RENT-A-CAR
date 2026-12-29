import { describe, expect, it } from "vitest";
import { requestSchema, todayInPortugal } from "./schema";

const quote = {
  kind: "com_condutor",
  servico: "transfers",
  data: todayInPortugal(),
  hora: "10:00",
  origem: "Santo Tirso",
  destino: "Aeroporto do Porto",
  quantidade: "3",
  nome: "Ana Costa",
  email: "ana@example.com",
  telefone: "912345678",
};
const ok = (v: object) => requestSchema.safeParse({ ...quote, ...v }).success;

describe("pedido de orçamento com condutor", () => {
  it("exige data a partir de hoje", () => {
    expect(ok({})).toBe(true);
    expect(ok({ data: "2020-01-01" })).toBe(false);
  });
  it("exige n.º de pessoas, exceto nas mudanças, onde aceita um volume", () => {
    expect(ok({ quantidade: "8 m³" })).toBe(false);
    expect(ok({ quantidade: "8 m³", servico: "mudancas" })).toBe(true);
  });
});
