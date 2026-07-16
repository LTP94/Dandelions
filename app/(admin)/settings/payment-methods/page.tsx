import { PageShell } from "@/components/layout/page-shell";
import { CatalogManager } from "@/components/settings/catalog-manager";
import { getCatalog } from "@/lib/data/config";
export default async function Page() { const rows = await getCatalog("payment_methods"); return <PageShell title="Métodos de pago" description="Catálogo completo de formas de cobro."><CatalogManager title="Métodos de pago" description="Los métodos inactivos permanecen visibles en históricos." catalog="payment_methods" rows={rows} /></PageShell>; }
