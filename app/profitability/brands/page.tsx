import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Tags } from "lucide-react";

export default function BrandProfitabilityPage() {
  return (
    <PageShell
      title="Rentabilidad por marca"
      description="¿Qué marca genera más ingresos y cuál deja mejor margen?"
    >
      <EmptyState
        icon={Tags}
        title="Rentabilidad por marca en construcción"
        description="Se habilitará junto con los reportes de rentabilidad."
      />
    </PageShell>
  );
}
