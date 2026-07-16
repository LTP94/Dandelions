"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  FileBarChart,
  Files,
  FileText,
  LayoutDashboard,
  MapPin,
  ReceiptText,
  Settings,
  Sparkles,
  Tags,
  Upload,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import type { NavGroup, NavIconName } from "@/lib/navigation";

const navIcons: Record<NavIconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  income: ArrowUpCircle,
  expense: ArrowDownCircle,
  transactions: ReceiptText,
  invoices: FileText,
  brands: Tags,
  locations: MapPin,
  reports: FileBarChart,
  settings: Settings,
  upload: Upload,
  files: Files,
};

export function AppSidebar({
  groups,
  orgName,
  user,
}: {
  groups: NavGroup[];
  orgName: string;
  user: { name: string; email: string; role: string };
}) {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border/60">
        <div className="flex items-center gap-2.5 px-1.5 py-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary/15 text-sidebar-primary">
            <Sparkles className="size-5" />
          </div>
          <div className="grid gap-0.5 leading-tight">
            <span className="truncate text-sm font-semibold text-sidebar-foreground">
              {orgName}
            </span>
            <span className="text-xs text-sidebar-foreground/60">
              Panel gerencial
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = navIcons[item.icon];
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.description}
                      >
                        <Link href={item.href}>
                          <Icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60">
        <UserMenu name={user.name} email={user.email} role={user.role} />
      </SidebarFooter>
    </Sidebar>
  );
}
