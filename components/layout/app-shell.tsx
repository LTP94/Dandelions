import { Suspense } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import type { NavGroup } from "@/lib/navigation";

export function AppShell({
  groups,
  orgName,
  user,
  children,
}: {
  groups: NavGroup[];
  orgName: string;
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar groups={groups} orgName={orgName} user={user} />
      <SidebarInset>
        <AppHeader />
        <main className="flex-1">
          <Suspense fallback={null}>{children}</Suspense>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
