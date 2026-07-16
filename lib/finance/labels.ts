import type {
  AccountingStatus,
  ExternalSystem,
  FinancialHealth,
  PaymentMethod,
  TransactionStatus,
  TransactionType,
} from "./types";

export const typeLabels: Record<TransactionType, string> = {
  income: "Ingreso",
  expense: "Egreso",
};

export const statusLabels: Record<TransactionStatus, string> = {
  paid: "Pagado",
  pending: "Pendiente",
  cancelled: "Anulado",
};

export const paymentLabels: Record<PaymentMethod, string> = {
  cash: "Efectivo",
  transfer: "Transferencia",
  card: "Tarjeta",
  other: "Otro",
};

export const healthLabels: Record<FinancialHealth, string> = {
  excellent: "Excelente margen",
  healthy: "Rentable",
  watch: "En observación",
  risk: "Riesgo por costos",
  no_data: "Sin datos",
};

export const healthShortLabels: Record<FinancialHealth, string> = {
  excellent: "Excelente",
  healthy: "Rentable",
  watch: "Observación",
  risk: "Riesgo",
  no_data: "Sin datos",
};

export const externalSystemLabels: Record<ExternalSystem, string> = {
  manual: "Manual",
  invoice_upload: "Factura",
  accounting_system: "Contabilidad",
  csv_import: "Importado CSV",
};

export const accountingStatusLabels: Record<AccountingStatus, string> = {
  not_synced: "Sin sincronizar",
  synced: "Sincronizado",
  needs_review: "Pendiente de revisión",
};

export const paymentMethodOptions = Object.entries(paymentLabels).map(
  ([value, label]) => ({ value: value as PaymentMethod, label }),
);

export const statusOptions = Object.entries(statusLabels).map(
  ([value, label]) => ({ value: value as TransactionStatus, label }),
);
