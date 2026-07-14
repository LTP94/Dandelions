"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, formatDate } from "@/lib/finance/formatters";
import {
  brandById,
  costCenterById,
  locationById,
} from "@/lib/finance/mock-data";
import { paymentLabels } from "@/lib/finance/labels";
import type { FinancialTransaction } from "@/lib/finance/types";
import { TransactionTypeBadge } from "@/components/transactions/transaction-type-badge";
import { TransactionStatusBadge } from "@/components/transactions/transaction-status-badge";
import { OriginBadge } from "@/components/transactions/origin-badge";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  );
}

export function TransactionDetailDialog({
  transaction,
  open,
  onOpenChange,
}: {
  transaction: FinancialTransaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = transaction;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Detalle del movimiento</DialogTitle>
          <DialogDescription>
            Información completa del registro seleccionado.
          </DialogDescription>
        </DialogHeader>
        {t ? (
          <div className="space-y-0.5">
            <div className="mb-3 flex items-center gap-2">
              <TransactionTypeBadge type={t.type} />
              <TransactionStatusBadge status={t.status} />
              <OriginBadge transaction={t} />
            </div>
            <div className="mb-3 text-2xl font-semibold tabular-nums">
              {t.type === "income" ? "+" : "−"}
              {formatCurrency(t.amount)}
            </div>
            <Row label="Fecha" value={formatDate(t.date)} />
            <Row label="Descripción" value={t.description} />
            <Row label="Categoría" value={t.category} />
            <Row label="Marca" value={brandById.get(t.brandId)?.name} />
            <Row label="Local" value={locationById.get(t.locationId)?.name} />
            <Row
              label="Centro de costo"
              value={t.costCenterId ? costCenterById.get(t.costCenterId)?.name : undefined}
            />
            <Row
              label="Método de pago"
              value={t.paymentMethod ? paymentLabels[t.paymentMethod] : undefined}
            />
            <Row label="Proveedor" value={t.provider} />
            <Row label="Referencia" value={t.reference} />
            <Row label="Documento" value={t.documentNumber} />
            <Row label="Observación" value={t.notes} />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
