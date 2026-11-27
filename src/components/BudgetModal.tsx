"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface BudgetModalProps {
  isOpen: boolean;
  currentBudget: number;
  onClose: () => void;
  onSave: (newBudget: number) => Promise<void>;
}

const PRESET_BUDGETS = [3000000, 5000000, 7500000, 10000000];

export function BudgetModal({
  isOpen,
  currentBudget,
  onClose,
  onSave,
}: BudgetModalProps) {
  const [budgetInput, setBudgetInput] = useState(String(currentBudget));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setBudgetInput(String(currentBudget));
      setError(null);
    }
  }, [isOpen, currentBudget]);

  if (!isOpen) return null;

  const parsedValue = Number(budgetInput);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedValue) || parsedValue < 0) {
      setError("Masukkan nominal anggaran yang valid (minimal Rp 0).");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(Math.round(parsedValue));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan anggaran.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm dark:bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2
              id="budget-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Atur Anggaran Bulanan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Batas pengeluaran bulanan digunakan untuk menghitung sisa anggaran.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="monthly-budget-input"
              className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Nominal Anggaran (Rp)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
                Rp
              </span>
              <input
                id="monthly-budget-input"
                type="number"
                min={0}
                step={1}
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                required
              />
            </div>
            {Number.isFinite(parsedValue) && parsedValue >= 0 && (
              <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Pratinjau:{" "}
                <span className="text-slate-800 dark:text-slate-200">
                  {formatRupiah(parsedValue)}
                </span>
              </p>
            )}
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Pilihan Cepat
            </span>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_BUDGETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setBudgetInput(String(preset))}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
                >
                  {formatRupiah(preset)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Anggaran"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
