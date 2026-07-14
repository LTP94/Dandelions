import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ArrowUpCircle,
  ArrowDownCircle,
  Tags,
  MapPin,
  ReceiptText,
  FileBarChart,
  Settings,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const navGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "Estado financiero del periodo",
      },
    ],
  },
  {
    label: "Operación",
    items: [
      {
        title: "Ingresos",
        href: "/income",
        icon: ArrowUpCircle,
        description: "Ingresos por marca, local y servicio",
      },
      {
        title: "Egresos",
        href: "/expenses",
        icon: ArrowDownCircle,
        description: "Gastos por categoría, marca y local",
      },
      {
        title: "Movimientos",
        href: "/transactions",
        icon: ReceiptText,
        description: "Todos los movimientos financieros",
      },
    ],
  },
  {
    label: "Rentabilidad",
    items: [
      {
        title: "Por marca",
        href: "/profitability/brands",
        icon: Tags,
        description: "¿Qué marca es más rentable?",
      },
      {
        title: "Por local",
        href: "/profitability/locations",
        icon: MapPin,
        description: "¿Qué sede o canal funciona mejor?",
      },
    ],
  },
  {
    label: "Dirección",
    items: [
      {
        title: "Reportes",
        href: "/reports",
        icon: FileBarChart,
        description: "Vista ejecutiva para dirección",
      },
      {
        title: "Configuración",
        href: "/settings",
        icon: Settings,
        description: "Marcas, locales y próximas integraciones",
      },
    ],
  },
];

export const allNavItems: NavItem[] = navGroups.flatMap((g) => g.items);

/** Resolve the best-matching nav item for a pathname (longest prefix wins). */
export function findNavItem(pathname: string): NavItem | undefined {
  return [...allNavItems]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
}
