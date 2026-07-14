"use client";

import { PageShell } from "@/components/layout/page-shell";
import { GlobalFilters } from "@/components/filters/global-filters";
import { TransactionsSection } from "@/components/transactions/transactions-section";
import { RegisterTransactionButton } from "@/components/transactions/register-transaction-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinanceData } from "@/lib/finance/use-finance-data";

export default function TransactionsPage() {
  const { hydrated, filtered } = useFinanceData();

  return (
    <PageShell
      title="Movimientos financieros"
      description="Todos los ingresos y egresos del negocio. Filtre, busque, ordene y exporte a CSV."
      actions={<RegisterTransactionButton />}
    >
      <GlobalFilters />
      {!hydrated ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <TransactionsSection data={filtered} />
      )}
    </PageShell>
  );
}
