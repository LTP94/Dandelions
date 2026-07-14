import { describe, expect, it } from "vitest";
import { applyFilters, emptyFilters, hasActiveFilters } from "../filters";
import { tx } from "./factory";

const data = [
  tx({ type: "income", date: "2026-01-10", brandId: "b-1", locationId: "l-1", amount: 100 }),
  tx({ type: "expense", date: "2026-02-15", brandId: "b-2", locationId: "l-2", amount: 200, category: "Arriendo" }),
  tx({ type: "income", date: "2026-03-20", brandId: "b-1", locationId: "l-2", amount: 300, status: "pending" }),
];

describe("applyFilters", () => {
  it("returns everything with empty filters", () => {
    expect(applyFilters(data, emptyFilters)).toHaveLength(3);
  });

  it("filters by date range (inclusive)", () => {
    const r = applyFilters(data, { ...emptyFilters, from: "2026-02-01", to: "2026-02-28" });
    expect(r).toHaveLength(1);
    expect(r[0].date).toBe("2026-02-15");
  });

  it("filters by brand", () => {
    expect(applyFilters(data, { ...emptyFilters, brandId: "b-1" })).toHaveLength(2);
  });

  it("filters by location", () => {
    expect(applyFilters(data, { ...emptyFilters, locationId: "l-2" })).toHaveLength(2);
  });

  it("filters by type and status", () => {
    expect(applyFilters(data, { ...emptyFilters, type: "income" })).toHaveLength(2);
    expect(applyFilters(data, { ...emptyFilters, status: "pending" })).toHaveLength(1);
  });

  it("combines multiple predicates", () => {
    const r = applyFilters(data, { ...emptyFilters, brandId: "b-1", type: "income", status: "paid" });
    expect(r).toHaveLength(1);
    expect(r[0].date).toBe("2026-01-10");
  });

  it("filters by free-text search", () => {
    expect(applyFilters(data, { ...emptyFilters, search: "arriendo" })).toHaveLength(1);
  });

  it("returns an empty array when nothing matches", () => {
    expect(applyFilters(data, { ...emptyFilters, brandId: "b-999" })).toEqual([]);
  });
});

describe("hasActiveFilters", () => {
  it("is false for the empty filter set", () => {
    expect(hasActiveFilters(emptyFilters)).toBe(false);
  });
  it("is true when any filter is set", () => {
    expect(hasActiveFilters({ ...emptyFilters, brandId: "b-1" })).toBe(true);
    expect(hasActiveFilters({ ...emptyFilters, type: "income" })).toBe(true);
  });
});
