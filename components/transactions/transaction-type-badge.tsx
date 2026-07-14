import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { typeLabels } from "@/lib/finance/labels";
import type { TransactionType } from "@/lib/finance/types";

export function TransactionTypeBadge({
  type,
  className,
}: {
  type: TransactionType;
  className?: string;
}) {
  const isIncome = type === "income";
  const Icon = isIncome ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        isIncome
          ? "bg-income-soft text-income border-income/30"
          : "bg-expense-soft text-expense border-expense/30",
        className,
      )}
    >
      <Icon className="size-3" />
      {typeLabels[type]}
    </span>
  );
}
