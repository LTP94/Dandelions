import { ArrowRight, FileCheck2, FolderSync, ScrollText, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: FolderSync,
    title: "Importar facturas",
    text: "Traer los movimientos directamente desde el sistema contable actual.",
  },
  {
    icon: ScrollText,
    title: "Clasificar",
    text: "Asignar cada factura a su marca, local y centro de costo.",
  },
  {
    icon: FileCheck2,
    title: "Validar pendientes",
    text: "Revisar y conciliar los movimientos que requieren atención.",
  },
  {
    icon: Sparkles,
    title: "Reportes automáticos",
    text: "Generar la vista gerencial en tiempo real, sin doble digitación.",
  },
];

/** Commercial card for the future accounting integration (CTO §6). */
export function AccountingIntegrationCard() {
  return (
    <section className="rounded-2xl border bg-gradient-to-br from-primary/5 to-transparent p-5">
      <div className="mb-1 flex items-center gap-2">
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          Próxima fase
        </span>
      </div>
      <h3 className="text-base font-semibold">Integración contable</h3>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
        Esta demo usa datos simulados. En la siguiente fase, estos movimientos
        podrán venir directamente desde el sistema contable actual, evitando la
        doble digitación y manteniendo una vista gerencial en tiempo real.
      </p>

      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative rounded-xl border bg-card p-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <step.icon className="size-4" />
            </span>
            <p className="mt-2 text-sm font-semibold">
              {i + 1}. {step.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{step.text}</p>
            {i < STEPS.length - 1 ? (
              <ArrowRight className="absolute top-1/2 -right-2.5 hidden size-4 -translate-y-1/2 text-muted-foreground lg:block" />
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
