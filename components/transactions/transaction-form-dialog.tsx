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
import { useTransactionsStore } from "@/lib/storage/transactions-store";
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
  const add = useTransactionsStore((s) => s.add);
  const update = useTransactionsStore((s) => s.update);
  const isEdit = transaction !== null;

  const title = isEdit
    ? "Editar movimiento"
    : lockType
      ? createType === "income"
        ? "Registrar ingreso"
        : "Registrar egreso"
      : "Registrar movimiento";

  function handleSubmit(values: TransactionFormValues) {
    // Clear the type-specific fields that don't apply to the chosen type.
    const cleaned: TransactionFormValues = {
      ...values,
      costCenterId: values.type === "expense" ? values.costCenterId : undefined,
      provider: values.type === "expense" ? values.provider : undefined,
      paymentMethod: values.type === "income" ? values.paymentMethod : undefined,
      reference: values.type === "income" ? values.reference : undefined,
    };

    if (isEdit && transaction) {
      update(transaction.id, cleaned);
      toast.success("Movimiento actualizado", {
        description: "El dashboard fue actualizado con este movimiento.",
      });
    } else {
      add(cleaned);
      toast.success(
        values.type === "income" ? "Ingreso registrado" : "Egreso registrado",
        { description: "El dashboard fue actualizado con este movimiento." },
      );
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Los cambios se guardan localmente en modo demostración.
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
