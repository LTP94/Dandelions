import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { FileBarChart } from "lucide-react";

export default function ReportsPage() {
  return (
    <PageShell
      title="Reportes ejecutivos"
      description="Estado general, rentabilidad, gasto por categoría y flujo mensual."
    >
      <EmptyState
        icon={FileBarChart}
        title="Reportes en construcción"
        description="Se habilitarán en el bloque de reportes y pulido comercial."
      />
    </PageShell>
  );
}
