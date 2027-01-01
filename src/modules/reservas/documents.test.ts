import { describe, expect, it } from "vitest";
import { checkFields } from "./documents.functions";

describe("verificações do OCR (idade, anos de carta, validade)", () => {
  const at = new Date("2027-03-01T10:00:00");
  it("titular com 17 anos falha a idade", () => {
    expect(checkFields("cc", { birthDate: "2009-06-01" }, at).ageOk).toBe(false);
    expect(checkFields("cc", { birthDate: "2009-03-01" }, at).ageOk).toBe(true);
  });
  it("carta emitida há 1 ano falha; há 2 anos passa", () => {
    expect(checkFields("carta", { licenceIssueDate: "2026-03-01" }, at).licenceOk).toBe(false);
    expect(checkFields("carta", { licenceIssueDate: "2025-02-28" }, at).licenceOk).toBe(true);
  });
  it("documento caducado é assinalado; sem data fica nulo", () => {
    expect(checkFields("cc", { expiryDate: "2026-12-31" }, at).expired).toBe(true);
    expect(checkFields("cc", {}, at).expired).toBeNull();
  });
});
