"use client";

import { useCallback, useMemo } from "react";
import {
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import type { FinanceFilters } from "./filters";
import { hasActiveFilters } from "./filters";

const typeValues = ["all", "income", "expense"] as const;
const statusValues = ["all", "paid", "pending", "cancelled"] as const;

const parsers = {
  from: parseAsString,
  to: parseAsString,
  brandId: parseAsString,
  locationId: parseAsString,
  costCenterId: parseAsString,
  category: parseAsString,
  search: parseAsString,
  type: parseAsStringLiteral(typeValues).withDefault("all"),
  status: parseAsStringLiteral(statusValues).withDefault("all"),
};

export type FilterPatch = Partial<{
  from: string | null;
  to: string | null;
  brandId: string | null;
  locationId: string | null;
  costCenterId: string | null;
  category: string | null;
  search: string | null;
  type: (typeof typeValues)[number];
  status: (typeof statusValues)[number];
}>;

export function useFinanceFilters() {
  const [raw, setRaw] = useQueryStates(parsers, {
    history: "replace",
    clearOnDefault: true,
  });

  const filters = useMemo<FinanceFilters>(
    () => ({
      from: raw.from ?? undefined,
      to: raw.to ?? undefined,
      brandId: raw.brandId ?? undefined,
      locationId: raw.locationId ?? undefined,
      costCenterId: raw.costCenterId ?? undefined,
      category: raw.category ?? undefined,
      search: raw.search ?? undefined,
      type: raw.type,
      status: raw.status,
    }),
    [raw],
  );

  const setFilters = useCallback(
    (patch: FilterPatch) => {
      void setRaw(patch);
    },
    [setRaw],
  );

  const clearAll = useCallback(() => {
    void setRaw({
      from: null,
      to: null,
      brandId: null,
      locationId: null,
      costCenterId: null,
      category: null,
      search: null,
      type: "all",
      status: "all",
    });
  }, [setRaw]);

  return {
    filters,
    setFilters,
    clearAll,
    isActive: hasActiveFilters(filters),
  };
}
