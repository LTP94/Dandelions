import { AppShell } from "@/components/layout/app-shell";
import { portalNavGroups } from "@/lib/navigation";
import { requireRole } from "@/lib/auth/session";
import { getOrganization } from "@/lib/data/organization";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole(["ADMIN", "INVOICE_UPLOADER"]);
  const org = await getOrganization();

  return (
    <AppShell
      groups={portalNavGroups}
      orgName={org?.name ?? "Dandelions"}
      user={{
        name: profile.full_name,
        email: profile.email,
        role: profile.role,
      }}
    >
      {children}
    </AppShell>
  );
}
