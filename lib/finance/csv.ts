import { brandById, costCenterById, locationById } from "./mock-data";
import type { FinancialTransaction, PaymentMethod, TransactionStatus, TransactionType } from "./types";

const TYPE_LABEL: Record<TransactionType, string> = {
  income: "Ingreso",
  expense: "Egreso",
};

const STATUS_LABEL: Record<TransactionStatus, string> = {
  paid: "Pagado",
  pending: "Pendiente",
  cancelled: "Anulado",
};

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: "Efectivo",
  transfer: "Transferencia",
  card: "Tarjeta",
  other: "Otro",
};

const HEADERS = [
  "Fecha",
  "Tipo",
  "Marca",
  "Local",
  "Centro de costo",
  "Categoría",
  "Descripción",
  "Monto",
  "Estado",
  "Método de pago",
  "Referencia",
  "Proveedor",
  "Observación",
];

function escapeCell(value: string | number | undefined): string {
  const str = value === undefined || value === null ? "" : String(value);
  if (/[",\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function transactionsToCsv(transactions: FinancialTransaction[]): string {
  const rows = transactions.map((t) => [
    t.date,
    TYPE_LABEL[t.type],
    brandById.get(t.brandId)?.name ?? t.brandId,
    locationById.get(t.locationId)?.name ?? t.locationId,
    t.costCenterId ? (costCenterById.get(t.costCenterId)?.name ?? t.costCenterId) : "",
    t.category,
    t.description,
    t.amount.toFixed(2),
    STATUS_LABEL[t.status],
    t.paymentMethod ? PAYMENT_LABEL[t.paymentMethod] : "",
    t.reference ?? "",
    t.provider ?? "",
    t.notes ?? "",
  ]);

  return [HEADERS, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\r\n");
}

/** Triggers a client-side download of the given transactions as CSV. */
export function downloadTransactionsCsv(
  transactions: FinancialTransaction[],
  filename = "movimientos.csv",
): void {
  const csv = transactionsToCsv(transactions);
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
