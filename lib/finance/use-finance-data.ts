"use client";

import { useMemo } from "react";
import { useFinanceContext } from "@/components/providers/finance-data-provider";
import { applyFilters } from "./filters";
import { useFinanceFilters } from "./use-finance-filters";
import type { FinancialTransaction } from "./types";

export type FinanceData = {
  hydrated: boolean;
  all: FinancialTransaction[];
  filtered: FinancialTransaction[];
};

/** Single composition point: store data + URL filters → filtered dataset. */
export function useFinanceData(): FinanceData {
  const { transactions: all } = useFinanceContext();
  const { filters } = useFinanceFilters();

  const filtered = useMemo(
    () => applyFilters(all, filters),
    [all, filters],
  );

  return { hydrated: true, all, filtered };
}

export function useFinanceConfig() {
  return useFinanceContext().config;
}
