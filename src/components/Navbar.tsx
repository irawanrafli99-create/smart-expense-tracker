"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Moon,
  SlidersHorizontal,
  Sun,
  Wallet,
} from "lucide-react";

interface NavbarProps {
  monthLabel: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  loadingMonth?: boolean;
  onOpenBudgetModal: () => void;
}

type Theme = "light" | "dark";

export function Navbar({
  monthLabel,
  onPrevMonth,
  onNextMonth,
  loadingMonth = false,
  onOpenBudgetModal,
}: NavbarProps) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
    setMounted(true);
  }, []);

  const handleToggleTheme = () => {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/90 print:static print:border-slate-300 print:bg-white print:backdrop-blur-none">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200 dark:shadow-indigo-950/60">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 print:text-slate-900 sm:text-lg">
              Smart Expense &amp; Subscription Tracker
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              Kelola arus kas harian &amp; tagihan rutin dalam satu dashboard
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Interactive Month Navigation (< Bulan Tahun >) */}
          <div
            role="group"
            aria-label="Navigasi bulan"
            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 print:border-slate-300 print:bg-white print:text-slate-900"
          >
            <button
              type="button"
              onClick={onPrevMonth}
              disabled={loadingMonth}
              aria-label="Bulan sebelumnya"
              title="Bulan sebelumnya"
              className="rounded-full p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-400 print:hidden"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="inline-flex min-w-[132px] items-center justify-center gap-1.5 px-2.5 py-1 text-center">
              <CalendarDays className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={onNextMonth}
              disabled={loadingMonth}
              aria-label="Bulan berikutnya"
              title="Bulan berikutnya"
              className="rounded-full p-1.5 text-slate-600 transition hover:bg-white hover:text-indigo-600 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-400 print:hidden"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBudgetModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60 dark:focus:ring-offset-slate-900 print:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Atur Anggaran
          </button>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={
              mounted && theme === "dark"
                ? "Ubah ke Light Mode"
                : "Ubah ke Dark Mode"
            }
            title={
              mounted && theme === "dark"
                ? "Ubah ke Light Mode"
                : "Ubah ke Dark Mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 dark:focus:ring-offset-slate-900 print:hidden"
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
