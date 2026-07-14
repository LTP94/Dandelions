import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/shared/empty-state";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <PageShell
      title="Configuración"
      description="Marcas, locales, centros de costo y próximas integraciones."
    >
      <EmptyState
        icon={Settings}
        title="Configuración en construcción"
        description="Se habilitará en el bloque de pulido comercial."
      />
    </PageShell>
  );
}
