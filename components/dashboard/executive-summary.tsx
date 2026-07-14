import { Sparkles } from "lucide-react";
import type { Insight } from "@/lib/finance/types";
import { InsightCard } from "@/components/dashboard/insight-card";
import { EmptyState } from "@/components/shared/empty-state";

/** Executive summary (CTO §1) — automatic conclusions in managerial language. */
export function ExecutiveSummary({ insights }: { insights: Insight[] }) {
  return (
    <section className="rounded-2xl border bg-gradient-to-br from-primary/5 to-transparent p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="size-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold">Resumen ejecutivo del periodo</h3>
          <p className="text-xs text-muted-foreground">
            Conclusiones automáticas para tomar decisiones, según los filtros aplicados.
          </p>
        </div>
      </div>
      {insights.length === 0 ? (
        <EmptyState
          title="Sin conclusiones para este filtro"
          description="Ajuste el rango de fechas o los filtros para ver el resumen ejecutivo."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {insights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>
      )}
    </section>
  );
}
