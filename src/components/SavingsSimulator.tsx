"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { formatRupiah } from "@/lib/format";

export function SavingsSimulator() {
  const [dailySaving, setDailySaving] = useState<number>(25000);

  const monthlyProjection = dailySaving * 30;
  const yearlyProjection = dailySaving * 365;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      aria-label="Widget Simulasi Hemat"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 print:hidden"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent-primary)",
            }}
          >
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Simulasi Hemat
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Proyeksi tabungan dari penghematan harian
            </p>
          </div>
        </div>

        <span
          className="rounded-full border px-2.5 py-1 text-xs font-bold"
          style={{
            backgroundColor: "var(--accent-soft)",
            borderColor: "var(--accent-soft-border)",
            color: "var(--accent-soft-text)",
          }}
        >
          {formatRupiah(dailySaving)}/hari
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
          <label htmlFor="savings-daily-slider">Target Hemat Harian</label>
          <span className="text-slate-400 dark:text-slate-500">
            Rp 5.000 – Rp 100.000
          </span>
        </div>

        <input
          id="savings-daily-slider"
          type="range"
          min={5000}
          max={100000}
          step={5000}
          value={dailySaving}
          onChange={(e) => setDailySaving(Number(e.target.value))}
          className="accent-range h-2 w-full cursor-pointer rounded-lg bg-slate-200 dark:bg-slate-700"
        />

        <div className="flex justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500">
          <span>Rp 5.000</span>
          <span>Rp 50.000</span>
          <span>Rp 100.000</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            1 Bulan (30 Hari)
          </p>
          <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-slate-100 sm:text-lg">
            {formatRupiah(monthlyProjection)}
          </p>
        </div>

        <div
          className="rounded-xl border p-3"
          style={{
            backgroundColor: "var(--accent-soft)",
            borderColor: "var(--accent-soft-border)",
          }}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--accent-soft-text)" }}
          >
            1 Tahun (365 Hari)
          </p>
          <p
            className="mt-1 text-base font-extrabold sm:text-lg"
            style={{ color: "var(--accent-primary)" }}
          >
            {formatRupiah(yearlyProjection)}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
