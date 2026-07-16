import { PageShell } from "@/components/layout/page-shell";
import { CatalogManager } from "@/components/settings/catalog-manager";
import { getCatalog } from "@/lib/data/config";
export default async function Page() { const rows = await getCatalog("locations"); return <PageShell title="Centros y locales" description="Sedes, canales y centros asignables a cargadores."><CatalogManager title="Centros" description="Los usuarios cargadores solo verán los centros que se les asignen." catalog="locations" rows={rows} /></PageShell>; }
