import { PageShell } from "@/components/layout/page-shell";
import { CatalogManager } from "@/components/settings/catalog-manager";
import { getCatalog } from "@/lib/data/config";
export default async function Page() { const rows = await getCatalog("cost_centers"); return <PageShell title="Centros de costo" description="Clasificación operativa obligatoria para egresos."><CatalogManager title="Centros de costo" description="Configura las áreas responsables del gasto." catalog="cost_centers" rows={rows} /></PageShell>; }
