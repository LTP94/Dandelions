import { describe, expect, it } from "vitest";
import { transactionsToCsv } from "../csv";
import { tx } from "./factory";

describe("transactionsToCsv", () => {
  it("emits a header row plus one row per transaction", () => {
    const csv = transactionsToCsv([
      tx({ type: "income", amount: 100 }),
      tx({ type: "expense", amount: 50 }),
    ]);
    const lines = csv.split("\r\n");
    expect(lines).toHaveLength(3);
    expect(lines[0].startsWith("Fecha,Tipo,Marca")).toBe(true);
  });

  it("escapes commas and quotes in cell values", () => {
    const csv = transactionsToCsv([
      tx({ type: "income", amount: 100, description: 'Pago, con "comillas"' }),
    ]);
    expect(csv).toContain('"Pago, con ""comillas"""');
  });

  it("formats amount with two decimals and localized type label", () => {
    const csv = transactionsToCsv([tx({ type: "expense", amount: 1234.5 })]);
    expect(csv).toContain("Egreso");
    expect(csv).toContain("1234.50");
  });
});
