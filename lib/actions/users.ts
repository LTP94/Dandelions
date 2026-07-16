"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { writeAudit } from "@/lib/actions/audit";

export type UserActionState = { ok: boolean; message: string; initialPassword?: string } | null;

const password = z.string().min(10, "Mínimo 10 caracteres").regex(/[a-z]/, "Incluye una minúscula").regex(/[A-Z]/, "Incluye una mayúscula").regex(/[0-9]/, "Incluye un número").regex(/[^A-Za-z0-9]/, "Incluye un símbolo");

export async function createUser(_state: UserActionState, formData: FormData): Promise<UserActionState> {
  const parsed = z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email(),
    password,
    role: z.enum(["ADMIN", "INVOICE_UPLOADER", "FINANCE_REVIEWER"]),
  }).safeParse({ fullName: formData.get("fullName"), email: formData.get("email"), password: formData.get("password"), role: formData.get("role") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  const locationIds = formData.getAll("locationIds").map(String);
  if (parsed.data.role === "INVOICE_UPLOADER" && locationIds.length === 0) return { ok: false, message: "Asigna al menos un centro al cargador." };

  const actor = await requireRole(["ADMIN"]);
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
    app_metadata: { organization_id: actor.organization_id, role: parsed.data.role },
  });
  if (error || !data.user) return { ok: false, message: error?.message ?? "No se pudo crear el usuario." };

  const { data: profile, error: profileError } = await admin.from("profiles").upsert({
    auth_user_id: data.user.id,
    organization_id: actor.organization_id,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    role: parsed.data.role,
    status: "active",
    must_change_password: true,
  }, { onConflict: "auth_user_id" }).select("id").single();
  if (profileError || !profile) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, message: profileError?.message ?? "No se pudo crear el perfil." };
  }

  if (locationIds.length) {
    const { error: assignmentError } = await admin.from("user_locations").insert(locationIds.map((locationId) => ({ organization_id: actor.organization_id, profile_id: profile.id, location_id: locationId })));
    if (assignmentError) {
      await admin.auth.admin.deleteUser(data.user.id);
      return { ok: false, message: assignmentError.message };
    }
  }

  const supabase = await createClient();
  await writeAudit(supabase, { organizationId: actor.organization_id, actorProfileId: actor.id, action: "user.create", entityType: "profile", entityId: profile.id, metadata: { role: parsed.data.role, locations: locationIds } });
  revalidatePath("/settings/users");
  return { ok: true, message: "Usuario creado. Copia la contraseña ahora; no se volverá a mostrar.", initialPassword: parsed.data.password };
}

export async function updateUser(formData: FormData): Promise<void> {
  const value = z.object({ id: z.string().uuid(), role: z.enum(["ADMIN", "INVOICE_UPLOADER", "FINANCE_REVIEWER"]), status: z.enum(["active", "inactive"]) }).parse({ id: formData.get("id"), role: formData.get("role"), status: formData.get("status") });
  const locationIds = formData.getAll("locationIds").map(String);
  if (value.role === "INVOICE_UPLOADER" && value.status === "active" && locationIds.length === 0) throw new Error("Un cargador activo requiere al menos un centro.");
  const actor = await requireRole(["ADMIN"]);
  const supabase = await createClient();
  const { data: target } = await supabase.from("profiles").select("role,status").eq("id", value.id).single();
  if (!target) throw new Error("Usuario no encontrado.");
  if (target.role === "ADMIN" && target.status === "active" && (value.role !== "ADMIN" || value.status !== "active")) {
    const { count } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "ADMIN").eq("status", "active");
    if ((count ?? 0) <= 1) throw new Error("No puedes desactivar o degradar al último administrador activo.");
  }
  const { error } = await supabase.from("profiles").update({ role: value.role, status: value.status }).eq("id", value.id).eq("organization_id", actor.organization_id);
  if (error) throw new Error(error.message);
  const { error: deleteError } = await supabase.from("user_locations").delete().eq("profile_id", value.id);
  if (deleteError) throw new Error(deleteError.message);
  if (locationIds.length) {
    const { error: insertError } = await supabase.from("user_locations").insert(locationIds.map((locationId) => ({ organization_id: actor.organization_id, profile_id: value.id, location_id: locationId })));
    if (insertError) throw new Error(insertError.message);
  }
  await writeAudit(supabase, { organizationId: actor.organization_id, actorProfileId: actor.id, action: "user.update", entityType: "profile", entityId: value.id, metadata: { role: value.role, status: value.status, locations: locationIds } });
  revalidatePath("/", "layout");
}
