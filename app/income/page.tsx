import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { ArrowUpCircle } from "lucide-react";

export default function IncomePage() {
  return (
    <PageShell
      title="Ingresos"
      description="Ingresos por marca, local y servicio en el periodo seleccionado."
    >
      <EmptyState
        icon={ArrowUpCircle}
        title="Vista de ingresos en construcción"
        description="Se habilitará junto con la capa de datos financieros."
      />
    </PageShell>
  );
}
