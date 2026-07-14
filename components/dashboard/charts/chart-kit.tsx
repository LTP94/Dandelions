"use client";

import { formatCurrency } from "@/lib/finance/formatters";

// Semantic series roles (reference CSS vars so they swap in dark mode).
export const seriesColors = {
  income: "var(--income)",
  expense: "var(--expense)",
  profit: "var(--primary)",
} as const;

// Validated categorical slots for category breakdowns (skip red/magenta which
// read as "expense/negative"): blue, aqua, yellow, green, violet, orange.
export const categoryColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-8)",
];

export const axisTick = {
  fontSize: 12,
  fill: "var(--muted-foreground)",
};

export const gridStroke = "var(--border)";

type TooltipRow = { name: string; value: number; color?: string };

export function MoneyTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ name?: string; value?: number; color?: string; payload?: unknown }>;
}) {
  if (!active || !payload?.length) return null;
  const rows: TooltipRow[] = payload.map((p) => ({
    name: String(p.name ?? ""),
    value: Number(p.value ?? 0),
    color: p.color,
  }));
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      {label !== undefined ? (
        <p className="mb-1 font-medium text-popover-foreground">{label}</p>
      ) : null}
      <div className="space-y-1">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              {r.color ? (
                <span
                  className="size-2 rounded-[2px]"
                  style={{ background: r.color }}
                />
              ) : null}
              {r.name}
            </span>
            <span className="font-medium tabular-nums text-popover-foreground">
              {formatCurrency(r.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
