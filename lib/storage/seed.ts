import { generateMockTransactions } from "@/lib/finance/mock-data";
import type { FinancialTransaction } from "@/lib/finance/types";

/** Fresh demo dataset. Deterministic so SSR and first client render agree. */
export function createSeedTransactions(): FinancialTransaction[] {
  return generateMockTransactions();
}
