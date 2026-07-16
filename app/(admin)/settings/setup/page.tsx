import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient();
  const resources = [
    ["Marcas", "brands", "/settings/brands"], ["Centros", "locations", "/settings/locations"], ["Centros de costo", "cost_centers", "/settings/cost-centers"], ["Categorías", "categories", "/settings/categories"], ["Métodos de pago", "payment_methods", "/settings/payment-methods"], ["Usuarios", "profiles", "/settings/users"], ["Asignaciones a centros", "user_locations", "/settings/users"],
  ] as const;
  const checks = await Promise.all(resources.map(async ([label, table, href]) => { const { count } = await supabase.from(table).select("*", { count: "exact", head: true }); return { label, href, done: (count ?? 0) > 0, count: count ?? 0 }; }));
  const complete = checks.filter((item) => item.done).length;
  return <PageShell title="Checklist de configuración" description="Completa la estructura mínima antes de invitar cargadores."><Card><CardHeader><CardTitle>{complete} de {checks.length} pasos listos</CardTitle><CardDescription>Los catálogos vacíos generan estados guiados y evitan cargas incompletas.</CardDescription></CardHeader><CardContent><ul className="divide-y">{checks.map((item) => <li key={item.label} className="flex items-center justify-between py-3"><span className="flex items-center gap-2">{item.done ? <CheckCircle2 className="size-5 text-income" /> : <Circle className="size-5 text-muted-foreground" />}{item.label}</span><Link className="text-sm text-primary hover:underline" href={item.href}>{item.done ? `${item.count} configurados` : "Configurar"}</Link></li>)}</ul></CardContent></Card></PageShell>;
}
