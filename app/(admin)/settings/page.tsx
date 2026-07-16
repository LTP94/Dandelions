import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const modules = [
  ["Organización", "/settings/organization", "Moneda, zona horaria y datos legales"],
  ["Marcas", "/settings/brands", "Líneas de negocio"],
  ["Centros", "/settings/locations", "Sedes y canales"],
  ["Centros de costo", "/settings/cost-centers", "Estructura de egresos"],
  ["Categorías", "/settings/categories", "Clasificación de ingresos y gastos"],
  ["Métodos de pago", "/settings/payment-methods", "Catálogo de cobros"],
  ["Usuarios", "/settings/users", "Roles y asignación a centros"],
  ["Checklist de setup", "/settings/setup", "Estado del onboarding"],
  ["Datos demo", "/settings/demo-data", "Cargar o limpiar demostración"],
  ["Auditoría", "/settings/audit", "Actividad administrativa"],
] as const;

export default function SettingsPage() {
  return <PageShell title="Configuración" description="Administra la organización, catálogos, usuarios y operación del MVP."><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{modules.map(([title, href, description]) => <Link href={href} key={href}><Card className="h-full transition-colors hover:border-primary/40"><CardHeader><CardTitle className="text-base">{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader></Card></Link>)}</div></PageShell>;
}
