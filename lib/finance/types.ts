// Domain model for the managerial financial layer.
// No clinical/patient data — only financial, administrative and commercial data.

export type BrandSegment =
  | "women"
  | "men"
  | "children"
  | "family"
  | "corporate"
  | "online"
  | "other";

export type Brand = {
  id: string;
  name: string;
  segment: BrandSegment;
  description?: string | null;
  status: "active" | "inactive";
};

export type Location = {
  id: string;
  name: string;
  type: "physical" | "online" | "hybrid" | "administrative";
  city: string | null;
  status: "active" | "inactive";
};

export type CostCenterType =
  | "operations"
  | "marketing"
  | "admin"
  | "clinical"
  | "technology"
  | "facilities"
  | "taxes"
  | "other";

export type CostCenter = {
  id: string;
  name: string;
  type: CostCenterType;
  status: "active" | "inactive";
};

export type TransactionType = "income" | "expense";
export type TransactionStatus = "paid" | "pending" | "cancelled";
export type PaymentMethod = string;

// Future accounting-integration fields (modelled + surfaced in UI, not wired to a real system).
export type ExternalSystem =
  | "manual"
  | "invoice_upload"
  | "accounting_system"
  | "csv_import";
export type DocumentType = "invoice" | "receipt" | "adjustment" | "other";
export type AccountingStatus = "not_synced" | "synced" | "needs_review";

export type FinancialTransaction = {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  type: TransactionType;
  brandId: string;
  locationId: string;
  costCenterId?: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod?: PaymentMethod;
  paymentMethodId?: string;
  status: TransactionStatus;
  reference?: string;
  provider?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  brandName?: string;
  locationName?: string;
  costCenterName?: string;
  invoiceStatus?: "draft" | "submitted" | "approved" | "rejected";

  // Future accounting integration (optional)
  externalSystem?: ExternalSystem;
  externalId?: string;
  documentNumber?: string;
  documentType?: DocumentType;
  accountingStatus?: AccountingStatus;
};

// ---- Derived / computed shapes ----

export type Totals = {
  income: number;
  expense: number;
  profit: number;
  margin: number; // 0..1
  pendingIncome: number;
  pendingExpense: number;
  transactionCount: number;
};

export type FinancialHealth =
  | "excellent"
  | "healthy"
  | "watch"
  | "risk"
  | "no_data";

export type GroupRow = {
  id: string;
  name: string;
  income: number;
  expense: number;
  profit: number;
  margin: number; // 0..1
  share: number; // 0..1 share of total income
  health: FinancialHealth;
  transactionCount: number;
};

export type MonthlyPoint = {
  month: string; // yyyy-mm
  label: string; // e.g. "ene 25"
  income: number;
  expense: number;
  profit: number;
};

export type CategorySlice = {
  category: string;
  amount: number;
  share: number; // 0..1
};

export type InsightTone = "positive" | "neutral" | "warning";

export type Insight = {
  id: string;
  tone: InsightTone;
  title: string;
  text: string;
  metric?: string; // human-readable metric this insight is anchored to
};

export type Target = {
  key: string;
  metric: string;
  actual: number;
  goal: number;
  format: "currency" | "percent";
  ratio: number; // actual/goal (or capped for expenses)
  statusLabel: string;
  tone: InsightTone;
};

export type Comparison = {
  current: number;
  previous: number;
  delta: number; // current - previous
  deltaRatio: number; // (current-previous)/previous, 0 if previous is 0
};
