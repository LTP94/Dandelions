import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatCurrency, formatDateShort } from "@/lib/finance/formatters";
import { brandById, locationById } from "@/lib/finance/mock-data";
import type { FinancialTransaction } from "@/lib/finance/types";
import { TransactionStatusBadge } from "@/components/transactions/transaction-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

export function RecentTransactions({
  transactions,
  limit = 6,
}: {
  transactions: FinancialTransaction[];
  limit?: number;
}) {
  const rows = transactions.slice(0, limit);

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Sin movimientos recientes"
        description="No hay movimientos para el filtro seleccionado."
      />
    );
  }

  return (
    <div className="space-y-1">
      <ul className="divide-y">
        {rows.map((t) => (
          <li key={t.id} className="flex items-center gap-3 py-2.5">
            <div className="w-14 shrink-0 text-xs text-muted-foreground tabular-nums">
              {formatDateShort(t.date)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{t.description}</p>
              <p className="truncate text-xs text-muted-foreground">
                {brandById.get(t.brandId)?.name ?? "—"} ·{" "}
                {locationById.get(t.locationId)?.name ?? "—"}
              </p>
            </div>
            <TransactionStatusBadge status={t.status} className="hidden sm:inline-flex" />
            <div
              className={cn(
                "w-24 shrink-0 text-right text-sm font-semibold tabular-nums",
                t.type === "income" ? "text-income" : "text-expense",
              )}
            >
              {t.type === "income" ? "+" : "−"}
              {formatCurrency(t.amount)}
            </div>
          </li>
        ))}
      </ul>
      <Link
        href="/transactions"
        className="inline-flex items-center gap-1 pt-2 text-sm font-medium text-primary hover:underline"
      >
        Ver todos los movimientos
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
