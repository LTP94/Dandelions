/**
 * Bootstrap idempotente del primer administrador.
 *   npm run setup:first-admin
 *
 * Variables (opcionales; con defaults para desarrollo local):
 *   ORG_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME
 *
 * - Crea la organización, el usuario ADMIN (activo) y su perfil.
 * - Siembra métodos de pago base.
 * - Si ya existe un ADMIN, no duplica (sale de forma segura).
 * - NO crea datos demo.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY (revisa .env.local).",
  );
  process.exit(1);
}

const ORG_NAME = process.env.ORG_NAME ?? "Centro Psicológico Dandelions";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@dandelions.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin1234!";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Administrador";

const BASE_PAYMENT_METHODS = ["Efectivo", "Transferencia", "Tarjeta", "Otro"];

const admin = createClient<Database>(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  // Idempotencia: ¿ya existe un ADMIN?
  const { data: existingAdmin } = await admin
    .from("profiles")
    .select("id, email, organization_id")
    .eq("role", "ADMIN")
    .limit(1)
    .maybeSingle();

  if (existingAdmin) {
    console.log(
      `Ya existe un administrador (${existingAdmin.email}). No se crea nada. ✔`,
    );
    return;
  }

  // Organización (buscar por nombre o crear)
  let orgId: string;
  const { data: existingOrg } = await admin
    .from("organizations")
    .select("id")
    .eq("name", ORG_NAME)
    .maybeSingle();

  if (existingOrg) {
    orgId = existingOrg.id;
  } else {
    const { data: org, error } = await admin
      .from("organizations")
      .insert({ name: ORG_NAME, currency: "USD", timezone: "America/Guayaquil" })
      .select("id")
      .single();
    if (error || !org) throw error ?? new Error("No se pudo crear la organización");
    orgId = org.id;
  }

  // Usuario auth (crear o reutilizar si el email ya existe)
  let authUserId: string;
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
  });

  if (created?.user) {
    authUserId = created.user.id;
  } else {
    // Puede fallar si el email ya existe → buscarlo
    const { data: list } = await admin.auth.admin.listUsers();
    const found = list?.users.find((u) => u.email === ADMIN_EMAIL);
    if (!found) throw createErr ?? new Error("No se pudo crear ni encontrar el usuario admin");
    authUserId = found.id;
  }

  // Perfil ADMIN (el owner conoce su contraseña → no forzar cambio)
  const { error: profileErr } = await admin.from("profiles").insert({
    auth_user_id: authUserId,
    organization_id: orgId,
    full_name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    role: "ADMIN",
    status: "active",
    must_change_password: false,
  });
  if (profileErr && profileErr.code !== "23505") throw profileErr;

  // Métodos de pago base
  for (const name of BASE_PAYMENT_METHODS) {
    await admin
      .from("payment_methods")
      .insert({ organization_id: orgId, name })
      .then(() => {}, () => {}); // ignora duplicados
  }

  console.log("\n✅ Bootstrap completado.");
  console.log("   Organización:", ORG_NAME);
  console.log("   Admin:", ADMIN_EMAIL);
  console.log("   Contraseña:", ADMIN_PASSWORD, "(cámbiala tras el primer acceso)");
  console.log("   Métodos de pago base creados.\n");
}

main().catch((err) => {
  console.error("Error en el bootstrap:", err.message ?? err);
  process.exit(1);
});
