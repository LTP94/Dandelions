import type { FinancialTransaction } from "../types";

let counter = 0;

/** Minimal transaction factory for tests. */
export function tx(
  over: Partial<FinancialTransaction> & { amount: number; type: FinancialTransaction["type"] },
): FinancialTransaction {
  counter += 1;
  const date = over.date ?? "2026-03-10";
  return {
    id: over.id ?? `t-${counter}`,
    date,
    type: over.type,
    brandId: over.brandId ?? "b-1",
    locationId: over.locationId ?? "l-1",
    costCenterId: over.costCenterId,
    category: over.category ?? "General",
    description: over.description ?? "Movimiento de prueba",
    amount: over.amount,
    paymentMethod: over.paymentMethod,
    status: over.status ?? "paid",
    reference: over.reference,
    provider: over.provider,
    notes: over.notes,
    createdAt: over.createdAt ?? `${date}T09:00:00.000Z`,
    updatedAt: over.updatedAt ?? `${date}T09:00:00.000Z`,
    externalSystem: over.externalSystem,
    accountingStatus: over.accountingStatus,
    documentType: over.documentType,
    documentNumber: over.documentNumber,
    externalId: over.externalId,
  };
}
