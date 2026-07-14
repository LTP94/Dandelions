import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { ReceiptText } from "lucide-react";

export default function TransactionsPage() {
  return (
    <PageShell
      title="Movimientos financieros"
      description="Todos los ingresos y egresos del negocio, filtrables y exportables."
    >
      <EmptyState
        icon={ReceiptText}
        title="Tabla de movimientos en construcción"
        description="Se habilitará en el bloque de tabla de movimientos."
      />
    </PageShell>
  );
}
