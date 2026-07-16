/** Destructive only to its own UUID-namespaced fixture; requires local Supabase. */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) throw new Error("Faltan variables de Supabase");
const service = createClient<Database>(url, serviceKey, { auth: { persistSession: false } });
const suffix = crypto.randomUUID();
const password = "RlsTest1234!";
const authIds: string[] = [];
const storagePaths: string[] = [];
let orgA: string | undefined;
let orgB: string | undefined;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`RLS FAIL: ${message}`);
}

async function makeUser(email: string, organizationId: string, role: "ADMIN" | "INVOICE_UPLOADER") {
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: email }, app_metadata: { organization_id: organizationId, role } });
  if (error || !data.user) throw error ?? new Error("No se creó usuario");
  authIds.push(data.user.id);
  const { data: profile, error: profileError } = await service.from("profiles").select("id").eq("auth_user_id", data.user.id).single();
  if (profileError || !profile) throw profileError ?? new Error("No se creó perfil");
  return { email, authId: data.user.id, profileId: profile.id };
}

async function login(email: string) {
  const client = createClient<Database>(url!, anonKey!, { auth: { persistSession: false } });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return client;
}

async function main() {
  const { data: orgs, error: orgError } = await service.from("organizations").insert([{ name: `RLS A ${suffix}` }, { name: `RLS B ${suffix}` }]).select("id");
  if (orgError || !orgs || orgs.length !== 2) throw orgError ?? new Error("No se crearon organizaciones");
  [orgA, orgB] = orgs.map((item) => item.id);
  const uploader1 = await makeUser(`rls-u1-${suffix}@test.local`, orgA, "INVOICE_UPLOADER");
  const uploader2 = await makeUser(`rls-u2-${suffix}@test.local`, orgA, "INVOICE_UPLOADER");
  const adminA = await makeUser(`rls-admin-${suffix}@test.local`, orgA, "ADMIN");

  const [{ data: brands }, { data: locations }, { data: centers }, { data: categories }] = await Promise.all([
    service.from("brands").insert([{ organization_id: orgA, name: `A ${suffix}` }, { organization_id: orgB, name: `B ${suffix}` }]).select("id,organization_id"),
    service.from("locations").insert([{ organization_id: orgA, name: `A1 ${suffix}` }, { organization_id: orgA, name: `A2 ${suffix}` }, { organization_id: orgB, name: `B1 ${suffix}` }]).select("id,organization_id"),
    service.from("cost_centers").insert([{ organization_id: orgA, name: `CA ${suffix}` }, { organization_id: orgB, name: `CB ${suffix}` }]).select("id,organization_id"),
    service.from("categories").insert([{ organization_id: orgA, name: `Expense A ${suffix}`, type: "expense" }, { organization_id: orgB, name: `Expense B ${suffix}`, type: "expense" }]).select("id,organization_id"),
  ]);
  assert(brands && locations && centers && categories, "fixtures de catálogo");
  const brandA = brands.find((item) => item.organization_id === orgA)!;
  const brandB = brands.find((item) => item.organization_id === orgB)!;
  const [locA1, locA2] = locations.filter((item) => item.organization_id === orgA);
  const centerA = centers.find((item) => item.organization_id === orgA)!;
  const categoryA = categories.find((item) => item.organization_id === orgA)!;
  await service.from("user_locations").insert([
    { organization_id: orgA, profile_id: uploader1.profileId, location_id: locA1.id },
    { organization_id: orgA, profile_id: uploader2.profileId, location_id: locA2.id },
  ]);

  const u1 = await login(uploader1.email);
  const { data: visibleLocations } = await u1.from("locations").select("id");
  assert(visibleLocations?.length === 1 && visibleLocations[0].id === locA1.id, "el cargador solo ve su centro");
  const { data: globalTransactions } = await u1.from("financial_transactions").select("id");
  assert(globalTransactions?.length === 0, "el cargador no lee movimientos globales");
  const { error: directInsertError } = await u1.from("financial_transactions").insert({ organization_id: orgA, date: "2026-01-01", type: "expense", brand_id: brandA.id, location_id: locA1.id, cost_center_id: centerA.id, category_id: categoryA.id, description: "Forbidden", amount: 1, created_by: uploader1.profileId });
  assert(directInsertError, "el cargador no inserta movimientos directamente");

  const pdf = new TextEncoder().encode("%PDF-1.4\n%%EOF");
  const path1 = `${orgA}/${locA1.id}/${uploader1.profileId}/${suffix}/one.pdf`;
  storagePaths.push(path1);
  assert(!(await u1.storage.from("invoices").upload(path1, pdf, { contentType: "application/pdf" })).error, "upload en centro asignado");
  const badPath = `${orgA}/${locA2.id}/${uploader1.profileId}/${suffix}/bad.pdf`;
  assert((await u1.storage.from("invoices").upload(badPath, pdf, { contentType: "application/pdf" })).error, "Storage bloquea centro no asignado");
  const rpcArgs = { p_type: "expense" as const, p_brand_id: brandA.id, p_location_id: locA1.id, p_cost_center_id: centerA.id, p_category_id: categoryA.id, p_payment_method_id: null as unknown as string, p_amount: 25, p_date: "2026-01-01", p_description: "RLS invoice", p_provider: "Proveedor", p_reference: "RLS-1", p_document_number: "RLS-1", p_document_type: "invoice" as const, p_status: "pending" as const, p_notes: "", p_file_path: path1, p_file_name: "one.pdf", p_file_mime_type: "application/pdf", p_file_size: pdf.length, p_invoice_date: "2026-01-01" };
  const ownInvoice = await u1.rpc("create_invoice_transaction_atomic", rpcArgs);
  assert(!ownInvoice.error, `RPC crea factura propia: ${ownInvoice.error?.message ?? "error"}`);
  assert((await u1.rpc("create_invoice_transaction_atomic", { ...rpcArgs, p_file_path: `${orgA}/${locA1.id}/${uploader1.profileId}/${suffix}/missing.pdf` })).error, "RPC rechaza factura sin archivo");
  assert((await u1.rpc("create_invoice_transaction_atomic", { ...rpcArgs, p_location_id: locA2.id, p_file_path: `${orgA}/${locA2.id}/${uploader1.profileId}/${suffix}/x.pdf` })).error, "RPC rechaza centro no asignado");

  const u2 = await login(uploader2.email);
  const path2 = `${orgA}/${locA2.id}/${uploader2.profileId}/${suffix}/two.pdf`;
  storagePaths.push(path2);
  assert(!(await u2.storage.from("invoices").upload(path2, pdf, { contentType: "application/pdf" })).error, "segundo uploader carga archivo");
  assert(!(await u2.rpc("create_invoice_transaction_atomic", { ...rpcArgs, p_location_id: locA2.id, p_file_path: path2, p_reference: "RLS-2", p_document_number: "RLS-2" })).error, "segundo uploader crea factura");
  const { data: u1Invoices } = await u1.from("invoice_uploads").select("uploaded_by");
  assert(u1Invoices?.length === 1 && u1Invoices[0].uploaded_by === uploader1.profileId, "un cargador no ve facturas ajenas");

  const admin = await login(adminA.email);
  const { data: reviewTarget } = await admin.from("invoice_uploads").select("id,transaction_id").eq("uploaded_by", uploader1.profileId).single();
  assert(reviewTarget?.transaction_id, "admin ve factura de la organización");
  assert(!(await admin.rpc("review_invoice", { p_invoice_id: reviewTarget.id, p_status: "rejected", p_notes: "Prueba RLS" })).error, "admin revisa factura");
  const { data: rejectedInvoice } = await admin.from("invoice_uploads").select("status").eq("id", reviewTarget.id).single();
  const { data: cancelledTransaction } = await admin.from("financial_transactions").select("status").eq("id", reviewTarget.transaction_id).single();
  assert(rejectedInvoice?.status === "rejected" && cancelledTransaction?.status === "cancelled", "rechazo y cancelación son atómicos");
  const { count: auditCount } = await admin.from("audit_logs").select("*", { count: "exact", head: true }).eq("entity_id", reviewTarget.id).eq("action", "invoice.reject");
  assert(auditCount === 1, "la revisión genera auditoría");
  const { error: crossTenantError } = await admin.from("financial_transactions").insert({ organization_id: orgA, date: "2026-01-01", type: "expense", brand_id: brandB.id, location_id: locA1.id, cost_center_id: centerA.id, category_id: categoryA.id, description: "Cross tenant", amount: 1, created_by: adminA.profileId });
  assert(crossTenantError, "trigger bloquea FK de otra organización");
  console.log("RLS OK: aislamiento, Storage, RPC atómica, aprobación y auditoría verificados.");
}

main().finally(async () => {
  if (storagePaths.length) await service.storage.from("invoices").remove(storagePaths);
  for (const id of authIds) await service.auth.admin.deleteUser(id);
  if (orgA) await service.from("organizations").delete().eq("id", orgA);
  if (orgB) await service.from("organizations").delete().eq("id", orgB);
}).catch((error) => { console.error(error); process.exitCode = 1; });
