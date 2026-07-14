"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrencyAbbrev } from "@/lib/finance/formatters";
import type { GroupRow } from "@/lib/finance/types";
import { EmptyState } from "@/components/shared/empty-state";
import {
  axisTick,
  gridStroke,
  MoneyTooltip,
  seriesColors,
} from "@/components/dashboard/charts/chart-kit";

/** Horizontal income-vs-expense bars per entity (brand/location). */
export function ProfitabilityBarChart({ rows }: { rows: GroupRow[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="Sin datos suficientes"
        description="No hay movimientos para graficar."
        className="h-[280px] justify-center"
      />
    );
  }

  const height = Math.max(220, rows.length * 56);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        layout="vertical"
        data={rows}
        margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
        barGap={2}
      >
        <CartesianGrid horizontal={false} stroke={gridStroke} strokeDasharray="3 3" />
        <XAxis
          type="number"
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatCurrencyAbbrev(Number(v))}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={120}
        />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.4 }}
          content={<MoneyTooltip />}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Bar dataKey="income" name="Ingresos" fill={seriesColors.income} radius={[0, 4, 4, 0]} maxBarSize={18} />
        <Bar dataKey="expense" name="Egresos" fill={seriesColors.expense} radius={[0, 4, 4, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
