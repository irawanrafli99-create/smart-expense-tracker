export const CATEGORIES = [
  "Makan",
  "Transportasi",
  "Belanja",
  "Hiburan",
  "Tagihan",
  "Tabungan",
  "Lainnya",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const TRANSACTION_TYPES = ["EXPENSE", "INCOME"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const PAYMENT_METHODS = [
  "Tunai",
  "QRIS",
  "Transfer Bank",
  "E-Wallet",
  "Kartu Debit/Kredit",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const CATEGORY_COLORS: Record<
  Category,
  { hex: string; badgeBg: string; badgeText: string; dot: string }
> = {
  Makan: {
    hex: "#f97316",
    badgeBg:
      "bg-orange-50 border-orange-200 dark:bg-orange-950/50 dark:border-orange-800/70",
    badgeText: "text-orange-700 dark:text-orange-300",
    dot: "bg-orange-500",
  },
  Transportasi: {
    hex: "#3b82f6",
    badgeBg:
      "bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:border-blue-800/70",
    badgeText: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  Belanja: {
    hex: "#ec4899",
    badgeBg:
      "bg-pink-50 border-pink-200 dark:bg-pink-950/50 dark:border-pink-800/70",
    badgeText: "text-pink-700 dark:text-pink-300",
    dot: "bg-pink-500",
  },
  Hiburan: {
    hex: "#8b5cf6",
    badgeBg:
      "bg-violet-50 border-violet-200 dark:bg-violet-950/50 dark:border-violet-800/70",
    badgeText: "text-violet-700 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  Tagihan: {
    hex: "#ef4444",
    badgeBg: "bg-red-50 border-red-200 dark:bg-red-950/50 dark:border-red-800/70",
    badgeText: "text-red-700 dark:text-red-300",
    dot: "bg-red-500",
  },
  Tabungan: {
    hex: "#10b981",
    badgeBg:
      "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-800/70",
    badgeText: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  Lainnya: {
    hex: "#14b8a6",
    badgeBg:
      "bg-teal-50 border-teal-200 dark:bg-teal-950/50 dark:border-teal-800/70",
    badgeText: "text-teal-700 dark:text-teal-300",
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

export interface ParsedMonthInfo {
  monthKey: string;
  year: number;
  monthIndex: number;
  startOfMonth: Date;
  startOfNextMonth: Date;
  daysInMonth: number;
  monthLabel: string;
}

/**
 * Parses a YYYY-MM string (falling back to the current month) and computes month boundaries.
 */
export function parseMonthKey(monthParam?: string | null): ParsedMonthInfo {
  const now = new Date();
  let year = now.getFullYear();
  let monthIndex = now.getMonth();

  if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
    const [yStr, mStr] = monthParam.split("-");
    const parsedYear = Number(yStr);
    const parsedMonth = Number(mStr) - 1;
    if (
      Number.isInteger(parsedYear) &&
      parsedYear >= 1970 &&
      parsedYear <= 2100 &&
      Number.isInteger(parsedMonth) &&
      parsedMonth >= 0 &&
      parsedMonth <= 11
    ) {
      year = parsedYear;
      monthIndex = parsedMonth;
    }
  }

  const startOfMonth = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const startOfNextMonth = new Date(year, monthIndex + 1, 1, 0, 0, 0, 0);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(startOfMonth);

  return {
    monthKey,
    year,
    monthIndex,
    startOfMonth,
    startOfNextMonth,
    daysInMonth,
    monthLabel,
  };
}

/**
 * Shifts a YYYY-MM month key by a positive or negative month offset.
 */
export function shiftMonthKey(monthKey: string, delta: number): string {
  const { year, monthIndex } = parseMonthKey(monthKey);
  const target = new Date(year, monthIndex + delta, 1);
  return getMonthKey(target);
}
