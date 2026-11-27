"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Moon,
  Palette,
  SlidersHorizontal,
  Sun,
  Wallet,
} from "lucide-react";
import {
  ACCENT_PALETTES,
  VALID_ACCENT_IDS,
  type AccentPaletteId,
} from "@/lib/theme";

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
  const [accent, setAccent] = useState<AccentPaletteId>("indigo");
  const [mounted, setMounted] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const paletteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");

    const attrAccent = document.documentElement.getAttribute(
      "data-accent"
    ) as AccentPaletteId | null;
    if (attrAccent && VALID_ACCENT_IDS.has(attrAccent)) {
      setAccent(attrAccent);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isPaletteOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (paletteRef.current && !paletteRef.current.contains(event.target as Node)) {
        setIsPaletteOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsPaletteOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isPaletteOpen]);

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

  const handleSelectAccent = (nextAccent: AccentPaletteId) => {
    setAccent(nextAccent);
    document.documentElement.setAttribute("data-accent", nextAccent);
    try {
      localStorage.setItem("accentPalette", nextAccent);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
    setIsPaletteOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/90 print:static print:border-slate-300 print:bg-white print:backdrop-blur-none">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm transition-colors"
            style={{
              backgroundColor: "var(--accent-primary)",
              boxShadow: "0 4px 12px rgba(var(--accent-rgb), 0.25)",
            }}
          >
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
              className="rounded-full p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white print:hidden"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="inline-flex min-w-[132px] items-center justify-center gap-1.5 px-2.5 py-1 text-center">
              <CalendarDays
                className="h-3.5 w-3.5"
                style={{ color: "var(--accent-primary)" }}
              />
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={onNextMonth}
              disabled={loadingMonth}
              aria-label="Bulan berikutnya"
              title="Bulan berikutnya"
              className="rounded-full p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white print:hidden"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBudgetModal}
            className="accent-btn-soft inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-slate-900 print:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Atur Anggaran
          </button>

          {/* Color Palette Switcher */}
          <div ref={paletteRef} className="relative print:hidden">
            <button
              type="button"
              onClick={() => setIsPaletteOpen((prev) => !prev)}
              aria-label="Pilih palet warna"
              aria-expanded={isPaletteOpen}
              title="Pilih palet warna"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus:ring-offset-slate-900"
            >
              <Palette
                className="h-4 w-4"
                style={{ color: "var(--accent-primary)" }}
              />
            </button>

            <AnimatePresence>
              {isPaletteOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  aria-label="Pilihan palet warna tema"
                  className="absolute right-0 mt-2 w-52 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Tema Warna Aksen
                  </p>
                  <div className="space-y-1">
                    {ACCENT_PALETTES.map((palette) => {
                      const isActive = accent === palette.id;
                      return (
                        <button
                          key={palette.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isActive}
                          onClick={() => handleSelectAccent(palette.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                            isActive
                              ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                              : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className="h-4 w-4 rounded-full border border-white/40 shadow-sm"
                              style={{ backgroundColor: palette.primary }}
                            />
                            {palette.name}
                          </span>
                          {isActive && (
                            <Check
                              className="h-3.5 w-3.5"
                              style={{ color: palette.primary }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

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
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-1 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 dark:focus:ring-offset-slate-900 print:hidden"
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
