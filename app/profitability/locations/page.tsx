import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { MapPin } from "lucide-react";

export default function LocationProfitabilityPage() {
  return (
    <PageShell
      title="Rentabilidad por local"
      description="¿Qué sede o canal está funcionando mejor?"
    >
      <EmptyState
        icon={MapPin}
        title="Rentabilidad por local en construcción"
        description="Se habilitará junto con los reportes de rentabilidad."
      />
    </PageShell>
  );
}
