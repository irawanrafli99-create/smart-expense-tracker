"use client";

import { ArrowDownRight, ArrowUpRight, CreditCard, PiggyBank, Repeat } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { DashboardSummary } from "@/lib/types";

interface SummaryCardsProps {
  summary: DashboardSummary;
  onOpenBudgetModal: () => void;
}

export function SummaryCards({ summary, onOpenBudgetModal }: SummaryCardsProps) {
  const budgetUsedPct =
    summary.monthlyBudget > 0
      ? Math.min(100, Math.round((summary.totalExpenseThisMonth / summary.monthlyBudget) * 100))
      : summary.totalExpenseThisMonth > 0
        ? 100
        : 0;

  const isOverBudget = summary.remainingBudget < 0;
  const isNearLimit = !isOverBudget && budgetUsedPct >= 80;

  return (
    <section aria-label="Ringkasan Keuangan" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Card 1: Total Pengeluaran Bulan Ini */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Pengeluaran Bulan Ini
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              {formatRupiah(summary.totalExpenseThisMonth)}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <CreditCard className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
            <ArrowUpRight className="h-3.5 w-3.5" />
            Pemasukan: {formatRupiah(summary.totalIncomeThisMonth)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
            <ArrowDownRight className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
            {budgetUsedPct}% dari anggaran
          </span>
        </div>
      </div>

      {/* Card 2: Total Tagihan Langganan Bulanan */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Tagihan Langganan Bulanan
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              {formatRupiah(summary.totalSubscriptionMonthly)}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Repeat className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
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
      </div>

      {/* Card 3: Sisa Anggaran (Budget) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sisa Anggaran (Budget)
              </p>
              <button
                type="button"
                onClick={onOpenBudgetModal}
                className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 transition hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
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
              {formatRupiah(summary.remainingBudget)}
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
        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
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
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Batas: {formatRupiah(summary.monthlyBudget)}</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {isOverBudget ? "Melebihi anggaran" : "Anggaran aman"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
