"use client";

import { useMemo } from "react";
import {
  useStoreHydrated,
  useTransactionsStore,
} from "@/lib/storage/transactions-store";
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
  const hydrated = useStoreHydrated();
  const all = useTransactionsStore((s) => s.transactions);
  const { filters } = useFinanceFilters();

  const filtered = useMemo(
    () => applyFilters(all, filters),
    [all, filters],
  );

  return { hydrated, all, filtered };
}
