import { Lightbulb, TrendingUp, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Insight } from "@/lib/finance/types";

const TONE = {
  positive: {
    icon: TrendingUp,
    wrap: "border-income/25 bg-income-soft/50",
    chip: "bg-income-soft text-income",
  },
  neutral: {
    icon: Lightbulb,
    wrap: "border-primary/20 bg-primary/5",
    chip: "bg-primary/10 text-primary",
  },
  warning: {
    icon: TriangleAlert,
    wrap: "border-pending/30 bg-pending-soft/50",
    chip: "bg-pending-soft text-pending-foreground",
  },
} as const;

export function InsightCard({ insight }: { insight: Insight }) {
  const tone = TONE[insight.tone];
  const Icon = tone.icon;
  return (
    <div className={cn("rounded-xl border p-4", tone.wrap)}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            tone.chip,
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="space-y-1">
          <p className="text-sm font-semibold leading-tight">{insight.title}</p>
          <p className="text-sm text-muted-foreground">{insight.text}</p>
          {insight.metric ? (
            <p className="pt-0.5 text-xs font-medium text-foreground/70">
              {insight.metric}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
