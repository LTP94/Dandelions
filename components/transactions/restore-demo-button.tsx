"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTransactionsStore } from "@/lib/storage/transactions-store";

export function RestoreDemoButton({
  variant = "outline",
  label = "Restaurar datos demo",
}: {
  variant?: "outline" | "default" | "ghost";
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const resetDemo = useTransactionsStore((s) => s.resetDemo);

  return (
    <>
      <Button variant={variant} size="sm" onClick={() => setOpen(true)}>
        <RotateCcw className="size-4" />
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Restaurar datos demo</DialogTitle>
            <DialogDescription>
              Se reemplazarán todos los movimientos actuales por el conjunto de
              datos de demostración original. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                resetDemo();
                toast.success("Datos demo restaurados", {
                  description: "Se recuperó el conjunto de datos original.",
                });
                setOpen(false);
              }}
            >
              Restaurar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
