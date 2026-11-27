"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmResetModalProps {
  isOpen: boolean;
  monthLabel: string;
  onClose: () => void;
  onConfirm: (scope: "month" | "all") => Promise<void>;
}

export function ConfirmResetModal({
  isOpen,
  monthLabel,
  onClose,
  onConfirm,
}: ConfirmResetModalProps) {
  const [scope, setScope] = useState<"month" | "all">("all");
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setScope("all");
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setResetting(true);
    setError(null);
    try {
      await onConfirm(scope);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mereset data transaksi.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm dark:bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="reset-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg"
              >
                Yakin hapus semua transaksi?
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal konfirmasi"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Pilih Cakupan Penghapusan
          </p>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
              scope === "all"
                ? "border-rose-400 bg-rose-50/70 dark:border-rose-700 dark:bg-rose-950/40"
                : "border-slate-200 bg-slate-50/60 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
            }`}
          >
            <input
              type="radio"
              name="reset-scope"
              value="all"
              checked={scope === "all"}
              onChange={() => setScope("all")}
              className="mt-0.5 accent-rose-600"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Hapus semua transaksi (semua bulan)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Membersihkan seluruh data transaksi contoh maupun pribadi agar mulai dari nol.
              </p>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
              scope === "month"
                ? "border-rose-400 bg-rose-50/70 dark:border-rose-700 dark:bg-rose-950/40"
                : "border-slate-200 bg-slate-50/60 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
            }`}
          >
            <input
              type="radio"
              name="reset-scope"
              value="month"
              checked={scope === "month"}
              onChange={() => setScope("month")}
              className="mt-0.5 accent-rose-600"
            />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Hapus transaksi bulan {monthLabel} saja
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hanya menghapus transaksi pada bulan yang sedang aktif; bulan lain tetap aman.
              </p>
            </div>
          </label>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Tips: Jika hanya ingin menghapus satu transaksi tertentu, gunakan ikon tempat sampah di setiap baris riwayat transaksi.
          </p>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={resetting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={resetting}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resetting ? "Menghapus..." : "Ya, Hapus Semua"}
          </button>
        </div>
      </div>
    </div>
  );
}
