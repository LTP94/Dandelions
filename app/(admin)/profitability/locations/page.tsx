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
import {
  bestByMargin,
  rankLocations,
  weakestByMargin,
} from "@/lib/finance/calculations";
import { formatPercent } from "@/lib/finance/formatters";

export default function LocationProfitabilityPage() {
  const { hydrated, filtered } = useFinanceData();
  const { locations } = useFinanceConfig();

  const model = useMemo(() => {
    const rows = rankLocations(filtered, locations);
    return {
      rows,
      bestMargin: bestByMargin(rows),
      weakest: weakestByMargin(rows),
    };
  }, [filtered, locations]);

  return (
    <PageShell
      title="Rentabilidad por local"
      description="¿Qué sede o canal está funcionando mejor?"
    >
      <GlobalFilters hideType />

      {!hydrated ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            {model.bestMargin ? (
              <InsightCard
                insight={{
                  id: "best",
                  tone: "positive",
                  title: "Mejor canal",
                  text: `${model.bestMargin.name} tiene el mejor margen operativo del periodo.`,
                  metric: `Margen ${formatPercent(model.bestMargin.margin)}`,
                }}
              />
            ) : null}
            {model.weakest ? (
              <InsightCard
                insight={{
                  id: "weak",
                  tone: "warning",
                  title: "Sede a revisar",
                  text: `${model.weakest.name} presenta el margen más bajo entre las sedes.`,
                  metric: `Margen ${formatPercent(model.weakest.margin)}`,
                }}
              />
            ) : null}
          </div>

          <SectionCard
            title="Ingresos vs egresos por local"
            description="Comparativo de ingresos y egresos de cada sede o canal."
          >
            <ProfitabilityBarChart rows={model.rows} />
          </SectionCard>

          <SectionCard
            title="Detalle de rentabilidad por local"
            description="Ingresos, egresos, utilidad, margen y participación por sede."
          >
            <ProfitabilityTable rows={model.rows} entityLabel="Local" />
          </SectionCard>
        </>
      )}
    </PageShell>
  );
}
