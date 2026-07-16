import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Role = Database["public"]["Enums"]["user_role"];

/** Current auth user + profile (deduped per request). */
export const getSessionProfile = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null as Profile | null };

  // The verified auth id is safe to resolve with the server-only client. This
  // also lets us distinguish an inactive profile (whose RLS claims are empty)
  // from a user that has not been configured yet.
  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  return { user, profile: (profile as Profile | null) ?? null };
});

export function homeForRole(role: Role): string {
  return role === "INVOICE_UPLOADER" ? "/cargar-factura" : "/dashboard";
}

/** Requires an active profile; redirects to the right screen otherwise. */
export async function requireProfile(): Promise<Profile> {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (!profile) redirect("/acceso-no-configurado");
  if (profile.status !== "active") redirect("/usuario-inactivo");
  if (profile.must_change_password) redirect("/cambiar-contrasena");
  return profile;
}

/** Requires one of the given roles; redirects to the user's home otherwise. */
export async function requireRole(roles: Role[]): Promise<Profile> {
  const profile = await requireProfile();
  if (!roles.includes(profile.role)) redirect(homeForRole(profile.role));
  return profile;
}
