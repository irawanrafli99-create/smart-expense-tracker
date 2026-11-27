"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";
import {
  CATEGORIES,
  formatRupiah,
  getTodayInputValue,
  type Category,
  type TransactionType,
} from "@/lib/format";

interface TransactionFormProps {
  onCreate: (payload: {
    name: string;
    amount: number;
    type: TransactionType;
    category: Category;
    date: string;
  }) => Promise<void>;
}

export function TransactionForm({ onCreate }: TransactionFormProps) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [category, setCategory] = useState<Category>("Makan");
  const [date, setDate] = useState(getTodayInputValue);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedAmount = Number(amount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Nama transaksi wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Nominal harus lebih dari Rp 0.");
      return;
    }
    if (!date) {
      setError("Tanggal wajib dipilih.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreate({
        name: trimmedName,
        amount: Math.round(parsedAmount),
        type,
        category,
        date,
      });
      setName("");
      setAmount("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah transaksi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Form Tambah Transaksi"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <PlusCircle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Catat Transaksi Harian</h2>
          <p className="text-xs text-slate-500">Tambahkan pemasukan atau pengeluaran baru</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Tipe Transaksi
          </span>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setType("EXPENSE")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                type === "EXPENSE"
                  ? "bg-white text-rose-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType("INCOME")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                type === "INCOME"
                  ? "bg-white text-emerald-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pemasukan
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-name"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Nama Transaksi
          </label>
          <input
            id="tx-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Misal: Makan Siang, Ojek Online, Gaji"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-amount"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Nominal (Rp)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-bold text-slate-500">
                Rp
              </span>
              <input
                id="tx-amount"
                type="number"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="150000"
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>
            {Number.isFinite(parsedAmount) && parsedAmount > 0 && (
              <p className="mt-1 text-[11px] font-medium text-slate-500">
                {formatRupiah(parsedAmount)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="tx-date"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Tanggal
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-category"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Kategori
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? "Menyimpan..." : "Simpan Transaksi"}
        </button>
      </form>
    </section>
  );
}
