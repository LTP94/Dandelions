"use client";

import { useMemo } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { GlobalFilters } from "@/components/filters/global-filters";
import { SectionCard } from "@/components/shared/section-card";
import { ProfitabilityBarChart } from "@/components/reports/profitability-bar-chart";
import { ProfitabilityTable } from "@/components/reports/profitability-table";
import { InsightCard } from "@/components/dashboard/insight-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFinanceConfig, useFinanceData } from "@/lib/finance/use-finance-data";
import { bestByMargin, bestByProfit, rankBrands, weakestByMargin } from "@/lib/finance/calculations";
import { formatCurrency, formatPercent } from "@/lib/finance/formatters";

export default function BrandProfitabilityPage() {
  const { hydrated, filtered } = useFinanceData();
  const { brands } = useFinanceConfig();

  const model = useMemo(() => {
    const rows = rankBrands(filtered, brands);
    return {
      rows,
      best: bestByProfit(rows),
      bestMargin: bestByMargin(rows),
      weakest: weakestByMargin(rows),
    };
  }, [filtered, brands]);

  return (
    <PageShell
      title="Rentabilidad por marca"
      description="¿Qué marca genera más ingresos y cuál deja mejor margen?"
    >
      <GlobalFilters hideType />

      {!hydrated ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <>
          <div className="grid gap-3 lg:grid-cols-3">
            {model.best ? (
              <InsightCard
                insight={{
                  id: "best",
                  tone: "positive",
                  title: "Mayor utilidad",
                  text: `${model.best.name} aporta la mayor utilidad del periodo.`,
                  metric: `${formatCurrency(model.best.profit)} de utilidad`,
                }}
              />
            ) : null}
            {model.bestMargin ? (
              <InsightCard
                insight={{
                  id: "margin",
                  tone: "neutral",
                  title: "Mejor margen",
                  text: `${model.bestMargin.name} tiene el mejor margen operativo.`,
                  metric: `Margen ${formatPercent(model.bestMargin.margin)}`,
                }}
              />
            ) : null}
            {model.weakest ? (
              <InsightCard
                insight={{
                  id: "weak",
                  tone: "warning",
                  title: "Marca a revisar",
                  text: `${model.weakest.name} presenta el margen más bajo del periodo.`,
                  metric: `Margen ${formatPercent(model.weakest.margin)}`,
                }}
              />
            ) : null}
          </div>

          <SectionCard
            title="Ingresos vs egresos por marca"
            description="Comparativo de ingresos y egresos de cada marca."
          >
            <ProfitabilityBarChart rows={model.rows} />
          </SectionCard>

          <SectionCard
            title="Detalle de rentabilidad por marca"
            description="Ingresos, egresos, utilidad, margen y participación por marca."
          >
            <ProfitabilityTable rows={model.rows} entityLabel="Marca" />
          </SectionCard>
        </>
      )}
    </PageShell>
  );
}
