"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CreditCard,
  FileSpreadsheet,
  Filter,
  History,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_COLORS,
  formatDateId,
  formatRupiah,
  PAYMENT_METHODS,
  type Category,
  type PaymentMethod,
} from "@/lib/format";
import type { TransactionItem } from "@/lib/types";

interface TransactionListProps {
  transactions: TransactionItem[];
  activeMonth: string;
  monthLabel: string;
  selectedCategory: "ALL" | Category;
  selectedPaymentMethod: "ALL" | PaymentMethod;
  onSelectCategory: (category: "ALL" | Category) => void;
  onSelectPaymentMethod: (paymentMethod: "ALL" | PaymentMethod) => void;
  onDelete: (id: string) => Promise<void>;
  onOpenResetModal: () => void;
  loadingFilter?: boolean;
}

export function TransactionList({
  transactions,
  activeMonth,
  monthLabel,
  selectedCategory,
  selectedPaymentMethod,
  onSelectCategory,
  onSelectPaymentMethod,
  onDelete,
  onOpenResetModal,
  loadingFilter = false,
}: TransactionListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    setExportMessage(null);
    try {
      const res = await fetch(
        `/api/export/excel?month=${encodeURIComponent(activeMonth)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Gagal mengekspor laporan Excel.");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Laporan-Keuangan-${activeMonth}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportMessage(
        err instanceof Error ? err.message : "Gagal mengekspor laporan Excel."
      );
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.section
      aria-label="Daftar Riwayat Transaksi"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 print:border-slate-300 print:bg-white"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
            <History className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 print:text-slate-900">
              Riwayat Transaksi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
              {monthLabel} • Menampilkan {transactions.length} transaksi{" "}
              {selectedCategory === "ALL" ? "semua kategori" : `kategori ${selectedCategory}`}
              {selectedPaymentMethod !== "ALL" ? ` • ${selectedPaymentMethod}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60 dark:focus:ring-offset-slate-900"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {exporting ? "Menyiapkan..." : "Export Excel (.xlsx)"}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:focus:ring-offset-slate-900"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak / PDF
          </button>
          <button
            type="button"
            onClick={onOpenResetModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/50 dark:focus:ring-offset-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Data
          </button>
        </div>
      </div>

      {exportMessage && (
        <p className="mb-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 print:hidden">
          {exportMessage}
        </p>
      )}

      {/* Category Pills + Payment Method Filter */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
        <div
          role="tablist"
          aria-label="Filter kategori transaksi"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            onClick={() => onSelectCategory("ALL")}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              selectedCategory === "ALL"
                ? "text-white shadow-sm"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
            style={
              selectedCategory === "ALL"
                ? {
                    backgroundColor: "var(--accent-primary)",
                    borderColor: "var(--accent-primary)",
                  }
                : undefined
            }
          >
            Semua
          </button>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "text-white shadow-sm"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
                style={
                  active
                    ? {
                        backgroundColor: "var(--accent-primary)",
                        borderColor: "var(--accent-primary)",
                      }
                    : undefined
                }
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <select
            aria-label="Filter metode pembayaran"
            value={selectedPaymentMethod}
            onChange={(e) =>
              onSelectPaymentMethod(e.target.value as "ALL" | PaymentMethod)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Metode</option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingFilter ? (
        <div className="space-y-2.5 py-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Tidak ada transaksi ditemukan
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {selectedCategory === "ALL" && selectedPaymentMethod === "ALL"
              ? `Belum ada catatan transaksi pada ${monthLabel}.`
              : `Belum ada transaksi sesuai filter pada ${monthLabel}.`}
          </p>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.ul
            key="tx-list"
            className="divide-y divide-slate-100 dark:divide-slate-800"
          >
            {transactions.map((tx, index) => {
              const catStyle = CATEGORY_COLORS[tx.category] ?? CATEGORY_COLORS.Lainnya;
              const isIncome = tx.type === "INCOME";
              return (
                <motion.li
                  key={tx.id}
                  layout
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24, scale: 0.95 }}
                  transition={{
                    duration: 0.28,
                    ease: "easeOut",
                    delay: index * 0.04,
                    layout: { type: "spring", stiffness: 350, damping: 30 },
                  }}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100 print:text-slate-900">
                        {tx.name}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${catStyle.badgeBg} ${catStyle.badgeText}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${catStyle.dot}`} />
                        {tx.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <CreditCard className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                        {tx.paymentMethod}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 print:text-slate-600">
                      {formatDateId(tx.date)} • {isIncome ? "Pemasukan" : "Pengeluaran"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`whitespace-nowrap text-sm font-bold ${
                        isIncome
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {isIncome ? "+" : "-"} {formatRupiah(tx.amount)}
                    </span>
                    <motion.button
                      type="button"
                      onClick={() => handleDelete(tx.id)}
                      disabled={deletingId === tx.id}
                      aria-label={`Hapus transaksi ${tx.name}`}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 print:hidden"
                    >
                      <Trash2 className="h-4 w-4" />
                    </motion.button>
                  </div>
                </motion.li>
              );
            })}
          </motion.ul>
        </AnimatePresence>
      )}
    </motion.section>
  );
}
