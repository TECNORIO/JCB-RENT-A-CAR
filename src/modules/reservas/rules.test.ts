import { describe, expect, it } from "vitest";
import { ageAt, cancellationOutcome, checkDriverAge, validateDates } from "./rules";
import { quote } from "./pricing";
import { fleet } from "@/data/fleet";

const h = (n: number) => n * 3_600_000;
const now = new Date("2026-11-05T10:00:00");

describe("regras de reserva", () => {
  it("exige reserva mínima de 2 dias", () => {
    const p = new Date(now.getTime() + h(24));
    expect(validateDates(p, new Date(p.getTime() + h(47)), now)).toMatch(/mínima/);
    expect(validateDates(p, new Date(p.getTime() + h(48)), now)).toBeNull();
  });
  it("bloqueia datas passadas", () => {
    const p = new Date(now.getTime() - h(1));
    expect(validateDates(p, new Date(p.getTime() + h(72)), now)).toMatch(/passado/);
  });
  it("idade mínima 18 e condutor jovem abaixo de 24", () => {
    expect(checkDriverAge(17).ok).toBe(false);
    expect(checkDriverAge(18)).toMatchObject({ ok: true, youngDriver: true });
    expect(checkDriverAge(23).youngDriver).toBe(true);
    expect(checkDriverAge(24).youngDriver).toBe(false);
  });
  it("suplemento jovem: 12 €/dia até 120 € por aluguer, em qualquer modalidade", () => {
    const v = fleet[0]!;
    const young = (days: number) => quote({ vehicle: v, days, youngDriver: true }).young;
    expect(young(4)).toBe(48);
    expect(young(10)).toBe(120);
    expect(young(30)).toBe(120);
    expect(quote({ vehicle: v, days: 30, youngDriver: false }).young).toBe(0);
    for (const paymentMode of ["online", "misto", "balcao"] as const) {
      const base = { vehicle: v, days: 30, paymentMode };
      const diff =
        quote({ ...base, youngDriver: true }).total - quote({ ...base, youngDriver: false }).total;
      expect(diff).toBeCloseTo(120);
    }
  });
  it("calcula a idade na data de levantamento", () => {
    expect(ageAt("2008-11-06", new Date("2026-11-05T10:00:00"))).toBe(17);
    expect(ageAt("2008-11-05", new Date("2026-11-05T10:00:00"))).toBe(18);
  });
  it("política de cancelamento 48h", () => {
    const booked = now;
    const pickup = new Date(now.getTime() + h(100));
    expect(cancellationOutcome(booked, pickup, new Date(pickup.getTime() - h(48)))).toBe(
      "reembolso_total",
    );
    expect(cancellationOutcome(booked, pickup, new Date(pickup.getTime() - h(47)))).toBe(
      "cobranca_50",
    );
    expect(cancellationOutcome(booked, new Date(now.getTime() + h(47)), now)).toBe(
      "nao_cancelavel",
    );
  });
  it("pagamento online é o mais barato e ao balcão o mais caro", () => {
    const v = fleet[0]!;
    const t = (m: "online" | "misto" | "balcao") =>
      quote({ vehicle: v, days: 3, youngDriver: false, paymentMode: m }).total;
    expect(t("online")).toBeLessThan(t("misto"));
    expect(t("balcao")).toBeGreaterThan(t("misto"));
  });
});

describe("casos-limite (definição de pronto)", () => {
  it("2 dias exatos são aceites; 47 h 59 min não", () => {
    const now = new Date("2027-03-01T10:00:00");
    const p = new Date("2027-03-05T10:00:00");
    expect(validateDates(p, new Date("2027-03-07T10:00:00"), now)).toBeNull();
    expect(validateDates(p, new Date("2027-03-07T09:59:00"), now)).not.toBeNull();
  });
  it("23 anos e 364 dias ainda é condutor jovem; 24 anos já não", () => {
    const at = new Date("2027-06-30T10:00:00");
    expect(ageAt("2003-07-01", at)).toBe(23);
    expect(checkDriverAge(ageAt("2003-07-01", at)).youngDriver).toBe(true);
    expect(ageAt("2003-06-30", at)).toBe(24);
    expect(checkDriverAge(ageAt("2003-06-30", at)).youngDriver).toBe(false);
  });
  it("cancelamento a 48 h exatas reembolsa; a 47 h 59 min cobra 50 %", () => {
    const booked = new Date("2027-03-01T10:00:00");
    const pickup = new Date("2027-03-10T10:00:00");
    expect(cancellationOutcome(booked, pickup, new Date("2027-03-08T10:00:00"))).toBe(
      "reembolso_total",
    );
    expect(cancellationOutcome(booked, pickup, new Date("2027-03-08T10:01:00"))).toBe(
      "cobranca_50",
    );
  });
});
