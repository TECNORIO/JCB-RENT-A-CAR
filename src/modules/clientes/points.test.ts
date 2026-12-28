import { describe, expect, it } from "vitest";
import { discountForPoints, pointsForOnlinePayment } from "./points";

describe("JCB Pontos", () => {
  it("dá 1 ponto por cada 1 € pago online", () => {
    expect(pointsForOnlinePayment(110.2)).toBe(110);
    expect(pointsForOnlinePayment(0)).toBe(0);
  });
  it("converte 100 pontos em 5 € de desconto", () => {
    expect(discountForPoints(99)).toBe(0);
    expect(discountForPoints(100)).toBe(5);
    expect(discountForPoints(340)).toBe(15);
  });
});
