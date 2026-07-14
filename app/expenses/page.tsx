import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { ArrowDownCircle } from "lucide-react";

export default function ExpensesPage() {
  return (
    <PageShell
      title="Egresos"
      description="Gastos por categoría, marca, local y centro de costo."
    >
      <EmptyState
        icon={ArrowDownCircle}
        title="Vista de egresos en construcción"
        description="Se habilitará junto con la capa de datos financieros."
      />
    </PageShell>
  );
}
