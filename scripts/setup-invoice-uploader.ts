/**
 * Bootstrap local idempotente de un empleado cargador y su configuración mínima.
 * Variables opcionales: UPLOADER_EMAIL, UPLOADER_PASSWORD, UPLOADER_NAME.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) throw new Error("Faltan variables de Supabase en .env.local");

const email = process.env.UPLOADER_EMAIL ?? "facturas@dandelions.local";
const password = process.env.UPLOADER_PASSWORD ?? "Facturas1234!";
const fullName = process.env.UPLOADER_NAME ?? "Empleado de Facturas";
const admin = createClient<Database>(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findOrCreateCatalog() {
  const { data: owner, error: ownerError } = await admin
    .from("profiles")
    .select("id,organization_id")
    .eq("role", "ADMIN")
    .eq("status", "active")
    .limit(1)
    .single();
  if (ownerError || !owner) throw ownerError ?? new Error("Ejecuta setup:first-admin primero");
  const ownerProfile = owner;

  async function brand() {
    const existing = await admin.from("brands").select("id").eq("organization_id", ownerProfile.organization_id).eq("name", "Dandelions").maybeSingle();
    if (existing.data) return existing.data.id;
    const created = await admin.from("brands").insert({ organization_id: ownerProfile.organization_id, name: "Dandelions", segment: "other" }).select("id").single();
    if (!created.data) throw created.error;
    return created.data.id;
  }
  async function location() {
    const existing = await admin.from("locations").select("id").eq("organization_id", ownerProfile.organization_id).eq("name", "Centro Principal").maybeSingle();
    if (existing.data) return existing.data.id;
    const created = await admin.from("locations").insert({ organization_id: ownerProfile.organization_id, name: "Centro Principal", type: "physical", city: "Quito" }).select("id").single();
    if (!created.data) throw created.error;
    return created.data.id;
  }
  async function costCenter() {
    const existing = await admin.from("cost_centers").select("id").eq("organization_id", ownerProfile.organization_id).eq("name", "Operaciones").maybeSingle();
    if (existing.data) return existing.data.id;
    const created = await admin.from("cost_centers").insert({ organization_id: ownerProfile.organization_id, name: "Operaciones", type: "operations" }).select("id").single();
    if (!created.data) throw created.error;
    return created.data.id;
  }
  async function category() {
    const existing = await admin.from("categories").select("id").eq("organization_id", ownerProfile.organization_id).eq("name", "Facturas y proveedores").eq("type", "expense").maybeSingle();
    if (existing.data) return existing.data.id;
    const created = await admin.from("categories").insert({ organization_id: ownerProfile.organization_id, name: "Facturas y proveedores", type: "expense" }).select("id").single();
    if (!created.data) throw created.error;
    return created.data.id;
  }

  const [, locationId] = await Promise.all([brand(), location(), costCenter(), category()]);
  return { owner: ownerProfile, locationId };
}

async function main() {
  const { owner, locationId } = await findOrCreateCatalog();
  const listed = await admin.auth.admin.listUsers();
  let authUser = listed.data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
  const createdNow = !authUser;
  if (!authUser) {
    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
      app_metadata: { organization_id: owner.organization_id, role: "INVOICE_UPLOADER" },
    });
    if (created.error || !created.data.user) throw created.error ?? new Error("No se pudo crear el usuario");
    authUser = created.data.user;
  }

  const profileRow = {
    auth_user_id: authUser.id,
    organization_id: owner.organization_id,
    full_name: fullName,
    email,
    role: "INVOICE_UPLOADER" as const,
    status: "active" as const,
  };
  const profileResult = createdNow
    ? await admin.from("profiles").upsert({ ...profileRow, must_change_password: true }, { onConflict: "auth_user_id" }).select("id").single()
    : await admin.from("profiles").update(profileRow).eq("auth_user_id", authUser.id).select("id").single();
  if (profileResult.error || !profileResult.data) throw profileResult.error ?? new Error("No se pudo crear el perfil");

  const assignment = await admin.from("user_locations").upsert({
    organization_id: owner.organization_id,
    profile_id: profileResult.data.id,
    location_id: locationId,
  }, { onConflict: "profile_id,location_id" });
  if (assignment.error) throw assignment.error;

  await admin.from("audit_logs").insert({
    organization_id: owner.organization_id,
    actor_profile_id: owner.id,
    action: "user.bootstrap_uploader",
    entity_type: "profile",
    entity_id: profileResult.data.id,
    metadata: { location_id: locationId },
  });

  console.log("Empleado cargador listo.");
  console.log("Usuario:", email);
  console.log(createdNow ? `Contraseña inicial: ${password}` : "Usuario ya existente; la contraseña no fue modificada.");
  console.log("Centro asignado: Centro Principal");
  console.log("Se solicitará cambiar la contraseña al iniciar sesión.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
