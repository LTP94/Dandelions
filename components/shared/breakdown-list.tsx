import { formatCurrency, formatPercent } from "@/lib/finance/formatters";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";

export type BreakdownItem = { id: string; label: string; amount: number };

/** Simple magnitude breakdown: label + bar + amount + share of total. */
export function BreakdownList({
  items,
  limit,
  accent = "primary",
  emptyLabel = "Sin datos para el periodo seleccionado.",
}: {
  items: BreakdownItem[];
  limit?: number;
  accent?: "primary" | "income" | "expense";
  emptyLabel?: string;
}) {
  const sorted = [...items].sort((a, b) => b.amount - a.amount);
  const shown = limit ? sorted.slice(0, limit) : sorted;
  const total = sorted.reduce((a, i) => a + i.amount, 0);
  const max = Math.max(1, ...shown.map((i) => i.amount));

  if (shown.length === 0 || total === 0) {
    return <EmptyState title="Sin resultados" description={emptyLabel} />;
  }

  const barColor =
    accent === "income" ? "bg-income" : accent === "expense" ? "bg-expense" : "bg-primary";

  return (
    <ul className="space-y-3">
      {shown.map((item) => (
        <li key={item.id} className="space-y-1">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="truncate">{item.label}</span>
            <span className="shrink-0 font-medium tabular-nums">
              {formatCurrency(item.amount)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", barColor)}
                style={{ width: `${(item.amount / max) * 100}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
              {formatPercent(total > 0 ? item.amount / total : 0)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
