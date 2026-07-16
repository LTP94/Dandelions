"use client";

import { useMemo } from "react";
import { ArrowDownCircle, Clock, Hash, Receipt } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { GlobalFilters } from "@/components/filters/global-filters";
import { RegisterTransactionButton } from "@/components/transactions/register-transaction-button";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/shared/section-card";
import { BreakdownList } from "@/components/shared/breakdown-list";
import { TransactionsSection } from "@/components/transactions/transactions-section";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinanceConfig, useFinanceData } from "@/lib/finance/use-finance-data";
import {
  expensesByCategory,
  getTotals,
  groupByBrand,
  groupByLocation,
} from "@/lib/finance/calculations";
import { formatCurrency } from "@/lib/finance/formatters";

export default function ExpensesPage() {
  const { hydrated, filtered } = useFinanceData();
  const { brands, locations } = useFinanceConfig();

  const model = useMemo(() => {
    const totals = getTotals(filtered);
    const expenseTxns = filtered.filter((t) => t.type === "expense");
    const paidCount = expenseTxns.filter((t) => t.status === "paid").length;
    return {
      totals,
      expenseTxns,
      avg: paidCount > 0 ? totals.expense / paidCount : 0,
      paidCount,
      byCategory: expensesByCategory(filtered).map((c) => ({
        id: c.category,
        label: c.category,
        amount: c.amount,
      })),
      byBrand: groupByBrand(filtered, brands).map((r) => ({
        id: r.id,
        label: r.name,
        amount: r.expense,
      })),
      byLocation: groupByLocation(filtered, locations).map((r) => ({
        id: r.id,
        label: r.name,
        amount: r.expense,
      })),
    };
  }, [filtered, brands, locations]);

  return (
    <PageShell
      title="Egresos"
      description="Gastos por categoría, marca, local y centro de costo del periodo."
      actions={
        <RegisterTransactionButton
          createType="expense"
          lockType
          label="Registrar egreso"
        />
      }
    >
      <GlobalFilters hideType />

      {!hydrated ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              label="Egresos totales"
              value={formatCurrency(model.totals.expense)}
              icon={ArrowDownCircle}
              accent="expense"
              hint="Pagados en el periodo"
            />
            <KpiCard
              label="Gastos pendientes"
              value={formatCurrency(model.totals.pendingExpense)}
              icon={Clock}
              accent="pending"
              hint="Por pagar"
            />
            <KpiCard
              label="N.º de egresos"
              value={String(model.paidCount)}
              icon={Hash}
              accent="neutral"
              hint="Movimientos pagados"
            />
            <KpiCard
              label="Egreso promedio"
              value={formatCurrency(model.avg)}
              icon={Receipt}
              accent="neutral"
              hint="Por movimiento pagado"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <SectionCard title="Egresos por categoría">
              <BreakdownList items={model.byCategory} accent="expense" />
            </SectionCard>
            <SectionCard title="Egresos por marca">
              <BreakdownList items={model.byBrand} accent="expense" />
            </SectionCard>
            <SectionCard title="Egresos por local">
              <BreakdownList items={model.byLocation} accent="expense" />
            </SectionCard>
          </div>

          <SectionCard
            title="Detalle de egresos"
            description="Movimientos de egreso según los filtros aplicados."
          >
            <TransactionsSection data={model.expenseTxns} />
          </SectionCard>
        </>
      )}
    </PageShell>
  );
}
