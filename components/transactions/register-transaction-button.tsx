"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import type { TransactionType } from "@/lib/finance/types";

export function RegisterTransactionButton({
  createType = "income",
  lockType = false,
  label = "Registrar movimiento",
}: {
  createType?: TransactionType;
  lockType?: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {label}
      </Button>
      <TransactionFormDialog
        open={open}
        onOpenChange={setOpen}
        createType={createType}
        lockType={lockType}
      />
    </>
  );
}
