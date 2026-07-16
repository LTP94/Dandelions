"use client";

import { useMemo } from "react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Percent,
  Wallet,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { GlobalFilters } from "@/components/filters/global-filters";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/shared/section-card";
import { ProfitabilityTable } from "@/components/reports/profitability-table";
import { DirectionView } from "@/components/demo/direction-view";
import { AccountingIntegrationCard } from "@/components/demo/accounting-integration-card";
import { IncomeExpenseChart } from "@/components/dashboard/charts/income-expense-chart";
import { ExpenseCategoryChart } from "@/components/dashboard/charts/expense-category-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinanceConfig, useFinanceData } from "@/lib/finance/use-finance-data";
import {
  expensesByCategory,
  getTotals,
  monthlyEvolution,
  rankBrands,
  rankLocations,
} from "@/lib/finance/calculations";
import { buildDirectionView } from "@/lib/finance/insights";
import { formatCurrency, formatPercent } from "@/lib/finance/formatters";

export default function ReportsPage() {
  const { hydrated, filtered } = useFinanceData();
  const { brands, locations } = useFinanceConfig();

  const model = useMemo(
    () => ({
      totals: getTotals(filtered),
      brandRows: rankBrands(filtered, brands),
      locationRows: rankLocations(filtered, locations),
      monthly: monthlyEvolution(filtered),
      expenseCats: expensesByCategory(filtered),
      direction: buildDirectionView(filtered, brands, locations),
    }),
    [filtered, brands, locations],
  );

  return (
    <PageShell
      title="Reportes ejecutivos"
      description="Estado general, rentabilidad, gasto por categoría y flujo mensual para dirección."
    >
      <GlobalFilters />

      {!hydrated ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <>
          <SectionCard
            title="Vista para dirección"
            description="Conclusiones y recomendación del periodo con reglas de negocio simples."
          >
            <DirectionView data={model.direction} />
          </SectionCard>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Estado general</h3>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard
                label="Ingresos"
                value={formatCurrency(model.totals.income)}
                icon={ArrowUpCircle}
                accent="income"
              />
              <KpiCard
                label="Egresos"
                value={formatCurrency(model.totals.expense)}
                icon={ArrowDownCircle}
                accent="expense"
              />
              <KpiCard
                label="Utilidad"
                value={formatCurrency(model.totals.profit)}
                icon={Wallet}
                accent="profit"
              />
              <KpiCard
                label="Margen"
                value={formatPercent(model.totals.margin)}
                icon={Percent}
                accent="profit"
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard title="Rentabilidad por marca">
              <ProfitabilityTable rows={model.brandRows} entityLabel="Marca" />
            </SectionCard>
            <SectionCard title="Rentabilidad por local">
              <ProfitabilityTable rows={model.locationRows} entityLabel="Local" />
            </SectionCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Flujo mensual"
              description="Ingresos vs egresos por mes."
            >
              <IncomeExpenseChart data={model.monthly} />
            </SectionCard>
            <SectionCard
              title="Gasto por categoría"
              description="Distribución de egresos del periodo."
            >
              <ExpenseCategoryChart data={model.expenseCats} />
            </SectionCard>
          </div>

          <AccountingIntegrationCard />
        </>
      )}
    </PageShell>
  );
}
