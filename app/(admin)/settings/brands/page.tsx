import { PageShell } from "@/components/layout/page-shell";
import { CatalogManager } from "@/components/settings/catalog-manager";
import { getCatalog } from "@/lib/data/config";
export default async function Page() { const rows = await getCatalog("brands"); return <PageShell title="Marcas" description="Líneas de negocio activas e históricas."><CatalogManager title="Marcas" description="Crea una marca para clasificar movimientos y facturas." catalog="brands" rows={rows} /></PageShell>; }
