"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { getSessionProfile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export type PasswordState = { ok: boolean; message: string } | null;

export async function changePassword(_state: PasswordState, formData: FormData): Promise<PasswordState> {
  const parsed = z.object({
    password: z.string().min(10).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/),
    confirm: z.string(),
  }).safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { ok: false, message: "Usa al menos 10 caracteres con mayúscula, minúscula, número y símbolo." };
  if (parsed.data.password !== parsed.data.confirm) return { ok: false, message: "Las contraseñas no coinciden." };
  const { user, profile } = await getSessionProfile();
  if (!user || !profile) return { ok: false, message: "La sesión no es válida." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: error.message };
  const { error: profileError } = await createAdminClient().from("profiles").update({ must_change_password: false }).eq("id", profile.id);
  if (profileError) return { ok: false, message: profileError.message };
  redirect("/");
}
