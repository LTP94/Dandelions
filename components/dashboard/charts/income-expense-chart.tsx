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
import type { MonthlyPoint } from "@/lib/finance/types";
import { EmptyState } from "@/components/shared/empty-state";
import { axisTick, gridStroke, MoneyTooltip, seriesColors } from "./chart-kit";

export function IncomeExpenseChart({ data }: { data: MonthlyPoint[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="Sin datos suficientes"
        description="No hay movimientos para graficar en el periodo seleccionado."
        className="h-[300px] justify-center"
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }} barGap={4}>
        <CartesianGrid vertical={false} stroke={gridStroke} strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} />
        <YAxis
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={64}
          tickFormatter={(v) => formatCurrencyAbbrev(Number(v))}
        />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.4 }}
          content={<MoneyTooltip />}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
        />
        <Bar
          dataKey="income"
          name="Ingresos"
          fill={seriesColors.income}
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
        <Bar
          dataKey="expense"
          name="Egresos"
          fill={seriesColors.expense}
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
