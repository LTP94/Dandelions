"use client";

import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  buildDefaults,
  TransactionForm,
} from "@/components/transactions/transaction-form";
import { saveTransaction } from "@/lib/actions/transactions";
import type { TransactionFormValues } from "@/lib/finance/validation";
import type { FinancialTransaction, TransactionType } from "@/lib/finance/types";

export function TransactionFormDialog({
  open,
  onOpenChange,
  transaction = null,
  createType = "income",
  lockType = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: FinancialTransaction | null;
  createType?: TransactionType;
  lockType?: boolean;
}) {
  const isEdit = transaction !== null;

  const title = isEdit
    ? "Editar movimiento"
    : lockType
      ? createType === "income"
        ? "Registrar ingreso"
        : "Registrar egreso"
      : "Registrar movimiento";

  async function handleSubmit(values: TransactionFormValues) {
    // Clear the type-specific fields that don't apply to the chosen type.
    const cleaned: TransactionFormValues = {
      ...values,
      costCenterId: values.type === "expense" ? values.costCenterId : undefined,
      provider: values.type === "expense" ? values.provider : undefined,
      paymentMethod: values.type === "income" ? values.paymentMethod : undefined,
      reference: values.type === "income" ? values.reference : undefined,
    };

    const result = await saveTransaction({
      ...cleaned,
      id: isEdit ? transaction?.id : undefined,
    });
    if (!result.ok) {
      toast.error("No se pudo guardar", { description: result.message });
      return;
    }
    toast.success(result.message, { description: "Los reportes ya reflejan el cambio." });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Los cambios se guardan en la base de datos de tu organización.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <TransactionForm
            defaultValues={buildDefaults(transaction ?? undefined, createType)}
            lockType={lockType}
            submitLabel={isEdit ? "Guardar cambios" : "Registrar"}
            onSubmit={handleSubmit}
            onCancel={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
