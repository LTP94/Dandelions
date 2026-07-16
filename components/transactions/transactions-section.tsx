"use client";

import { useState } from "react";
import { toast } from "sonner";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { TransactionDetailDialog } from "@/components/transactions/transaction-detail-dialog";
import { DeleteTransactionDialog } from "@/components/transactions/delete-transaction-dialog";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import { useFinanceFilters } from "@/lib/finance/use-finance-filters";
import { cancelTransaction } from "@/lib/actions/transactions";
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
        onConfirm={async () => {
          if (toDelete) {
            const result = await cancelTransaction(toDelete.id);
            if (result.ok) toast.success(result.message);
            else toast.error("No se pudo anular", { description: result.message });
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
