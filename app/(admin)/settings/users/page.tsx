import { PageShell } from "@/components/layout/page-shell";
import { UsersManager } from "@/components/settings/users-manager";
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient();
  const [profiles, locations] = await Promise.all([
    supabase.from("profiles").select("id,full_name,email,role,status,user_locations(location_id)").order("full_name"),
    supabase.from("locations").select("id,name").eq("status", "active").order("name"),
  ]);
  if (profiles.error) throw new Error(profiles.error.message);
  return <PageShell title="Usuarios" description="Crea usuarios, controla roles y limita cargadores por centro."><UsersManager users={profiles.data ?? []} locations={locations.data ?? []} /></PageShell>;
}
