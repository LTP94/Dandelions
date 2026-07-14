import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatSignedPercent } from "@/lib/finance/formatters";

/**
 * Month-over-month delta chip. `positiveIsGood` flips the color semantics
 * (e.g. rising expenses are not "good").
 */
export function StatDelta({
  ratio,
  positiveIsGood = true,
  suffix = "vs mes anterior",
  className,
}: {
  ratio: number;
  positiveIsGood?: boolean;
  suffix?: string;
  className?: string;
}) {
  const flat = Math.abs(ratio) < 0.001;
  const up = ratio > 0;
  const good = flat ? true : up === positiveIsGood;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium",
        flat
          ? "text-muted-foreground"
          : good
            ? "text-income"
            : "text-expense",
        className,
      )}
    >
      <Icon className="size-3.5" />
      <span>{flat ? "Sin cambio" : formatSignedPercent(ratio)}</span>
      {suffix ? (
        <span className="font-normal text-muted-foreground">{suffix}</span>
      ) : null}
    </span>
  );
}
