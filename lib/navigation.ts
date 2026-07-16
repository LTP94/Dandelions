export type NavIconName =
  | "dashboard"
  | "income"
  | "expense"
  | "transactions"
  | "invoices"
  | "brands"
  | "locations"
  | "reports"
  | "settings"
  | "upload"
  | "files";

export type NavItem = {
  title: string;
  href: string;
  icon: NavIconName;
  description?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const adminNavGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: "dashboard",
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
        icon: "income",
        description: "Ingresos por marca, local y servicio",
      },
      {
        title: "Egresos",
        href: "/expenses",
        icon: "expense",
        description: "Gastos por categoría, marca y local",
      },
      {
        title: "Movimientos",
        href: "/transactions",
        icon: "transactions",
        description: "Todos los movimientos financieros",
      },
      {
        title: "Facturas",
        href: "/invoices",
        icon: "invoices",
        description: "Facturas cargadas por los centros",
      },
    ],
  },
  {
    label: "Rentabilidad",
    items: [
      {
        title: "Por marca",
        href: "/profitability/brands",
        icon: "brands",
        description: "¿Qué marca es más rentable?",
      },
      {
        title: "Por local",
        href: "/profitability/locations",
        icon: "locations",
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
        icon: "reports",
        description: "Vista ejecutiva para dirección",
      },
      {
        title: "Configuración",
        href: "/settings",
        icon: "settings",
        description: "Organización, catálogos, usuarios",
      },
    ],
  },
];

export const portalNavGroups: NavGroup[] = [
  {
    label: "Facturas",
    items: [
      {
        title: "Cargar factura",
        href: "/cargar-factura",
        icon: "upload",
        description: "Registra una factura de tu centro",
      },
      {
        title: "Mis facturas",
        href: "/mis-facturas",
        icon: "files",
        description: "Historial de tus cargas",
      },
    ],
  },
];

const allNavItems: NavItem[] = [...adminNavGroups, ...portalNavGroups].flatMap(
  (g) => g.items,
);

/** Resolve the best-matching nav item for a pathname (longest prefix wins). */
export function findNavItem(pathname: string): NavItem | undefined {
  return [...allNavItems]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
}
