import { PageShell } from "@/components/layout/page-shell";
import { CatalogManager } from "@/components/settings/catalog-manager";
import { getCatalog } from "@/lib/data/config";
export default async function Page() { const rows = await getCatalog("categories"); return <PageShell title="Categorías" description="Categorías separadas por ingreso o egreso."><CatalogManager title="Categorías" description="Una categoría solo puede usarse con el tipo definido." catalog="categories" rows={rows} /></PageShell>; }
