// =============================================================================
// KBP ENERGY PRIVATE LIMITED — FORMATTING UTILITIES
// =============================================================================

/**
 * Format numbers into standard Indian Rupee (INR) currency representation.
 * Format: ₹1,25,000.00
 * Handles NaN, null, undefined safely by defaulting to ₹0.00.
 */
export function formatINR(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return "₹0.00";
  }

  const isNegative = value < 0;
  const absValue = Math.abs(value);

  // Split into integer and decimal parts
  const parts = absValue.toFixed(2).split(".");
  let intPart = parts[0];
  const decPart = parts[1];

  // Indian number grouping: last 3 digits, then pairs of 2
  if (intPart.length > 3) {
    const lastThree = intPart.substring(intPart.length - 3);
    const otherNumbers = intPart.substring(0, intPart.length - 3);
    intPart = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
  }

  const formatted = `₹${intPart}.${decPart}`;
  return isNegative ? `-${formatted}` : formatted;
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

/**
 * Format date string (YYYY-MM-DD or ISO) deterministically into readable format: DD MMM YYYY (e.g. 01 Aug 2026).
 * Avoids toLocaleDateString() to eliminate server/client SSR hydration mismatches.
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "—";
  const str = String(dateString).trim();

  // Deterministic parse for YYYY-MM-DD or strings starting with YYYY-MM-DD
  const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymdMatch) {
    const year = ymdMatch[1];
    const monthNum = parseInt(ymdMatch[2], 10);
    const day = ymdMatch[3];
    const month = MONTH_NAMES[monthNum - 1] || ymdMatch[2];
    return `${day} ${month} ${year}`;
  }

  try {
    const d = new Date(str);
    if (isNaN(d.getTime())) return str;
    const day = String(d.getUTCDate()).padStart(2, "0");
    const month = MONTH_NAMES[d.getUTCMonth()] || "";
    const year = d.getUTCFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return str;
  }
}

/**
 * Format percentage with 1 decimal point (e.g. 24.5%).
 */
export function formatPercentage(value: number | null | undefined): string {
  if (value === null || value === undefined || isNaN(value)) {
    return "0.0%";
  }
  return `${value.toFixed(1)}%`;
}

/**
 * Map project status to human-readable label and Tailwind styling classes.
 */
export function getProjectStatusBadge(status: string) {
  const s = (status || "").toUpperCase();
  switch (s) {
    case "ONGOING":
    case "ACTIVE":
      return {
        label: "Active",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/20",
        dotColor: "bg-emerald-500",
      };
    case "PLANNED":
    case "PENDING":
      return {
        label: "Planned",
        className: "bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20",
        dotColor: "bg-blue-500",
      };
    case "COMPLETED":
      return {
        label: "Completed",
        className: "bg-slate-100 text-slate-700 border-slate-200 ring-slate-600/20",
        dotColor: "bg-slate-500",
      };
    case "ON_HOLD":
    case "ON HOLD":
      return {
        label: "On Hold",
        className: "bg-amber-50 text-amber-700 border-amber-200 ring-amber-600/20",
        dotColor: "bg-amber-500",
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        className: "bg-red-50 text-red-700 border-red-200 ring-red-600/20",
        dotColor: "bg-red-500",
      };
    default:
      return {
        label: status || "Unknown",
        className: "bg-slate-100 text-slate-700 border-slate-200 ring-slate-600/20",
        dotColor: "bg-slate-500",
      };
  }
}
