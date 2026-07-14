import { formatMonthLabel } from "./formatters";
import type {
  Brand,
  CategorySlice,
  Comparison,
  FinancialHealth,
  FinancialTransaction,
  GroupRow,
  Location,
  MonthlyPoint,
  Target,
  Totals,
} from "./types";

// Realized = paid. Cancelled never counts. Pending is surfaced separately.
const isRealized = (t: FinancialTransaction) => t.status === "paid";
const isPending = (t: FinancialTransaction) => t.status === "pending";

const sum = (list: FinancialTransaction[]) =>
  list.reduce((acc, t) => acc + (Number.isFinite(t.amount) ? t.amount : 0), 0);

/** margin = profit / income, guarded against division by zero. */
export function computeMargin(income: number, profit: number): number {
  if (income <= 0) return 0;
  return profit / income;
}

export function healthFromMargin(
  margin: number,
  income: number,
): FinancialHealth {
  if (income <= 0) return "no_data";
  if (margin >= 0.45) return "excellent";
  if (margin >= 0.25) return "healthy";
  if (margin >= 0.1) return "watch";
  return "risk";
}

export function getTotals(transactions: FinancialTransaction[]): Totals {
  const income = sum(
    transactions.filter((t) => t.type === "income" && isRealized(t)),
  );
  const expense = sum(
    transactions.filter((t) => t.type === "expense" && isRealized(t)),
  );
  const pendingIncome = sum(
    transactions.filter((t) => t.type === "income" && isPending(t)),
  );
  const pendingExpense = sum(
    transactions.filter((t) => t.type === "expense" && isPending(t)),
  );
  const profit = income - expense;
  return {
    income,
    expense,
    profit,
    margin: computeMargin(income, profit),
    pendingIncome,
    pendingExpense,
    transactionCount: transactions.filter((t) => t.status !== "cancelled").length,
  };
}

type Named = { id: string; name: string };

function groupBy(
  transactions: FinancialTransaction[],
  entities: Named[],
  keyOf: (t: FinancialTransaction) => string | undefined,
): GroupRow[] {
  const totalIncome = sum(
    transactions.filter((t) => t.type === "income" && isRealized(t)),
  );

  const rows = entities.map((entity) => {
    const group = transactions.filter(
      (t) => keyOf(t) === entity.id && isRealized(t),
    );
    const income = sum(group.filter((t) => t.type === "income"));
    const expense = sum(group.filter((t) => t.type === "expense"));
    const profit = income - expense;
    const margin = computeMargin(income, profit);
    return {
      id: entity.id,
      name: entity.name,
      income,
      expense,
      profit,
      margin,
      share: totalIncome > 0 ? income / totalIncome : 0,
      health: healthFromMargin(margin, income),
      transactionCount: transactions.filter(
        (t) => keyOf(t) === entity.id && t.status !== "cancelled",
      ).length,
    } satisfies GroupRow;
  });

  // Drop entities with no activity at all in the current selection.
  return rows.filter((r) => r.transactionCount > 0);
}

export function groupByBrand(
  transactions: FinancialTransaction[],
  brands: Brand[],
): GroupRow[] {
  return groupBy(transactions, brands, (t) => t.brandId);
}

export function groupByLocation(
  transactions: FinancialTransaction[],
  locations: Location[],
): GroupRow[] {
  return groupBy(transactions, locations, (t) => t.locationId);
}

export function rankBrands(
  transactions: FinancialTransaction[],
  brands: Brand[],
): GroupRow[] {
  return groupByBrand(transactions, brands).sort((a, b) => b.profit - a.profit);
}

export function rankLocations(
  transactions: FinancialTransaction[],
  locations: Location[],
): GroupRow[] {
  return groupByLocation(transactions, locations).sort(
    (a, b) => b.profit - a.profit,
  );
}

/** Best by absolute profit (utilidad). */
export function bestByProfit(rows: GroupRow[]): GroupRow | undefined {
  return rows.length ? [...rows].sort((a, b) => b.profit - a.profit)[0] : undefined;
}

/** Best by margin, among groups with real income. */
export function bestByMargin(rows: GroupRow[]): GroupRow | undefined {
  const eligible = rows.filter((r) => r.income > 0);
  return eligible.length
    ? [...eligible].sort((a, b) => b.margin - a.margin)[0]
    : undefined;
}

/** Weakest by margin, among groups with real income. */
export function weakestByMargin(rows: GroupRow[]): GroupRow | undefined {
  const eligible = rows.filter((r) => r.income > 0);
  return eligible.length
    ? [...eligible].sort((a, b) => a.margin - b.margin)[0]
    : undefined;
}

function byCategory(
  transactions: FinancialTransaction[],
  type: "income" | "expense",
): CategorySlice[] {
  const relevant = transactions.filter((t) => t.type === type && isRealized(t));
  const total = sum(relevant);
  const map = new Map<string, number>();
  for (const t of relevant) {
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()]
    .map(([category, amount]) => ({
      category,
      amount,
      share: total > 0 ? amount / total : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function expensesByCategory(
  transactions: FinancialTransaction[],
): CategorySlice[] {
  return byCategory(transactions, "expense");
}

export function incomeByCategory(
  transactions: FinancialTransaction[],
): CategorySlice[] {
  return byCategory(transactions, "income");
}

export function topExpenseCategory(
  transactions: FinancialTransaction[],
): CategorySlice | undefined {
  return expensesByCategory(transactions)[0];
}

/** Chronological monthly income/expense/profit (realized only). */
export function monthlyEvolution(
  transactions: FinancialTransaction[],
): MonthlyPoint[] {
  const map = new Map<string, { income: number; expense: number }>();
  for (const t of transactions) {
    if (!isRealized(t)) continue;
    const month = t.date.slice(0, 7);
    const bucket = map.get(month) ?? { income: 0, expense: 0 };
    if (t.type === "income") bucket.income += t.amount;
    else bucket.expense += t.amount;
    map.set(month, bucket);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([month, { income, expense }]) => ({
      month,
      label: formatMonthLabel(month),
      income,
      expense,
      profit: income - expense,
    }));
}

function comparison(current: number, previous: number): Comparison {
  return {
    current,
    previous,
    delta: current - previous,
    deltaRatio: previous > 0 ? (current - previous) / previous : 0,
  };
}

export type MonthOverMonth = {
  income: Comparison;
  expense: Comparison;
  profit: Comparison;
  hasPrevious: boolean;
  currentMonth?: string;
};

/** Compare the latest month present against the previous one. */
export function compareMonthOverMonth(
  transactions: FinancialTransaction[],
): MonthOverMonth {
  const points = monthlyEvolution(transactions);
  const current = points[points.length - 1];
  const previous = points[points.length - 2];
  const c = current ?? { income: 0, expense: 0, profit: 0, month: undefined };
  const p = previous ?? { income: 0, expense: 0, profit: 0 };
  return {
    income: comparison(c.income, p.income),
    expense: comparison(c.expense, p.expense),
    profit: comparison(c.profit, p.profit),
    hasPrevious: Boolean(previous),
    currentMonth: current?.month,
  };
}

/** Totals for the most recent month present in the selection. */
export function latestMonthTotals(
  transactions: FinancialTransaction[],
): { month?: string; totals: Totals } {
  const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort();
  const month = months[months.length - 1];
  if (!month) return { month: undefined, totals: getTotals([]) };
  return {
    month,
    totals: getTotals(transactions.filter((t) => t.date.slice(0, 7) === month)),
  };
}

export type TargetConfig = {
  incomeGoal: number;
  expenseLimit: number;
  marginGoal: number; // 0..1
};

/** Actual vs goal for the latest month (CTO §4). */
export function getTargetsStatus(
  transactions: FinancialTransaction[],
  config: TargetConfig,
): Target[] {
  const { totals } = latestMonthTotals(transactions);

  const incomeRatio = config.incomeGoal > 0 ? totals.income / config.incomeGoal : 0;
  const expenseRatio =
    config.expenseLimit > 0 ? totals.expense / config.expenseLimit : 0;
  const marginRatio = config.marginGoal > 0 ? totals.margin / config.marginGoal : 0;

  return [
    {
      key: "income",
      metric: "Ingresos del mes",
      actual: totals.income,
      goal: config.incomeGoal,
      format: "currency",
      ratio: incomeRatio,
      statusLabel:
        incomeRatio >= 1 ? "Meta alcanzada" : `${Math.round(incomeRatio * 100)}% de la meta`,
      tone: incomeRatio >= 1 ? "positive" : incomeRatio >= 0.85 ? "neutral" : "warning",
    },
    {
      key: "expense",
      metric: "Egresos del mes",
      actual: totals.expense,
      goal: config.expenseLimit,
      format: "currency",
      ratio: expenseRatio,
      statusLabel: expenseRatio <= 1 ? "Dentro del rango" : "Sobre el límite",
      tone: expenseRatio <= 1 ? "positive" : expenseRatio <= 1.1 ? "neutral" : "warning",
    },
    {
      key: "margin",
      metric: "Margen operativo",
      actual: totals.margin,
      goal: config.marginGoal,
      format: "percent",
      ratio: marginRatio,
      statusLabel:
        totals.margin >= config.marginGoal ? "Sobre meta" : "Bajo la meta",
      tone:
        totals.margin >= config.marginGoal
          ? "positive"
          : totals.margin >= config.marginGoal * 0.9
            ? "neutral"
            : "warning",
    },
  ];
}
