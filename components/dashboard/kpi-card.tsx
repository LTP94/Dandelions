import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Accent = "income" | "expense" | "profit" | "pending" | "neutral";

const ACCENT_ICON: Record<Accent, string> = {
  income: "bg-income-soft text-income",
  expense: "bg-expense-soft text-expense",
  profit: "bg-primary/10 text-primary",
  pending: "bg-pending-soft text-pending-foreground",
  neutral: "bg-muted text-muted-foreground",
};

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "neutral",
  footer,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  accent?: Accent;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("gap-0 py-0", className)}>
      <CardContent className="flex flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </span>
          {Icon ? (
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg",
                ACCENT_ICON[accent],
              )}
            >
              <Icon className="size-4" />
            </span>
          ) : null}
        </div>
        <div className="text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </div>
        {hint ? (
          <p className="text-xs text-muted-foreground">{hint}</p>
        ) : null}
        {footer ? <div className="pt-0.5">{footer}</div> : null}
      </CardContent>
    </Card>
  );
}
