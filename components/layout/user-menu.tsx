import { LogOut } from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrador",
  INVOICE_UPLOADER: "Cargador de facturas",
  FINANCE_REVIEWER: "Revisor financiero",
};

export function UserMenu({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) {
  const initials = (name || email).slice(0, 2).toUpperCase();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary/20 text-xs font-semibold text-sidebar-primary">
            {initials}
          </span>
          <div className="grid min-w-0 flex-1 leading-tight">
            <span className="truncate text-sm font-medium text-sidebar-foreground">
              {name || email}
            </span>
            <span className="truncate text-xs text-sidebar-foreground/60">
              {ROLE_LABEL[role] ?? role}
            </span>
          </div>
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <form action={signOut}>
          <SidebarMenuButton type="submit" className="w-full">
            <LogOut />
            <span>Cerrar sesión</span>
          </SidebarMenuButton>
        </form>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
