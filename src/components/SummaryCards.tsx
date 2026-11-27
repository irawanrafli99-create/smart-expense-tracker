"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, CreditCard, PiggyBank, Repeat } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { DashboardSummary } from "@/lib/types";

interface SummaryCardsProps {
  summary: DashboardSummary;
  onOpenBudgetModal: () => void;
}

function AnimatedRupiah({ value }: { value: number }) {
  const motionVal = useMotionValue(value);
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    const controls = animate(motionVal, value, {
      duration: 0.55,
      ease: "easeOut",
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, motionVal]);

  return <>{formatRupiah(displayValue)}</>;
}

function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, visible: false }))}
      className={`relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 print:hidden"
        style={{
          opacity: spotlight.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.x}px ${spotlight.y}px, rgba(var(--accent-rgb), 0.14), transparent 72%)`,
        }}
      />
      {children}
    </motion.div>
  );
}

export function SummaryCards({ summary, onOpenBudgetModal }: SummaryCardsProps) {
  const budgetUsedPct =
    summary.monthlyBudget > 0
      ? Math.min(100, Math.round((summary.totalExpenseThisMonth / summary.monthlyBudget) * 100))
      : summary.totalExpenseThisMonth > 0
        ? 100
        : 0;

  const remainingPct =
    summary.monthlyBudget > 0
      ? Math.max(
          0,
          Math.min(100, Math.round((summary.remainingBudget / summary.monthlyBudget) * 100))
        )
      : 0;

  const isOverBudget = summary.remainingBudget < 0;
  const isNearLimit = !isOverBudget && budgetUsedPct >= 80;

  const waveColor = isOverBudget
    ? "#f43f5e"
    : isNearLimit
      ? "#f59e0b"
      : "#10b981";

  return (
    <section aria-label="Ringkasan Keuangan" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Card 1: Total Pengeluaran Bulan Ini */}
      <SpotlightCard>
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wide text-slate-800 dark:text-slate-100 sm:text-[15px]">
              TOTAL PENGELUARAN BULAN INI
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              <AnimatedRupiah value={summary.totalExpenseThisMonth} />
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <CreditCard className="h-5 w-5" />
          </div>
        </div>
        <div className="relative z-10 mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
            <ArrowUpRight className="h-3.5 w-3.5" />
            Pemasukan: {formatRupiah(summary.totalIncomeThisMonth)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
            <ArrowDownRight className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
            {budgetUsedPct}% dari anggaran
          </span>
        </div>
      </SpotlightCard>

      {/* Card 2: Total Tagihan Langganan Bulanan */}
      <SpotlightCard>
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wide text-slate-800 dark:text-slate-100 sm:text-[15px]">
              TOTAL TAGIHAN LANGGANAN BULANAN
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              <AnimatedRupiah value={summary.totalSubscriptionMonthly} />
            </p>
          </div>
          <div
            className="flex h-11 w-11 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent-primary)",
            }}
          >
            <Repeat className="h-5 w-5" />
          </div>
        </div>
        <div className="relative z-10 mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {summary.paidSubscriptionCount}/{summary.totalSubscriptionCount} lunas
          </span>
          <span
            className={`font-semibold ${
              summary.unpaidSubscriptionTotal > 0
                ? "text-amber-700 dark:text-amber-400"
                : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {summary.unpaidSubscriptionTotal > 0
              ? `Belum bayar: ${formatRupiah(summary.unpaidSubscriptionTotal)}`
              : "Semua sudah dibayar"}
          </span>
        </div>
      </SpotlightCard>

      {/* Card 3: Sisa Anggaran (Budget) with Liquid Wave SVG */}
      <SpotlightCard>
        {/* Liquid Wave Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl print:hidden"
        >
          <motion.div
            initial={false}
            animate={{ height: `${Math.max(8, remainingPct)}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="absolute inset-x-0 bottom-0"
          >
            <motion.svg
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
              className="absolute -top-4 left-0 h-6 w-[200%] opacity-20 dark:opacity-25"
            >
              <path
                d="M0,60 C150,110 350,10 600,60 C850,110 1050,10 1200,60 L1200,120 L0,120 Z"
                fill={waveColor}
              />
            </motion.svg>
            <div
              className="h-full w-full opacity-10 dark:opacity-15"
              style={{ backgroundColor: waveColor }}
            />
          </motion.div>
        </div>

        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-extrabold uppercase tracking-wide text-slate-800 dark:text-slate-100 sm:text-[15px]">
                SISA ANGGARAN (BUDGET)
              </p>
              <button
                type="button"
                onClick={onOpenBudgetModal}
                className="rounded-md bg-slate-100/90 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-700 print:hidden"
              >
                Ubah
              </button>
            </div>
            <p
              className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${
                isOverBudget
                  ? "text-rose-600 dark:text-rose-400"
                  : isNearLimit
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              <AnimatedRupiah value={summary.remainingBudget} />
            </p>
          </div>
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              isOverBudget
                ? "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
                : isNearLimit
                  ? "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
                  : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
            }`}
          >
            <PiggyBank className="h-5 w-5" />
          </div>
        </div>
        <div className="relative z-10 mt-4 space-y-1.5 border-t border-slate-200/70 pt-3 dark:border-slate-800">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverBudget
                  ? "bg-rose-500"
                  : isNearLimit
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{ width: `${budgetUsedPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>
              Batas: {formatRupiah(summary.monthlyBudget)} ({remainingPct}% tersisa)
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {isOverBudget ? "Melebihi anggaran" : "Anggaran aman"}
            </span>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
