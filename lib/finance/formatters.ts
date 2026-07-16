const LOCALE = "es-EC";
let activeCurrency = "USD";
let activeTimezone = "America/Guayaquil";

export function configureFinanceFormatting(currency: string, timezone: string) {
  activeCurrency = currency || "USD";
  activeTimezone = timezone || "America/Guayaquil";
}

function currencyFormatter(compact = false) {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: activeCurrency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: compact ? 0 : 2,
  });
}

const numberFmt = new Intl.NumberFormat(LOCALE);

export function formatCurrency(value: number): string {
  return currencyFormatter().format(Number.isFinite(value) ? value : 0);
}

/** Whole-dollar currency, for axes and dense KPI displays. */
export function formatCurrencyCompact(value: number): string {
  return currencyFormatter(true).format(Number.isFinite(value) ? value : 0);
}

/** Abbreviated currency for chart axes: $1,2 K / $18 K. */
export function formatCurrencyAbbrev(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000)
    return `$${numberFmt.format(Math.round((value / 1_000_000) * 10) / 10)} M`;
  if (abs >= 1_000)
    return `$${numberFmt.format(Math.round((value / 1_000) * 10) / 10)} K`;
  return currencyFormatter(true).format(value);
}

export function formatNumber(value: number): string {
  return numberFmt.format(Number.isFinite(value) ? value : 0);
}

/** margin/share are stored as 0..1. Returns "46%" (or "N/A" when not applicable). */
export function formatPercent(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return "N/A";
  return `${(value * 100).toLocaleString(LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`;
}

/** Signed percent for deltas: "+12%" / "-5%". */
export function formatSignedPercent(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return "N/A";
  const sign = value > 0 ? "+" : "";
  return `${sign}${(value * 100).toLocaleString(LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`;
}

function parseISODate(iso: string): Date {
  // Interpret as local date to avoid TZ drift on yyyy-mm-dd strings.
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1, 12));
}

export function formatDate(iso: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "short", year: "numeric", timeZone: activeTimezone }).format(parseISODate(iso));
}

export function formatDateShort(iso: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "short", timeZone: activeTimezone }).format(parseISODate(iso));
}

const monthLabelFmt = new Intl.DateTimeFormat(LOCALE, {
  month: "short",
  year: "2-digit",
});

/** "2025-01" → "ene 25" */
export function formatMonthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return monthLabelFmt.format(new Date(y, (m ?? 1) - 1, 1));
}
