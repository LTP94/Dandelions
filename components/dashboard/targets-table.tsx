import { Target as TargetIcon } from "lucide-react";
import {
  formatCurrency,
  formatMonthLabel,
  formatPercent,
} from "@/lib/finance/formatters";
import type { InsightTone, Target } from "@/lib/finance/types";
import { cn } from "@/lib/utils";

const TONE_TEXT: Record<InsightTone, string> = {
  positive: "text-income",
  neutral: "text-pending-foreground",
  warning: "text-expense",
};

const TONE_BAR: Record<InsightTone, string> = {
  positive: "bg-income",
  neutral: "bg-pending",
  warning: "bg-expense",
};

function value(t: Target): string {
  return t.format === "currency"
    ? formatCurrency(t.actual)
    : formatPercent(t.actual);
}
function goal(t: Target): string {
  return t.format === "currency"
    ? formatCurrency(t.goal)
    : formatPercent(t.goal);
}

/** Actual vs goal for the latest month (CTO §4). */
export function TargetsTable({
  targets,
  month,
}: {
  targets: Target[];
  month?: string;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <TargetIcon className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Cumplimiento de metas</h3>
        {month ? (
          <span className="text-xs text-muted-foreground">
            · {formatMonthLabel(month)}
          </span>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {targets.map((t) => (
          <div key={t.key} className="rounded-xl border p-4">
            <p className="text-xs font-medium text-muted-foreground">
              {t.metric}
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{value(t)}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", TONE_BAR[t.tone])}
                style={{ width: `${Math.min(100, Math.max(4, t.ratio * 100))}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Meta {goal(t)}</span>
              <span className={cn("font-medium", TONE_TEXT[t.tone])}>
                {t.statusLabel}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
