import "server-only";
import { createClient } from "@/lib/supabase/server";

export type InvoiceView = {
  id: string; createdAt: string; invoiceDate: string | null; amount: number | null; provider: string | null; documentNumber: string | null; status: "draft" | "submitted" | "approved" | "rejected"; reviewNotes: string | null; fileName: string; signedUrl: string | null; uploader: string; brand: string; location: string; category: string; transactionId: string | null;
};

export async function getInvoices(): Promise<InvoiceView[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("invoice_uploads").select("*, profiles!invoice_uploads_uploaded_by_fkey(full_name,email), brands(name), locations(name), categories(name)").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return Promise.all((data ?? []).map(async (row) => {
    const { data: signed } = await supabase.storage.from("invoices").createSignedUrl(row.file_path, 300);
    const joined = row as typeof row & { profiles: { full_name: string; email: string } | null; brands: { name: string } | null; locations: { name: string } | null; categories: { name: string } | null };
    return { id: row.id, createdAt: row.created_at, invoiceDate: row.invoice_date, amount: row.amount === null ? null : Number(row.amount), provider: row.provider, documentNumber: row.document_number, status: row.status, reviewNotes: row.review_notes, fileName: row.file_name, signedUrl: signed?.signedUrl ?? null, uploader: joined.profiles?.full_name || joined.profiles?.email || "—", brand: joined.brands?.name ?? "—", location: joined.locations?.name ?? "—", category: joined.categories?.name ?? "—", transactionId: row.transaction_id };
  }));
}
