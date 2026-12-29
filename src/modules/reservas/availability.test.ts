import { describe, expect, it } from "vitest";
import { fleet } from "@/data/fleet";
import { deliveryFee, priceResult, round2 } from "./availability";
import { youngDriverFee, YOUNG_DRIVER_FEE_MAX, YOUNG_DRIVER_FEE_PER_DAY } from "./rules";

const v = fleet[0]!;

describe("preço da pesquisa (tarefa 7/8)", () => {
  it("base = diária × dias, sem suplementos", () => {
    const r = priceResult({
      vehicle: v,
      perDay: 34,
      days: 2,
      youngDriver: false,
      driverAge: 30,
      deliveryFee: 0,
      availableCount: 2,
    });
    expect(r.base).toBe(68);
    expect(r.total).toBe(68);
    expect(r.blockedByAge).toBe(false);
  });
  it("suplemento jovem 12 €/dia com teto de 120 €", () => {
    expect(youngDriverFee(3)).toBe(3 * YOUNG_DRIVER_FEE_PER_DAY);
    expect(youngDriverFee(10)).toBe(YOUNG_DRIVER_FEE_MAX);
    expect(youngDriverFee(30)).toBe(YOUNG_DRIVER_FEE_MAX);
    const r = priceResult({
      vehicle: v,
      perDay: 34,
      days: 10,
      youngDriver: true,
      driverAge: 22,
      deliveryFee: 0,
      availableCount: 1,
    });
    expect(r.young).toBe(120);
    expect(r.total).toBe(340 + 120);
  });
  it("taxa de entrega = km × €/km, nunca negativa, arredondada a cêntimos", () => {
    expect(deliveryFee(7.3, 1)).toBe(7.3);
    expect(deliveryFee(-2, 1)).toBe(0);
    expect(deliveryFee(3.333, 1.5)).toBe(5);
  });
  it("entrega nos dois sentidos soma ao total", () => {
    const r = priceResult({
      vehicle: v,
      perDay: 29,
      days: 2,
      youngDriver: false,
      driverAge: 40,
      deliveryFee: 12.4,
      availableCount: 1,
    });
    expect(r.total).toBe(round2(58 + 12.4));
  });
  it("idade abaixo do mínimo da categoria bloqueia a escolha", () => {
    const suv = { ...v, minAge: 23 };
    const r = priceResult({
      vehicle: suv,
      perDay: 59,
      days: 2,
      youngDriver: true,
      driverAge: 21,
      deliveryFee: 0,
      availableCount: 1,
    });
    expect(r.blockedByAge).toBe(true);
  });
  it("categoria sem viaturas livres fica indisponível", () => {
    const r = priceResult({
      vehicle: v,
      perDay: 34,
      days: 2,
      youngDriver: false,
      driverAge: 30,
      deliveryFee: 0,
      availableCount: 0,
    });
    expect(r.vehicle.available).toBe(false);
  });
});
