"use client";

import { useState } from "react";
import { ChevronDown, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  "Revisar el estado financiero general del periodo.",
  "Filtrar por marca para comparar su desempeño.",
  "Comparar la rentabilidad entre marcas y sedes.",
  "Revisar en qué categorías se concentra el gasto.",
  "Registrar un ingreso de ejemplo.",
  "Registrar un egreso de ejemplo.",
  "Mostrar cómo quedaría con la integración contable.",
];

/** Discreet commercial card to guide whoever presents the demo (CTO §2). */
export function DemoGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-dashed bg-muted/30">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <PlayCircle className="size-4" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">
            Guía sugerida para presentar esta demo
          </p>
          <p className="text-xs text-muted-foreground">
            Un recorrido de 7 pasos para mostrar el valor gerencial.
          </p>
        </div>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <ol className="grid gap-2 px-4 pb-4 pl-5 sm:grid-cols-2">
          {STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary tabular-nums">
                {i + 1}
              </span>
              <span className="text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
