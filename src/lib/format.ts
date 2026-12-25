/**
 * INR & Date formatting utilities for PCMC/PMC civic infrastructure data.
 * Base financial figures in the domain model are stored in INR Lakhs.
 */

const indianCurrencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const indianNumberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

/**
 * Formats a value in INR Lakhs into compact Cr/L notation (e.g., ₹124.50 Cr, ₹42.80 L).
 */
export function formatInrCompact(lakhs: number): string {
  const sign = lakhs < 0 ? "-" : "";
  const abs = Math.abs(lakhs);

  if (abs >= 100) {
    const crores = abs / 100;
    return `${sign}₹${crores.toFixed(2)} Cr`;
  }
  return `${sign}₹${abs.toFixed(2)} L`;
}

/**
 * Formats a value in INR Lakhs into full exact Indian Rupee notation for tooltips.
 */
export function formatInrExact(lakhs: number): string {
  const rupees = Math.round(lakhs * 100_000);
  return indianCurrencyFormatter.format(rupees);
}

/**
 * Formats a value in INR Lakhs as plain crores number for chart axes.
 */
export function lakhsToCrores(lakhs: number): number {
  return Math.round((lakhs / 100) * 100) / 100;
}

export function formatNumberIN(value: number): string {
  return indianNumberFormatter.format(value);
}

export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatDelayDays(days: number): string {
  if (days <= 0) return "On Schedule";
  if (days === 1) return "1 day";
  return `${days} days`;
}

export function formatVariancePct(revised: number, baseline: number): string {
  if (baseline <= 0) return "0.0%";
  const pct = ((revised - baseline) / baseline) * 100;
  const prefix = pct > 0 ? "+" : "";
  return `${prefix}${pct.toFixed(1)}%`;
}

export function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
