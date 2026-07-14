import type {
  FinancialTransaction,
  TransactionStatus,
  TransactionType,
} from "./types";

export type TypeFilter = TransactionType | "all";
export type StatusFilter = TransactionStatus | "all";

export type FinanceFilters = {
  from?: string; // yyyy-mm-dd (inclusive)
  to?: string; // yyyy-mm-dd (inclusive)
  brandId?: string;
  locationId?: string;
  costCenterId?: string;
  type: TypeFilter;
  category?: string;
  status: StatusFilter;
  search?: string;
};

export const emptyFilters: FinanceFilters = {
  type: "all",
  status: "all",
};

export function hasActiveFilters(f: FinanceFilters): boolean {
  return Boolean(
    f.from ||
      f.to ||
      f.brandId ||
      f.locationId ||
      f.costCenterId ||
      (f.type && f.type !== "all") ||
      f.category ||
      (f.status && f.status !== "all") ||
      f.search,
  );
}

/** Pure predicate composition — used by every page to derive its dataset. */
export function applyFilters(
  transactions: FinancialTransaction[],
  filters: FinanceFilters,
): FinancialTransaction[] {
  const search = filters.search?.trim().toLowerCase();

  return transactions.filter((t) => {
    if (filters.from && t.date < filters.from) return false;
    if (filters.to && t.date > filters.to) return false;
    if (filters.brandId && t.brandId !== filters.brandId) return false;
    if (filters.locationId && t.locationId !== filters.locationId) return false;
    if (filters.costCenterId && t.costCenterId !== filters.costCenterId)
      return false;
    if (filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.category && t.category !== filters.category) return false;
    if (filters.status !== "all" && t.status !== filters.status) return false;
    if (search) {
      const haystack = `${t.description} ${t.category} ${t.reference ?? ""} ${
        t.provider ?? ""
      }`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}
