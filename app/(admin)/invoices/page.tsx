import { PageShell } from "@/components/layout/page-shell";
import { InvoicesList } from "@/components/invoices/invoices-list";
import { getInvoices } from "@/lib/data/invoices";
export default async function Page() { const invoices = await getInvoices(); const pending = invoices.filter((item) => item.status === "submitted").length; return <PageShell title="Facturas" description={`${invoices.length} facturas · ${pending} pendientes de revisión`}><InvoicesList invoices={invoices} review /></PageShell>; }
