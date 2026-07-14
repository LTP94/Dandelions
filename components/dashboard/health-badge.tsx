import { cn } from "@/lib/utils";
import { healthLabels, healthShortLabels } from "@/lib/finance/labels";
import type { FinancialHealth } from "@/lib/finance/types";

const STYLES: Record<FinancialHealth, string> = {
  excellent:
    "bg-income-soft text-income border-income/30",
  healthy:
    "bg-primary/10 text-primary border-primary/25",
  watch:
    "bg-pending-soft text-pending-foreground border-pending/40",
  risk: "bg-expense-soft text-expense border-expense/30",
  no_data: "bg-muted text-muted-foreground border-border",
};

export function HealthBadge({
  health,
  short = false,
  className,
}: {
  health: FinancialHealth;
  short?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLES[health],
        className,
      )}
    >
      <span
        className={cn("size-1.5 rounded-full", {
          "bg-income": health === "excellent",
          "bg-primary": health === "healthy",
          "bg-pending": health === "watch",
          "bg-expense": health === "risk",
          "bg-muted-foreground": health === "no_data",
        })}
      />
      {short ? healthShortLabels[health] : healthLabels[health]}
    </span>
  );
}
