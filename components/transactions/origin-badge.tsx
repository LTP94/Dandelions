import { CircleDot, FileSpreadsheet, PencilLine, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  accountingStatusLabels,
  externalSystemLabels,
} from "@/lib/finance/labels";
import type { FinancialTransaction } from "@/lib/finance/types";

/** Origin badge (CTO §5) — hints at the future accounting integration. */
export function OriginBadge({
  transaction,
  className,
}: {
  transaction: FinancialTransaction;
  className?: string;
}) {
  const { externalSystem = "manual", accountingStatus } = transaction;

  if (accountingStatus === "needs_review") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-pending/40 bg-pending-soft px-2 py-0.5 text-xs font-medium text-pending-foreground",
          className,
        )}
        title={accountingStatusLabels.needs_review}
      >
        <CircleDot className="size-3" />
        Revisión
      </span>
    );
  }

  const Icon =
    externalSystem === "accounting_system"
      ? RefreshCw
      : externalSystem === "csv_import"
        ? FileSpreadsheet
        : PencilLine;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground",
        className,
      )}
      title={
        accountingStatus ? accountingStatusLabels[accountingStatus] : undefined
      }
    >
      <Icon className="size-3" />
      {externalSystem === "accounting_system"
        ? "Contabilidad"
        : externalSystemLabels[externalSystem]}
    </span>
  );
}
