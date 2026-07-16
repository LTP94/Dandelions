import { PageShell } from "@/components/layout/page-shell";
import { InvoicesList } from "@/components/invoices/invoices-list";
import { getInvoices } from "@/lib/data/invoices";
export default async function Page() { const invoices = await getInvoices(); return <PageShell title="Mis facturas" description="Historial, archivo y estado de revisión de tus cargas."><InvoicesList invoices={invoices} /></PageShell>; }
