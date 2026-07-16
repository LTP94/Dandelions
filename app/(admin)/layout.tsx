import { AppShell } from "@/components/layout/app-shell";
import { adminNavGroups } from "@/lib/navigation";
import { requireRole } from "@/lib/auth/session";
import { getOrganization } from "@/lib/data/organization";
import { getConfig } from "@/lib/data/config";
import { getTransactions } from "@/lib/data/transactions";
import { FinanceDataProvider } from "@/components/providers/finance-data-provider";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole(["ADMIN", "FINANCE_REVIEWER"]);
  const [org, config, transactions] = await Promise.all([
    getOrganization(),
    getConfig(),
    getTransactions(),
  ]);
  const groups = profile.role === "FINANCE_REVIEWER"
    ? adminNavGroups.map((group) => ({ ...group, items: group.items.filter((item) => item.href !== "/settings") })).filter((group) => group.items.length)
    : adminNavGroups;

  return (
    <FinanceDataProvider config={config} transactions={transactions} currency={org?.currency} timezone={org?.timezone}>
      <AppShell
        groups={groups}
        orgName={org?.name ?? "Dandelions"}
        user={{
          name: profile.full_name,
          email: profile.email,
          role: profile.role,
        }}
      >
        {children}
      </AppShell>
    </FinanceDataProvider>
  );
}
