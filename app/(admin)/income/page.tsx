"use client";

import { useMemo } from "react";
import { ArrowUpCircle, Clock, Hash, Receipt } from "lucide-react";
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
  getTotals,
  groupByBrand,
  groupByLocation,
  incomeByCategory,
} from "@/lib/finance/calculations";
import { formatCurrency } from "@/lib/finance/formatters";

export default function IncomePage() {
  const { hydrated, filtered } = useFinanceData();
  const { brands, locations } = useFinanceConfig();

  const model = useMemo(() => {
    const totals = getTotals(filtered);
    const incomeTxns = filtered.filter((t) => t.type === "income");
    const paidCount = incomeTxns.filter((t) => t.status === "paid").length;
    return {
      totals,
      incomeTxns,
      avg: paidCount > 0 ? totals.income / paidCount : 0,
      paidCount,
      byBrand: groupByBrand(filtered, brands).map((r) => ({
        id: r.id,
        label: r.name,
        amount: r.income,
      })),
      byLocation: groupByLocation(filtered, locations).map((r) => ({
        id: r.id,
        label: r.name,
        amount: r.income,
      })),
      byCategory: incomeByCategory(filtered).map((c) => ({
        id: c.category,
        label: c.category,
        amount: c.amount,
      })),
    };
  }, [filtered, brands, locations]);

  return (
    <PageShell
      title="Ingresos"
      description="Ingresos por marca, local y servicio del periodo seleccionado."
      actions={
        <RegisterTransactionButton
          createType="income"
          lockType
          label="Registrar ingreso"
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
              label="Ingresos totales"
              value={formatCurrency(model.totals.income)}
              icon={ArrowUpCircle}
              accent="income"
              hint="Cobrados en el periodo"
            />
            <KpiCard
              label="Por cobrar"
              value={formatCurrency(model.totals.pendingIncome)}
              icon={Clock}
              accent="pending"
              hint="Ingresos pendientes"
            />
            <KpiCard
              label="N.º de ingresos"
              value={String(model.paidCount)}
              icon={Hash}
              accent="neutral"
              hint="Movimientos cobrados"
            />
            <KpiCard
              label="Ingreso promedio"
              value={formatCurrency(model.avg)}
              icon={Receipt}
              accent="neutral"
              hint="Por movimiento cobrado"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <SectionCard title="Ingresos por marca">
              <BreakdownList items={model.byBrand} accent="income" />
            </SectionCard>
            <SectionCard title="Ingresos por local">
              <BreakdownList items={model.byLocation} accent="income" />
            </SectionCard>
            <SectionCard title="Ingresos por servicio">
              <BreakdownList items={model.byCategory} accent="income" />
            </SectionCard>
          </div>

          <SectionCard
            title="Detalle de ingresos"
            description="Movimientos de ingreso según los filtros aplicados."
          >
            <TransactionsSection data={model.incomeTxns} />
          </SectionCard>
        </>
      )}
    </PageShell>
  );
}
