import { PageShell } from "@/components/layout/page-shell";
import { InvoiceUploadForm } from "@/components/invoices/invoice-upload-form";
import { getConfig } from "@/lib/data/config";
export default async function Page() { const config = await getConfig(); return <PageShell title="Cargar factura" description="Registra el archivo y su movimiento financiero asociado."><InvoiceUploadForm config={config} /></PageShell>; }
