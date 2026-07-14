import { cn } from "@/lib/utils";
import { statusLabels } from "@/lib/finance/labels";
import type { TransactionStatus } from "@/lib/finance/types";

const STYLES: Record<TransactionStatus, string> = {
  paid: "bg-income-soft text-income border-income/30",
  pending: "bg-pending-soft text-pending-foreground border-pending/40",
  cancelled: "bg-cancelled-soft text-muted-foreground border-border",
};

export function TransactionStatusBadge({
  status,
  className,
}: {
  status: TransactionStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLES[status],
        className,
      )}
    >
      <span
        className={cn("size-1.5 rounded-full", {
          "bg-income": status === "paid",
          "bg-pending": status === "pending",
          "bg-muted-foreground": status === "cancelled",
        })}
      />
      {statusLabels[status]}
    </span>
  );
}
