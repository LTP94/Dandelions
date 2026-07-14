import {
  Award,
  Clock,
  MapPin,
  TrendingDown,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/finance/formatters";
import type { DirectionView as DirectionViewData } from "@/lib/finance/insights";

function Item({
  icon: Icon,
  label,
  value,
  sub,
  tone = "neutral",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  tone?: "positive" | "neutral" | "warning";
}) {
  const chip =
    tone === "positive"
      ? "bg-income-soft text-income"
      : tone === "warning"
        ? "bg-pending-soft text-pending-foreground"
        : "bg-primary/10 text-primary";
  return (
    <div className="flex items-start gap-3 rounded-xl border p-4">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${chip}`}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p className="truncate text-sm font-semibold">{value}</p>
        {sub ? <p className="text-xs text-muted-foreground">{sub}</p> : null}
      </div>
    </div>
  );
}

/** "Vista para dirección" (CTO §12) — reglas simples de negocio, no IA. */
export function DirectionView({ data }: { data: DirectionViewData }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.bestBrand ? (
          <Item
            icon={Award}
            tone="positive"
            label="Mejor marca"
            value={data.bestBrand.name}
            sub={`${formatCurrency(data.bestBrand.profit)} de utilidad`}
          />
        ) : null}
        {data.watchBrand ? (
          <Item
            icon={TrendingDown}
            tone="warning"
            label="Marca a revisar"
            value={data.watchBrand.name}
            sub={`Margen ${formatPercent(data.watchBrand.margin)}`}
          />
        ) : null}
        {data.bestLocation ? (
          <Item
            icon={MapPin}
            tone="positive"
            label="Mejor local"
            value={data.bestLocation.name}
            sub={`Margen ${formatPercent(data.bestLocation.margin)}`}
          />
        ) : null}
        {data.watchLocation ? (
          <Item
            icon={TriangleAlert}
            tone="warning"
            label="Local a revisar"
            value={data.watchLocation.name}
            sub={`Margen ${formatPercent(data.watchLocation.margin)}`}
          />
        ) : null}
        {data.topExpenseCategory ? (
          <Item
            icon={Wallet}
            label="Gasto principal"
            value={data.topExpenseCategory.category}
            sub={`${formatCurrency(data.topExpenseCategory.amount)} · ${formatPercent(
              data.topExpenseCategory.share,
            )}`}
          />
        ) : null}
        <Item
          icon={Clock}
          label="Ingresos pendientes"
          value={formatCurrency(data.pendingIncome)}
          sub="Por cobrar en el periodo"
        />
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          Recomendación del periodo
        </p>
        <p className="mt-1 text-sm">{data.recommendation}</p>
      </div>
    </div>
  );
}
