import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HealthBadge } from "@/components/dashboard/health-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatPercent } from "@/lib/finance/formatters";
import type { GroupRow } from "@/lib/finance/types";
import { cn } from "@/lib/utils";

export function ProfitabilityTable({
  rows,
  entityLabel,
}: {
  rows: GroupRow[];
  entityLabel: string;
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="Sin datos para el periodo"
        description="Ajuste los filtros para ver la rentabilidad."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table className="min-w-[720px]">
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>{entityLabel}</TableHead>
            <TableHead className="text-right">Ingresos</TableHead>
            <TableHead className="text-right">Egresos</TableHead>
            <TableHead className="text-right">Utilidad</TableHead>
            <TableHead className="text-right">Margen</TableHead>
            <TableHead className="text-right">Participación</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-medium">{row.name}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(row.income)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {formatCurrency(row.expense)}
              </TableCell>
              <TableCell
                className={cn(
                  "text-right font-medium tabular-nums",
                  row.profit >= 0 ? "text-income" : "text-expense",
                )}
              >
                {formatCurrency(row.profit)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatPercent(row.margin)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {formatPercent(row.share)}
              </TableCell>
              <TableCell>
                <HealthBadge health={row.health} short />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
