"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { writeAudit } from "@/lib/actions/audit";

async function clearDemoRows(organizationId: string) {
  const admin = createAdminClient();
  const { data: demoInvoices } = await admin.from("invoice_uploads").select("file_path").eq("organization_id", organizationId).eq("is_demo", true);
  if (demoInvoices?.length) await admin.storage.from("invoices").remove(demoInvoices.map((item) => item.file_path));
  await admin.from("invoice_uploads").delete().eq("organization_id", organizationId).eq("is_demo", true);
  await admin.from("financial_transactions").delete().eq("organization_id", organizationId).eq("is_demo", true);
  for (const table of ["categories", "payment_methods", "cost_centers", "locations", "brands"] as const) {
    await admin.from(table).delete().eq("organization_id", organizationId).eq("is_demo", true);
  }
}

async function seedDemoRows(organizationId: string, profileId: string) {
  const admin = createAdminClient();
  const unique = Date.now().toString(36);
  const [{ data: brand }, { data: location }, { data: costCenter }, { data: incomeCategory }, { data: expenseCategory }, { data: payment }] = await Promise.all([
    admin.from("brands").insert({ organization_id: organizationId, name: `Marca Demo ${unique}`, segment: "other", is_demo: true }).select("id").single(),
    admin.from("locations").insert({ organization_id: organizationId, name: `Centro Demo ${unique}`, type: "physical", city: "Quito", is_demo: true }).select("id").single(),
    admin.from("cost_centers").insert({ organization_id: organizationId, name: `Operaciones Demo ${unique}`, type: "operations", is_demo: true }).select("id").single(),
    admin.from("categories").insert({ organization_id: organizationId, name: `Servicios Demo ${unique}`, type: "income", is_demo: true }).select("id").single(),
    admin.from("categories").insert({ organization_id: organizationId, name: `Proveedores Demo ${unique}`, type: "expense", is_demo: true }).select("id").single(),
    admin.from("payment_methods").insert({ organization_id: organizationId, name: `Transferencia Demo ${unique}`, is_demo: true }).select("id").single(),
  ]);
  if (!brand || !location || !costCenter || !incomeCategory || !expenseCategory || !payment) throw new Error("No se pudieron crear los catálogos demo.");
  const now = new Date();
  const rows = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - Math.floor(index / 4), Math.max(1, 24 - index));
    const income = index % 3 !== 0;
    return { organization_id: organizationId, date: date.toISOString().slice(0, 10), type: income ? "income" as const : "expense" as const, brand_id: brand.id, location_id: location.id, cost_center_id: income ? null : costCenter.id, category_id: income ? incomeCategory.id : expenseCategory.id, description: income ? `Ingreso demo ${index + 1}` : `Egreso demo ${index + 1}`, amount: income ? 350 + index * 25 : 120 + index * 12, payment_method_id: income ? payment.id : null, status: index % 5 === 0 ? "pending" as const : "paid" as const, source: "manual" as const, created_by: profileId, is_demo: true };
  });
  const { error } = await admin.from("financial_transactions").insert(rows);
  if (error) throw new Error(error.message);
}

export async function seedDemoData(): Promise<void> {
  const profile = await requireRole(["ADMIN"]);
  await seedDemoRows(profile.organization_id, profile.id);
  const supabase = await createClient();
  await writeAudit(supabase, { organizationId: profile.organization_id, actorProfileId: profile.id, action: "demo.seed", entityType: "demo_data" });
  revalidatePath("/", "layout");
}

export async function clearDemoData(formData: FormData): Promise<void> {
  if (formData.get("confirmation") !== "BORRAR") throw new Error("Escribe BORRAR para confirmar.");
  const profile = await requireRole(["ADMIN"]);
  await clearDemoRows(profile.organization_id);
  const supabase = await createClient();
  await writeAudit(supabase, { organizationId: profile.organization_id, actorProfileId: profile.id, action: "demo.clear", entityType: "demo_data" });
  revalidatePath("/", "layout");
}

export async function resetDemoData(formData: FormData): Promise<void> {
  if (formData.get("confirmation") !== "BORRAR") throw new Error("Escribe BORRAR para confirmar.");
  const profile = await requireRole(["ADMIN"]);
  await clearDemoRows(profile.organization_id);
  await seedDemoRows(profile.organization_id, profile.id);
  const supabase = await createClient();
  await writeAudit(supabase, { organizationId: profile.organization_id, actorProfileId: profile.id, action: "demo.reset", entityType: "demo_data" });
  revalidatePath("/", "layout");
}
