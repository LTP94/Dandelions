/** Seed demo data for the first organization. Prefer the in-app admin screen. */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Faltan variables de Supabase en .env.local");
const admin = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function main() {
  const { data: profile, error: profileError } = await admin.from("profiles").select("id,organization_id").eq("role", "ADMIN").eq("status", "active").limit(1).single();
  if (profileError || !profile) throw profileError ?? new Error("Ejecuta setup:first-admin primero.");
  const suffix = Date.now().toString(36);
  const [{ data: brand }, { data: location }, { data: center }, { data: income }, { data: expense }, { data: method }] = await Promise.all([
    admin.from("brands").insert({ organization_id: profile.organization_id, name: `Marca Demo ${suffix}`, segment: "other", is_demo: true }).select("id").single(),
    admin.from("locations").insert({ organization_id: profile.organization_id, name: `Centro Demo ${suffix}`, type: "physical", is_demo: true }).select("id").single(),
    admin.from("cost_centers").insert({ organization_id: profile.organization_id, name: `Operaciones Demo ${suffix}`, type: "operations", is_demo: true }).select("id").single(),
    admin.from("categories").insert({ organization_id: profile.organization_id, name: `Ingresos Demo ${suffix}`, type: "income", is_demo: true }).select("id").single(),
    admin.from("categories").insert({ organization_id: profile.organization_id, name: `Gastos Demo ${suffix}`, type: "expense", is_demo: true }).select("id").single(),
    admin.from("payment_methods").insert({ organization_id: profile.organization_id, name: `Transferencia Demo ${suffix}`, is_demo: true }).select("id").single(),
  ]);
  if (!brand || !location || !center || !income || !expense || !method) throw new Error("Falló la creación de catálogos demo.");
  const rows = Array.from({ length: 12 }, (_, index) => {
    const isIncome = index % 3 !== 0;
    const date = new Date(); date.setMonth(date.getMonth() - Math.floor(index / 4)); date.setDate(Math.max(1, 24 - index));
    return { organization_id: profile.organization_id, date: date.toISOString().slice(0, 10), type: isIncome ? "income" as const : "expense" as const, brand_id: brand.id, location_id: location.id, cost_center_id: isIncome ? null : center.id, category_id: isIncome ? income.id : expense.id, description: `${isIncome ? "Ingreso" : "Egreso"} demo ${index + 1}`, amount: isIncome ? 500 + index * 20 : 180 + index * 10, payment_method_id: isIncome ? method.id : null, created_by: profile.id, source: "manual" as const, status: "paid" as const, is_demo: true };
  });
  const { error } = await admin.from("financial_transactions").insert(rows);
  if (error) throw error;
  console.log("Datos demo creados. Usa /settings/demo-data para limpiarlos.");
}
main().catch((error) => { console.error(error); process.exit(1); });
