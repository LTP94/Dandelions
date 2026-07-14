import { formatCurrency, formatPercent } from "@/lib/finance/formatters";
import type { GroupRow } from "@/lib/finance/types";
import { HealthBadge } from "@/components/dashboard/health-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

/** Ranked list with a magnitude bar (income) + profit, margin and health. */
export function RankingList({
  rows,
  limit,
  emptyLabel = "Sin datos para el periodo seleccionado.",
}: {
  rows: GroupRow[];
  limit?: number;
  emptyLabel?: string;
}) {
  const shown = limit ? rows.slice(0, limit) : rows;
  const maxIncome = Math.max(1, ...shown.map((r) => r.income));

  if (shown.length === 0) {
    return <EmptyState title="Sin resultados" description={emptyLabel} />;
  }

  return (
    <ul className="space-y-4">
      {shown.map((row, i) => (
        <li key={row.id} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-muted text-[11px] font-semibold text-muted-foreground tabular-nums">
                {i + 1}
              </span>
              <span className="truncate text-sm font-medium">{row.name}</span>
            </div>
            <HealthBadge health={row.health} short />
          </div>
          <div className="flex items-center gap-3 pl-7">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full",
                  row.profit >= 0 ? "bg-primary" : "bg-expense",
                )}
                style={{ width: `${(row.income / maxIncome) * 100}%` }}
              />
            </div>
            <span className="w-24 shrink-0 text-right text-sm font-medium tabular-nums">
              {formatCurrency(row.income)}
            </span>
            <span className="hidden w-14 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:inline">
              {formatPercent(row.margin)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
