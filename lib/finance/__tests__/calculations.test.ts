import { describe, expect, it } from "vitest";
import {
  expensesByCategory,
  getTotals,
  groupByBrand,
  groupByLocation,
  healthFromMargin,
  monthlyEvolution,
  rankBrands,
} from "../calculations";
import type { Brand, Location } from "../types";
import { tx } from "./factory";

const brands: Brand[] = [
  { id: "b-1", name: "Marca A", segment: "women", status: "active" },
  { id: "b-2", name: "Marca B", segment: "men", status: "active" },
];
const locations: Location[] = [
  { id: "l-1", name: "Sede 1", type: "physical", city: "Quito", status: "active" },
  { id: "l-2", name: "Sede 2", type: "online", city: "Nacional", status: "active" },
];

describe("getTotals", () => {
  it("sums realized income and expense, computes profit and margin", () => {
    const totals = getTotals([
      tx({ type: "income", amount: 1000 }),
      tx({ type: "income", amount: 500 }),
      tx({ type: "expense", amount: 600 }),
    ]);
    expect(totals.income).toBe(1500);
    expect(totals.expense).toBe(600);
    expect(totals.profit).toBe(900);
    expect(totals.margin).toBeCloseTo(0.6, 5);
  });

  it("excludes cancelled from totals", () => {
    const totals = getTotals([
      tx({ type: "income", amount: 1000 }),
      tx({ type: "income", amount: 999, status: "cancelled" }),
      tx({ type: "expense", amount: 400, status: "cancelled" }),
    ]);
    expect(totals.income).toBe(1000);
    expect(totals.expense).toBe(0);
    expect(totals.profit).toBe(1000);
  });

  it("surfaces pending as a separate metric", () => {
    const totals = getTotals([
      tx({ type: "income", amount: 1000 }),
      tx({ type: "income", amount: 300, status: "pending" }),
      tx({ type: "expense", amount: 200, status: "pending" }),
    ]);
    expect(totals.income).toBe(1000);
    expect(totals.pendingIncome).toBe(300);
    expect(totals.pendingExpense).toBe(200);
  });

  it("returns margin 0 when income is 0 (no division by zero)", () => {
    const totals = getTotals([tx({ type: "expense", amount: 500 })]);
    expect(totals.income).toBe(0);
    expect(totals.margin).toBe(0);
    expect(totals.profit).toBe(-500);
  });

  it("handles an empty dataset", () => {
    const totals = getTotals([]);
    expect(totals).toMatchObject({ income: 0, expense: 0, profit: 0, margin: 0 });
    expect(totals.transactionCount).toBe(0);
  });
});

describe("healthFromMargin", () => {
  it("maps margin thresholds to health states", () => {
    expect(healthFromMargin(0.5, 100)).toBe("excellent");
    expect(healthFromMargin(0.45, 100)).toBe("excellent");
    expect(healthFromMargin(0.3, 100)).toBe("healthy");
    expect(healthFromMargin(0.15, 100)).toBe("watch");
    expect(healthFromMargin(0.05, 100)).toBe("risk");
    expect(healthFromMargin(-0.2, 100)).toBe("risk");
  });

  it("returns no_data when there is no income", () => {
    expect(healthFromMargin(0, 0)).toBe("no_data");
  });
});

describe("groupByBrand / groupByLocation", () => {
  const data = [
    tx({ type: "income", brandId: "b-1", locationId: "l-1", amount: 1000 }),
    tx({ type: "expense", brandId: "b-1", locationId: "l-1", amount: 400 }),
    tx({ type: "income", brandId: "b-2", locationId: "l-2", amount: 500 }),
    tx({ type: "income", brandId: "b-2", amount: 999, status: "cancelled" }),
  ];

  it("aggregates by brand and computes share of total income", () => {
    const rows = groupByBrand(data, brands);
    const a = rows.find((r) => r.id === "b-1")!;
    const b = rows.find((r) => r.id === "b-2")!;
    expect(a.income).toBe(1000);
    expect(a.expense).toBe(400);
    expect(a.profit).toBe(600);
    expect(a.share).toBeCloseTo(1000 / 1500, 5);
    expect(b.income).toBe(500);
    expect(b.expense).toBe(0);
  });

  it("aggregates by location", () => {
    const rows = groupByLocation(data, locations);
    expect(rows.find((r) => r.id === "l-1")!.profit).toBe(600);
    expect(rows.find((r) => r.id === "l-2")!.income).toBe(500);
  });

  it("ranks brands by profit descending", () => {
    const ranked = rankBrands(data, brands);
    expect(ranked[0].id).toBe("b-1");
  });
});

describe("expensesByCategory", () => {
  it("groups expenses by category with shares", () => {
    const slices = expensesByCategory([
      tx({ type: "expense", category: "Arriendo", amount: 300 }),
      tx({ type: "expense", category: "Marketing", amount: 100 }),
      tx({ type: "expense", category: "Arriendo", amount: 200 }),
      tx({ type: "income", category: "Terapia", amount: 900 }),
    ]);
    expect(slices[0]).toMatchObject({ category: "Arriendo", amount: 500 });
    expect(slices[0].share).toBeCloseTo(500 / 600, 5);
    expect(slices).toHaveLength(2);
  });
});

describe("monthlyEvolution", () => {
  it("returns chronological monthly points", () => {
    const points = monthlyEvolution([
      tx({ type: "income", date: "2026-02-10", amount: 100 }),
      tx({ type: "income", date: "2026-01-10", amount: 200 }),
      tx({ type: "expense", date: "2026-01-15", amount: 50 }),
    ]);
    expect(points.map((p) => p.month)).toEqual(["2026-01", "2026-02"]);
    expect(points[0]).toMatchObject({ income: 200, expense: 50, profit: 150 });
  });
});
