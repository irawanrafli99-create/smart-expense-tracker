"use client";

import { useState } from "react";
import { Filter, History, Trash2 } from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_COLORS,
  formatDateId,
  formatRupiah,
  type Category,
} from "@/lib/format";
import type { TransactionItem } from "@/lib/types";

interface TransactionListProps {
  transactions: TransactionItem[];
  selectedCategory: "ALL" | Category;
  onSelectCategory: (category: "ALL" | Category) => void;
  onDelete: (id: string) => Promise<void>;
  loadingFilter?: boolean;
}

export function TransactionList({
  transactions,
  selectedCategory,
  onSelectCategory,
  onDelete,
  loadingFilter = false,
}: TransactionListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-label="Daftar Riwayat Transaksi"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <History className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Riwayat Transaksi</h2>
            <p className="text-xs text-slate-500">
              Menampilkan {transactions.length} transaksi{" "}
              {selectedCategory === "ALL" ? "semua kategori" : `kategori ${selectedCategory}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Filter className="h-3.5 w-3.5" />
          Filter Kategori
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter kategori transaksi"
        className="mb-4 flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          onClick={() => onSelectCategory("ALL")}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
            selectedCategory === "ALL"
              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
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
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {loadingFilter ? (
        <div className="space-y-2.5 py-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Tidak ada transaksi ditemukan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {selectedCategory === "ALL"
              ? "Mulai catat pemasukan atau pengeluaran pertama Anda."
              : `Belum ada transaksi pada kategori ${selectedCategory}.`}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {transactions.map((tx) => {
            const catStyle = CATEGORY_COLORS[tx.category] ?? CATEGORY_COLORS.Lainnya;
            const isIncome = tx.type === "INCOME";
            return (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {tx.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${catStyle.badgeBg} ${catStyle.badgeText}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${catStyle.dot}`} />
                      {tx.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatDateId(tx.date)} • {isIncome ? "Pemasukan" : "Pengeluaran"}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`whitespace-nowrap text-sm font-bold ${
                      isIncome ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {isIncome ? "+" : "-"} {formatRupiah(tx.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(tx.id)}
                    disabled={deletingId === tx.id}
                    aria-label={`Hapus transaksi ${tx.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
