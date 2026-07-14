"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrencyAbbrev } from "@/lib/finance/formatters";
import type { MonthlyPoint } from "@/lib/finance/types";
import { EmptyState } from "@/components/shared/empty-state";
import { axisTick, gridStroke, MoneyTooltip, seriesColors } from "./chart-kit";

/** Single-series profit trend — the title names the series, so no legend. */
export function MonthlyTrendChart({ data }: { data: MonthlyPoint[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="Sin datos suficientes"
        description="No hay datos para calcular la tendencia de utilidad."
        className="h-[300px] justify-center"
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={seriesColors.profit} stopOpacity={0.28} />
            <stop offset="100%" stopColor={seriesColors.profit} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={gridStroke} strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} />
        <YAxis
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={64}
          tickFormatter={(v) => formatCurrencyAbbrev(Number(v))}
        />
        <Tooltip cursor={{ stroke: "var(--border)" }} content={<MoneyTooltip />} />
        <Area
          type="monotone"
          dataKey="profit"
          name="Utilidad"
          stroke={seriesColors.profit}
          strokeWidth={2}
          fill="url(#profitFill)"
          dot={{ r: 3, fill: seriesColors.profit, strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
