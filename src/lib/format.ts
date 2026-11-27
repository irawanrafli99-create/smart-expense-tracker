export const CATEGORIES = [
  "Makan",
  "Transportasi",
  "Belanja",
  "Hiburan",
  "Tagihan",
  "Lainnya",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const TRANSACTION_TYPES = ["EXPENSE", "INCOME"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const CATEGORY_COLORS: Record<
  Category,
  { hex: string; badgeBg: string; badgeText: string; dot: string }
> = {
  Makan: {
    hex: "#f97316",
    badgeBg: "bg-orange-50 border-orange-200",
    badgeText: "text-orange-700",
    dot: "bg-orange-500",
  },
  Transportasi: {
    hex: "#3b82f6",
    badgeBg: "bg-blue-50 border-blue-200",
    badgeText: "text-blue-700",
    dot: "bg-blue-500",
  },
  Belanja: {
    hex: "#ec4899",
    badgeBg: "bg-pink-50 border-pink-200",
    badgeText: "text-pink-700",
    dot: "bg-pink-500",
  },
  Hiburan: {
    hex: "#8b5cf6",
    badgeBg: "bg-violet-50 border-violet-200",
    badgeText: "text-violet-700",
    dot: "bg-violet-500",
  },
  Tagihan: {
    hex: "#ef4444",
    badgeBg: "bg-red-50 border-red-200",
    badgeText: "text-red-700",
    dot: "bg-red-500",
  },
  Lainnya: {
    hex: "#14b8a6",
    badgeBg: "bg-teal-50 border-teal-200",
    badgeText: "text-teal-700",
    dot: "bg-teal-500",
  },
};

/**
 * Formats an integer amount to Rupiah with dot thousand separators (e.g. Rp 150.000).
 */
export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${isNegative ? "-" : ""}Rp ${formatted}`;
}

/**
 * Formats a Date or ISO string into a readable Indonesian short date.
 */
export function formatDateId(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Returns YYYY-MM string for a given date in local time.
 */
export function getMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Returns today's date as YYYY-MM-DD for HTML date inputs.
 */
export function getTodayInputValue(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
