"use client";

import { AlertTriangle, Lightbulb, ShieldCheck, TrendingUp } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { DashboardSummary } from "@/lib/types";

interface SmartInsightBannerProps {
  summary: DashboardSummary;
}

export function SmartInsightBanner({ summary }: SmartInsightBannerProps) {
  const topCategory = summary.categoryBreakdown.find((item) => item.amount > 0);
  const isOverBudget = summary.remainingBudget <= 0;

  let dailyTitle = "Batas Pengeluaran Aman/Hari";
  let dailyText = "";
  let isWarning = false;

  if (summary.monthStatus === "current") {
    if (isOverBudget) {
      isWarning = true;
      dailyText = `Rp 0/hari (anggaran ${summary.monthLabel} sudah terlampaui ${formatRupiah(
        Math.abs(summary.remainingBudget)
      )})`;
    } else {
      const safeDaily = Math.floor(
        summary.remainingBudget / Math.max(1, summary.remainingDays)
      );
      dailyText = `${formatRupiah(safeDaily)}/hari untuk ${summary.remainingDays} hari tersisa`;
    }
  } else if (summary.monthStatus === "future") {
    const projectedDaily = Math.floor(
      Math.max(0, summary.remainingBudget) / Math.max(1, summary.daysInMonth)
    );
    dailyTitle = "Proyeksi Batas Aman/Hari";
    dailyText = `${formatRupiah(projectedDaily)}/hari (${summary.daysInMonth} hari di ${summary.monthLabel})`;
  } else {
    const avgDaily = Math.round(
      summary.totalExpenseThisMonth / Math.max(1, summary.daysInMonth)
    );
    dailyTitle = "Rata-rata Pengeluaran/Hari";
    dailyText = `${formatRupiah(avgDaily)}/hari sepanjang ${summary.monthLabel}`;
  }

  return (
    <section
      aria-label="Smart Insight Keuangan"
      className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 sm:px-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-colors"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            <Lightbulb className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
            <span
              className="inline-flex items-center gap-1 font-bold"
              style={{ color: "var(--accent-soft-text)" }}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Smart Insight:
            </span>
            {topCategory ? (
              <span className="text-slate-700 dark:text-slate-200">
                Pengeluaran terbesar di{" "}
                <strong className="font-bold text-slate-900 dark:text-white">
                  {topCategory.category}
                </strong>{" "}
                ({formatRupiah(topCategory.amount)} • {topCategory.percentage}%)
              </span>
            ) : (
              <span className="text-slate-600 dark:text-slate-300">
                Belum ada pengeluaran tercatat pada {summary.monthLabel}.
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm ${
            isWarning
              ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
              : "border-emerald-200 bg-emerald-50/90 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-300"
          }`}
        >
          {isWarning ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0" />
          )}
          <span>
            <strong className="font-semibold">{dailyTitle}:</strong>{" "}
            <span className="font-bold">{dailyText}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
