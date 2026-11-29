"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PlusCircle } from "lucide-react";
import {
  CATEGORIES,
  formatRupiah,
  getTodayInputValue,
  PAYMENT_METHODS,
  type Category,
  type PaymentMethod,
  type TransactionType,
} from "@/lib/format";

interface TransactionFormProps {
  onCreate: (payload: {
    name: string;
    amount: number;
    type: TransactionType;
    category: Category;
    paymentMethod: PaymentMethod;
    date: string;
  }) => Promise<void>;
}

const NOMINAL_PRESETS = [
  { label: "+10rb", value: 10000 },
  { label: "+25rb", value: 25000 },
  { label: "+50rb", value: 50000 },
  { label: "+100rb", value: 100000 },
] as const;

export function TransactionForm({ onCreate }: TransactionFormProps) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [category, setCategory] = useState<Category>("Makan");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Tunai");
  const [date, setDate] = useState(getTodayInputValue);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parsedAmount = Number(amount);

  const handleAddPreset = (increment: number) => {
    const current = Number(amount);
    const base = Number.isFinite(current) && current > 0 ? Math.round(current) : 0;
    setAmount(String(base + increment));
  };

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
        paymentMethod,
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
    <motion.section
      aria-label="Form Tambah Transaksi"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900 print:hidden"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <PlusCircle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Catat Transaksi Harian
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tambahkan pemasukan atau pengeluaran baru
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tipe Transaksi
          </span>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setType("EXPENSE")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                type === "EXPENSE"
                  ? "bg-white text-rose-600 shadow-sm dark:bg-slate-900 dark:text-rose-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType("INCOME")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                type === "INCOME"
                  ? "bg-white text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              Pemasukan
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-name"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Nama Transaksi
          </label>
          <input
            id="tx-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Misal: Makan Siang, Ojek Online, Gaji"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-amount"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Nominal (Rp)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-bold text-slate-500 dark:text-slate-400">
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
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                required
              />
            </div>
            {Number.isFinite(parsedAmount) && parsedAmount > 0 && (
              <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {formatRupiah(parsedAmount)}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Preset nominal cepat">
              {NOMINAL_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => handleAddPreset(preset.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-date"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Tanggal
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-category"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Kategori
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tx-payment-method"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Metode Pembayaran
            </label>
            <select
              id="tx-payment-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <AnimatePresence mode="wait">
            <motion.p
              key={error}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {error}
            </motion.p>
          </AnimatePresence>
        )}

        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={{ scale: submitting ? 1 : 1.02 }}
          whileTap={{ scale: submitting ? 1 : 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="accent-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-slate-900"
        >
          <PlusCircle className="h-4 w-4" />
          {submitting ? "Menyimpan..." : "Simpan Transaksi"}
        </motion.button>
      </form>
    </motion.section>
  );
}
