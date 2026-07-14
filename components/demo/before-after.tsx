import { ArrowRight, Check, X } from "lucide-react";

const BEFORE = [
  "Facturas registradas sin segmentación clara.",
  "Difícil ver la rentabilidad por marca.",
  "Reportes manuales o incompletos.",
  "Poco control por local o centro de costo.",
];

const AFTER = [
  "Ingresos y egresos por marca y local.",
  "Rentabilidad y margen por centro de costo.",
  "Filtros por fecha, categoría y estado.",
  "Reportes ejecutivos listos para dirección.",
];

/** Commercial narrative (CTO §3): from invoices to managerial decisions. */
export function BeforeAfter() {
  return (
    <section className="rounded-2xl border p-5">
      <h3 className="text-sm font-semibold">
        De facturas registradas a decisiones gerenciales
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        La misma información contable, convertida en una vista para tomar decisiones.
      </p>
      <div className="mt-4 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-xl border bg-muted/30 p-4">
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Antes
          </p>
          <ul className="space-y-2">
            {BEFORE.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <X className="mt-0.5 size-4 shrink-0 text-expense" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="hidden items-center justify-center md:flex">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ArrowRight className="size-5" />
          </span>
        </div>
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="mb-2 text-xs font-semibold tracking-wide text-primary uppercase">
            Ahora
          </p>
          <ul className="space-y-2">
            {AFTER.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-income" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
