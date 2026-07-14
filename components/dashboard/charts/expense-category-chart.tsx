"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { formatCurrency, formatPercent } from "@/lib/finance/formatters";
import type { CategorySlice } from "@/lib/finance/types";
import { EmptyState } from "@/components/shared/empty-state";
import { categoryColors } from "./chart-kit";

const MAX_SLICES = 6;

export function ExpenseCategoryChart({ data }: { data: CategorySlice[] }) {
  const { slices, colors } = useMemo(() => {
    if (data.length <= MAX_SLICES + 1) {
      return {
        slices: data,
        colors: data.map((_, i) => categoryColors[i % categoryColors.length]),
      };
    }
    const head = data.slice(0, MAX_SLICES);
    const rest = data.slice(MAX_SLICES);
    const otros: CategorySlice = {
      category: "Otros",
      amount: rest.reduce((a, s) => a + s.amount, 0),
      share: rest.reduce((a, s) => a + s.share, 0),
    };
    const merged = [...head, otros];
    return {
      slices: merged,
      colors: [
        ...head.map((_, i) => categoryColors[i % categoryColors.length]),
        "var(--muted-foreground)",
      ],
    };
  }, [data]);

  const total = slices.reduce((a, s) => a + s.amount, 0);

  if (data.length === 0) {
    return (
      <EmptyState
        title="Sin egresos registrados"
        description="No hay gastos para el filtro seleccionado."
        className="h-[260px] justify-center"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative shrink-0">
        <ResponsiveContainer width={200} height={200}>
          <PieChart>
            <Pie
              data={slices}
              dataKey="amount"
              nameKey="category"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
            >
              {slices.map((s, i) => (
                <Cell key={s.category} fill={colors[i]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted-foreground">Total egresos</span>
          <span className="text-lg font-semibold tabular-nums">
            {formatCurrency(total)}
          </span>
        </div>
      </div>

      {/* Direct labels (relief rule for the sub-3:1 categorical slots) */}
      <ul className="w-full flex-1 space-y-2">
        {slices.map((s, i) => (
          <li key={s.category} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ background: colors[i] }}
            />
            <span className="flex-1 truncate">{s.category}</span>
            <span className="font-medium tabular-nums">
              {formatCurrency(s.amount)}
            </span>
            <span className="w-10 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
              {formatPercent(s.share)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
