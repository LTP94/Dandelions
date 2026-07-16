"use client";

import { createContext, useContext } from "react";
import type { FinancialTransaction } from "@/lib/finance/types";
import type { FinanceConfig } from "@/lib/data/config";
import { configureFinanceFormatting } from "@/lib/finance/formatters";

type FinanceContextValue = {
  transactions: FinancialTransaction[];
  config: FinanceConfig;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceDataProvider({
  transactions,
  config,
  currency = "USD",
  timezone = "America/Guayaquil",
  children,
}: FinanceContextValue & { children: React.ReactNode; currency?: string; timezone?: string }) {
  configureFinanceFormatting(currency, timezone);
  return (
    <FinanceContext.Provider value={{ transactions, config }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinanceContext() {
  const value = useContext(FinanceContext);
  if (!value) throw new Error("FinanceDataProvider no está configurado");
  return value;
}
