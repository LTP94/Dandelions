import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { LayoutDashboard } from "lucide-react";

export default function DashboardPage() {
  return (
    <PageShell
      title="Estado financiero del periodo"
      description="Vista gerencial centralizada de ingresos, egresos, utilidad y rentabilidad."
    >
      <EmptyState
        icon={LayoutDashboard}
        title="Dashboard en construcción"
        description="El resumen ejecutivo y los indicadores se conectarán en el siguiente bloque."
      />
    </PageShell>
  );
}
