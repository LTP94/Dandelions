import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { FinancialTransaction } from "@/lib/finance/types";

type JoinedRow = {
  id: string;
  date: string;
  type: FinancialTransaction["type"];
  brand_id: string;
  location_id: string;
  cost_center_id: string | null;
  description: string;
  amount: number;
  status: FinancialTransaction["status"];
  reference: string | null;
  provider: string | null;
  notes: string | null;
  source: FinancialTransaction["externalSystem"];
  document_number: string | null;
  document_type: FinancialTransaction["documentType"] | null;
  accounting_status: FinancialTransaction["accountingStatus"];
  created_at: string;
  updated_at: string;
  brands: { name: string } | null;
  locations: { name: string } | null;
  cost_centers: { name: string } | null;
  categories: { name: string } | null;
  payment_methods: { id: string; name: string } | null;
  invoice_uploads: { status: FinancialTransaction["invoiceStatus"] }[] | null;
};

export const getTransactions = cache(async (): Promise<FinancialTransaction[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("financial_transactions")
    .select(
      "*, brands(name), locations(name), cost_centers(name), categories(name), payment_methods(id,name), invoice_uploads(status)",
    )
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar los movimientos: ${error.message}`);

  return ((data ?? []) as unknown as JoinedRow[]).map((row) => ({
    id: row.id,
    date: row.date,
    type: row.type,
    brandId: row.brand_id,
    locationId: row.location_id,
    costCenterId: row.cost_center_id ?? undefined,
    category: row.categories?.name ?? "Sin categoría",
    description: row.description,
    amount: Number(row.amount),
    paymentMethod: row.payment_methods?.name,
    paymentMethodId: row.payment_methods?.id,
    status: row.status,
    reference: row.reference ?? undefined,
    provider: row.provider ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    brandName: row.brands?.name,
    locationName: row.locations?.name,
    costCenterName: row.cost_centers?.name,
    externalSystem: row.source,
    documentNumber: row.document_number ?? undefined,
    documentType: row.document_type ?? undefined,
    accountingStatus: row.accounting_status,
    invoiceStatus: row.invoice_uploads?.[0]?.status,
  }));
});
