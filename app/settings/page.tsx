"use client";

import { Building2, MapPin, Tags, Users, Wallet2 } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { SectionCard } from "@/components/shared/section-card";
import { ComingSoonCard } from "@/components/demo/coming-soon-card";
import { RestoreDemoButton } from "@/components/transactions/restore-demo-button";
import { Badge } from "@/components/ui/badge";
import { brands, costCenters, locations } from "@/lib/finance/mock-data";

function ConfigItem({
  primary,
  secondary,
}: {
  primary: string;
  secondary?: string;
}) {
  return (
    <li className="flex items-center justify-between gap-3 border-b py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{primary}</p>
        {secondary ? (
          <p className="truncate text-xs text-muted-foreground">{secondary}</p>
        ) : null}
      </div>
      <Badge variant="secondary" className="shrink-0">
        Activo
      </Badge>
    </li>
  );
}

const locationTypeLabel: Record<string, string> = {
  physical: "Sede física",
  online: "Canal online",
  hybrid: "Híbrido",
};

export default function SettingsPage() {
  return (
    <PageShell
      title="Configuración"
      description="Marcas, locales y centros de costo del negocio, y próximas integraciones."
      actions={<RestoreDemoButton />}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          title={
            <span className="flex items-center gap-2">
              <Tags className="size-4 text-muted-foreground" /> Marcas
            </span>
          }
          description={`${brands.length} líneas de negocio`}
        >
          <ul>
            {brands.map((b) => (
              <ConfigItem key={b.id} primary={b.name} secondary={b.description} />
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title={
            <span className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" /> Locales y canales
            </span>
          }
          description={`${locations.length} sedes y canales`}
        >
          <ul>
            {locations.map((l) => (
              <ConfigItem
                key={l.id}
                primary={l.name}
                secondary={`${locationTypeLabel[l.type]} · ${l.city}`}
              />
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          title={
            <span className="flex items-center gap-2">
              <Wallet2 className="size-4 text-muted-foreground" /> Centros de costo
            </span>
          }
          description={`${costCenters.length} centros de costo`}
        >
          <ul>
            {costCenters.map((c) => (
              <ConfigItem key={c.id} primary={c.name} />
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ComingSoonCard
          icon={Building2}
          title="Integración contable"
          description="Conectar el panel con el sistema contable actual para eliminar la doble digitación."
          points={[
            "Importación automática de facturas",
            "Mapeo a marca, local y centro de costo",
            "Conciliación y reportes automáticos",
          ]}
        />
        <ComingSoonCard
          icon={Users}
          title="CRM y clientes"
          description="Gestión administrativa de clientes, servicios contratados y seguimiento comercial."
          points={[
            "Clientes y contactos",
            "Servicios contratados y estado de pago",
            "Historial administrativo (sin datos clínicos)",
          ]}
        />
      </div>
    </PageShell>
  );
}
