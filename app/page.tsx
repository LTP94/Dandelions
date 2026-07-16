import { redirect } from "next/navigation";
import { getSessionProfile, homeForRole } from "@/lib/auth/session";

export default async function Home() {
  const { user, profile } = await getSessionProfile();
  if (!user) redirect("/login");
  if (!profile) redirect("/acceso-no-configurado");
  if (profile.status !== "active") redirect("/usuario-inactivo");
  if (profile.must_change_password) redirect("/cambiar-contrasena");
  redirect(homeForRole(profile.role));
}
