import { describe, expect, it } from "vitest";
import { brands, generateMockTransactions, locations } from "../mock-data";
import { rankBrands, rankLocations, bestByMargin } from "../calculations";

const data = generateMockTransactions(new Date(2026, 5, 15));

describe("mock data (story-driven, CTO §7)", () => {
  it("generates at least 80 transactions across 6 months", () => {
    expect(data.length).toBeGreaterThanOrEqual(80);
    const months = new Set(data.map((t) => t.date.slice(0, 7)));
    expect(months.size).toBe(6);
  });

  it("includes income, expense, pending and cancelled", () => {
    expect(data.some((t) => t.type === "income")).toBe(true);
    expect(data.some((t) => t.type === "expense")).toBe(true);
    expect(data.some((t) => t.status === "pending")).toBe(true);
    expect(data.some((t) => t.status === "cancelled")).toBe(true);
  });

  it("makes Psicología Infantil the top-income brand", () => {
    const rows = rankBrands(data, brands);
    const topIncome = [...rows].sort((a, b) => b.income - a.income)[0];
    expect(topIncome.id).toBe("b-children");
  });

  it("makes Online the best-margin channel", () => {
    const best = bestByMargin(rankLocations(data, locations));
    expect(best?.id).toBe("l-online");
  });

  it("keeps the overall business profitable", () => {
    const rows = rankBrands(data, brands);
    const income = rows.reduce((a, r) => a + r.income, 0);
    const expense = rows.reduce((a, r) => a + r.expense, 0);
    expect(income).toBeGreaterThan(expense);
  });
});
