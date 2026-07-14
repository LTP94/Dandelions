"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { TransactionDetailDialog } from "@/components/transactions/transaction-detail-dialog";
import { DeleteTransactionDialog } from "@/components/transactions/delete-transaction-dialog";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import { useFinanceFilters } from "@/lib/finance/use-finance-filters";
import { useTransactionsStore } from "@/lib/storage/transactions-store";
import type { FinancialTransaction } from "@/lib/finance/types";

/**
 * Self-contained transactions section: table + search + CSV + detail / edit /
 * delete dialogs. Reused by /transactions, /income and /expenses.
 */
export function TransactionsSection({
  data,
}: {
  data: FinancialTransaction[];
}) {
  const { filters, setFilters } = useFinanceFilters();
  const remove = useTransactionsStore((s) => s.remove);

  const [detail, setDetail] = useState<FinancialTransaction | null>(null);
  const [editing, setEditing] = useState<FinancialTransaction | null>(null);
  const [toDelete, setToDelete] = useState<FinancialTransaction | null>(null);

  return (
    <>
      <TransactionsTable
        data={data}
        search={filters.search}
        onSearchChange={(value) => setFilters({ search: value || null })}
        onView={(t) => setDetail(t)}
        onEdit={(t) => setEditing(t)}
        onDelete={(t) => setToDelete(t)}
      />

      <TransactionFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        transaction={editing}
      />

      <TransactionDetailDialog
        transaction={detail}
        open={detail !== null}
        onOpenChange={(open) => !open && setDetail(null)}
      />
      <DeleteTransactionDialog
        transaction={toDelete}
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        onConfirm={() => {
          if (toDelete) {
            remove(toDelete.id);
            toast.success("Movimiento eliminado", {
              description: "Puede restaurar los datos demo desde Configuración.",
            });
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
