"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { FinancialTransaction } from "@/lib/finance/types";
import { safeStorage } from "./safe-storage";
import { createSeedTransactions } from "./seed";

const STORAGE_KEY = "dandelions.transactions.v1";

export type NewTransactionInput = Omit<
  FinancialTransaction,
  "id" | "createdAt" | "updatedAt"
>;

type TransactionsState = {
  transactions: FinancialTransaction[];
  add: (input: NewTransactionInput) => FinancialTransaction;
  update: (id: string, patch: Partial<NewTransactionInput>) => void;
  remove: (id: string) => void;
  resetDemo: () => void;
};

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `tx-${crypto.randomUUID()}`;
  }
  return `tx-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

export const useTransactionsStore = create<TransactionsState>()(
  persist(
    (set) => ({
      transactions: createSeedTransactions(),
      add: (input) => {
        const now = new Date().toISOString();
        const created: FinancialTransaction = {
          ...input,
          id: newId(),
          createdAt: now,
          updatedAt: now,
          externalSystem: input.externalSystem ?? "manual",
          accountingStatus: input.accountingStatus ?? "not_synced",
        };
        set((state) => ({
          transactions: [created, ...state.transactions],
        }));
        return created;
      },
      update: (id, patch) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id
              ? { ...t, ...patch, updatedAt: new Date().toISOString() }
              : t,
          ),
        })),
      remove: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),
      resetDemo: () => set({ transactions: createSeedTransactions() }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ transactions: state.transactions }),
    },
  ),
);

/**
 * True once the persisted store has hydrated on the client. Use to gate
 * data rendering (skeletons before) and avoid SSR/CSR hydration mismatch.
 */
export function useStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsub = useTransactionsStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    setHydrated(useTransactionsStore.persist.hasHydrated());
    return unsub;
  }, []);
  return hydrated;
}
