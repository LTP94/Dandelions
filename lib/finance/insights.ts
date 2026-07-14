import {
  bestByMargin,
  bestByProfit,
  compareMonthOverMonth,
  expensesByCategory,
  getTotals,
  rankBrands,
  rankLocations,
  weakestByMargin,
} from "./calculations";
import { formatCurrency, formatPercent } from "./formatters";
import type {
  Brand,
  FinancialTransaction,
  GroupRow,
  Insight,
  Location,
} from "./types";

const avgMargin = (rows: GroupRow[]) => {
  const eligible = rows.filter((r) => r.income > 0);
  if (!eligible.length) return 0;
  return eligible.reduce((a, r) => a + r.margin, 0) / eligible.length;
};

/** Executive-summary insights, in managerial language, each anchored to a metric. */
export function buildInsights(
  transactions: FinancialTransaction[],
  brands: Brand[],
  locations: Location[],
): Insight[] {
  const insights: Insight[] = [];
  const totals = getTotals(transactions);
  if (totals.income <= 0 && totals.expense <= 0) return insights;

  const brandRows = rankBrands(transactions, brands);
  const locationRows = rankLocations(transactions, locations);

  // 1. Marca con mayor ingreso
  const topIncomeBrand = [...brandRows].sort((a, b) => b.income - a.income)[0];
  if (topIncomeBrand && topIncomeBrand.income > 0) {
    insights.push({
      id: "top-income-brand",
      tone: "positive",
      title: "Marca líder en ingresos",
      text: `${topIncomeBrand.name} concentra el ${formatPercent(
        topIncomeBrand.share,
      )} de los ingresos del periodo.`,
      metric: `${formatCurrency(topIncomeBrand.income)} en ingresos`,
    });
  }

  // 2. Mejor margen por canal/local
  const bestMarginLoc = bestByMargin(locationRows);
  if (bestMarginLoc) {
    insights.push({
      id: "best-margin-location",
      tone: "positive",
      title: "Mejor margen por canal",
      text: `${bestMarginLoc.name} tiene el mejor margen operativo (${formatPercent(
        bestMarginLoc.margin,
      )}).`,
      metric: `Margen ${formatPercent(bestMarginLoc.margin)}`,
    });
  }

  // 3. Gasto principal o crecimiento de marketing
  const mom = compareMonthOverMonth(
    transactions.filter((t) => t.category === "Marketing"),
  );
  if (mom.hasPrevious && mom.expense.current > mom.expense.previous) {
    insights.push({
      id: "marketing-up",
      tone: "neutral",
      title: "Inversión en marketing",
      text: `Marketing aumentó frente al mes anterior (${formatCurrency(
        mom.expense.current,
      )}).`,
      metric: `+${formatCurrency(mom.expense.delta)} vs mes anterior`,
    });
  } else {
    const topExpense = expensesByCategory(transactions)[0];
    if (topExpense) {
      insights.push({
        id: "top-expense",
        tone: "neutral",
        title: "Principal categoría de gasto",
        text: `${topExpense.category} representa el ${formatPercent(
          topExpense.share,
        )} de los egresos del periodo.`,
        metric: `${formatCurrency(topExpense.amount)} en gasto`,
      });
    }
  }

  // 4. Local a revisar (ingresos altos, margen bajo el promedio)
  const promedio = avgMargin(locationRows);
  const weakLoc = weakestByMargin(locationRows);
  if (weakLoc && weakLoc.margin < promedio && locationRows.length > 1) {
    insights.push({
      id: "watch-location",
      tone: "warning",
      title: "Sede a revisar",
      text: `${weakLoc.name} genera ingresos relevantes, pero su margen (${formatPercent(
        weakLoc.margin,
      )}) está bajo el promedio de sedes.`,
      metric: `Promedio de sedes: ${formatPercent(promedio)}`,
    });
  }

  return insights.slice(0, 4);
}

export type DirectionView = {
  bestBrand?: GroupRow;
  watchBrand?: GroupRow;
  bestLocation?: GroupRow;
  watchLocation?: GroupRow;
  topExpenseCategory?: { category: string; amount: number; share: number };
  pendingIncome: number;
  recommendation: string;
};

/** "Vista para dirección" — reglas simples de negocio (no IA). */
export function buildDirectionView(
  transactions: FinancialTransaction[],
  brands: Brand[],
  locations: Location[],
): DirectionView {
  const brandRows = rankBrands(transactions, brands);
  const locationRows = rankLocations(transactions, locations);
  const totals = getTotals(transactions);
  const topExpense = expensesByCategory(transactions)[0];

  const bestBrand = bestByProfit(brandRows);
  const watchBrand = weakestByMargin(brandRows);
  const bestLocation = bestByMargin(locationRows);
  const watchLocation = weakestByMargin(locationRows);

  let recommendation =
    "Mantener el nivel de operación actual y vigilar la evolución mensual del margen.";
  if (watchLocation && bestLocation && watchLocation.id !== bestLocation.id) {
    recommendation = `Revisar los gastos operativos de ${watchLocation.name} y sostener la inversión en ${bestLocation.name}, que muestra el mejor margen del periodo.`;
  } else if (watchBrand && bestBrand && watchBrand.id !== bestBrand.id) {
    recommendation = `Priorizar el crecimiento de ${bestBrand.name} y revisar la estructura de costos de ${watchBrand.name}.`;
  }

  return {
    bestBrand,
    watchBrand,
    bestLocation,
    watchLocation,
    topExpenseCategory: topExpense,
    pendingIncome: totals.pendingIncome,
    recommendation,
  };
}
