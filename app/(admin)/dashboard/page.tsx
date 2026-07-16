"use client";

import { useMemo } from "react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Clock,
  MapPin,
  Percent,
  PieChart,
  Tags,
  Wallet,
  FileText,
  CircleDot,
  PencilLine,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { GlobalFilters } from "@/components/filters/global-filters";
import { RegisterTransactionButton } from "@/components/transactions/register-transaction-button";
import { ExecutiveSummary } from "@/components/dashboard/executive-summary";
import { BeforeAfter } from "@/components/demo/before-after";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { TargetsTable } from "@/components/dashboard/targets-table";
import { RankingList } from "@/components/dashboard/ranking-list";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { SectionCard } from "@/components/shared/section-card";
import { StatDelta } from "@/components/shared/stat-delta";
import { IncomeExpenseChart } from "@/components/dashboard/charts/income-expense-chart";
import { MonthlyTrendChart } from "@/components/dashboard/charts/monthly-trend-chart";
import { ExpenseCategoryChart } from "@/components/dashboard/charts/expense-category-chart";
import { useFinanceConfig, useFinanceData } from "@/lib/finance/use-finance-data";
import {
  bestByMargin,
  bestByProfit,
  compareMonthOverMonth,
  expensesByCategory,
  getTargetsStatus,
  getTotals,
  latestMonthTotals,
  monthlyEvolution,
  rankBrands,
  rankLocations,
} from "@/lib/finance/calculations";
import { buildInsights } from "@/lib/finance/insights";
import { monthlyTargets } from "@/lib/finance/mock-targets";
import {
  formatCurrency,
  formatPercent,
} from "@/lib/finance/formatters";

export default function DashboardPage() {
  const { hydrated, filtered } = useFinanceData();
  const { brands, locations } = useFinanceConfig();

  const model = useMemo(() => {
    const totals = getTotals(filtered);
    const mom = compareMonthOverMonth(filtered);
    const brandRows = rankBrands(filtered, brands);
    const locationRows = rankLocations(filtered, locations);
    const monthly = monthlyEvolution(filtered);
    const expenseCats = expensesByCategory(filtered);
    const insights = buildInsights(filtered, brands, locations);
    const targets = getTargetsStatus(filtered, monthlyTargets);
    const latest = latestMonthTotals(filtered);
    const invoiceTransactions = filtered.filter((item) => item.externalSystem === "invoice_upload");
    return {
      totals,
      mom,
      brandRows,
      locationRows,
      monthly,
      expenseCats,
      insights,
      targets,
      latestMonth: latest.month,
      bestBrand: bestByProfit(brandRows),
      bestLocation: bestByMargin(locationRows),
      topExpense: expenseCats[0],
      invoiceCount: invoiceTransactions.length,
      pendingInvoiceCount: invoiceTransactions.filter((item) => item.invoiceStatus === "submitted").length,
      invoiceAmount: invoiceTransactions.filter((item) => item.status !== "cancelled").reduce((sum, item) => sum + item.amount, 0),
      manualCount: filtered.filter((item) => item.externalSystem === "manual").length,
    };
  }, [filtered, brands, locations]);

  return (
    <PageShell
      title="Estado financiero del periodo"
      description="Vista gerencial centralizada de ingresos, egresos, utilidad y rentabilidad por marca, local y fecha."
      actions={<RegisterTransactionButton />}
    >
      <GlobalFilters />

      {!hydrated ? (
        <DashboardSkeleton />
      ) : (
        <>
          <ExecutiveSummary insights={model.insights} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard label="Facturas" value={String(model.invoiceCount)} icon={FileText} hint="Documentos del periodo" />
            <KpiCard label="Sin revisar" value={String(model.pendingInvoiceCount)} icon={CircleDot} accent="pending" hint="Pendientes de aprobación" />
            <KpiCard label="Monto desde facturas" value={formatCurrency(model.invoiceAmount)} icon={Wallet} accent="expense" />
            <KpiCard label="Movimientos manuales" value={String(model.manualCount)} icon={PencilLine} hint="Registros sin factura" />
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              label="Ingresos totales"
              value={formatCurrency(model.totals.income)}
              icon={ArrowUpCircle}
              accent="income"
              footer={
                model.mom.hasPrevious ? (
                  <StatDelta ratio={model.mom.income.deltaRatio} />
                ) : null
              }
            />
            <KpiCard
              label="Egresos totales"
              value={formatCurrency(model.totals.expense)}
              icon={ArrowDownCircle}
              accent="expense"
              footer={
                model.mom.hasPrevious ? (
                  <StatDelta
                    ratio={model.mom.expense.deltaRatio}
                    positiveIsGood={false}
                  />
                ) : null
              }
            />
            <KpiCard
              label="Utilidad neta"
              value={formatCurrency(model.totals.profit)}
              icon={Wallet}
              accent="profit"
              footer={
                model.mom.hasPrevious ? (
                  <StatDelta ratio={model.mom.profit.deltaRatio} />
                ) : null
              }
            />
            <KpiCard
              label="Margen operativo"
              value={formatPercent(model.totals.margin)}
              icon={Percent}
              accent="profit"
              hint="Utilidad sobre ingresos"
            />
            <KpiCard
              label="Ingresos pendientes"
              value={formatCurrency(model.totals.pendingIncome)}
              icon={Clock}
              accent="pending"
              hint="Por cobrar en el periodo"
            />
            <KpiCard
              label="Marca más rentable"
              value={
                <span className="text-lg">
                  {model.bestBrand?.name ?? "—"}
                </span>
              }
              icon={Tags}
              hint={
                model.bestBrand
                  ? `${formatCurrency(model.bestBrand.profit)} de utilidad`
                  : "Sin datos"
              }
            />
            <KpiCard
              label="Local más rentable"
              value={
                <span className="text-lg">
                  {model.bestLocation?.name ?? "—"}
                </span>
              }
              icon={MapPin}
              hint={
                model.bestLocation
                  ? `Margen ${formatPercent(model.bestLocation.margin)}`
                  : "Sin datos"
              }
            />
            <KpiCard
              label="Mayor categoría de gasto"
              value={
                <span className="text-lg">
                  {model.topExpense?.category ?? "—"}
                </span>
              }
              icon={PieChart}
              hint={
                model.topExpense
                  ? `${formatCurrency(model.topExpense.amount)} · ${formatPercent(
                      model.topExpense.share,
                    )}`
                  : "Sin datos"
              }
            />
          </div>

          {/* Metas */}
          <TargetsTable targets={model.targets} month={model.latestMonth} />

          {/* Tendencias */}
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Ingresos vs egresos"
              description="Comparativo mensual del periodo seleccionado."
            >
              <IncomeExpenseChart data={model.monthly} />
            </SectionCard>
            <SectionCard
              title="Evolución de la utilidad"
              description="Utilidad neta mes a mes."
            >
              <MonthlyTrendChart data={model.monthly} />
            </SectionCard>
          </div>

          {/* Rankings */}
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Rentabilidad por marca"
              description="Marcas ordenadas por utilidad del periodo."
            >
              <RankingList rows={model.brandRows} limit={5} />
            </SectionCard>
            <SectionCard
              title="Rentabilidad por local"
              description="Sedes y canales ordenados por utilidad."
            >
              <RankingList rows={model.locationRows} limit={5} />
            </SectionCard>
          </div>

          {/* Gastos + movimientos recientes */}
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Distribución de gastos"
              description="Principales categorías de egreso del periodo."
            >
              <ExpenseCategoryChart data={model.expenseCats} />
            </SectionCard>
            <SectionCard
              title="Movimientos recientes"
              description="Últimos registros según los filtros aplicados."
            >
              <RecentTransactions transactions={filtered} limit={6} />
            </SectionCard>
          </div>

          <BeforeAfter />
        </>
      )}
    </PageShell>
  );
}
