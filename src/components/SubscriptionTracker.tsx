"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Clock, Plus, Repeat, Trash2, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { SubscriptionItem } from "@/lib/types";

interface SubscriptionTrackerProps {
  subscriptions: SubscriptionItem[];
  onCreate: (payload: { name: string; amount: number; dueDay: number }) => Promise<void>;
  onTogglePaid: (id: string, nextIsPaid: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function SubscriptionTracker({
  subscriptions,
  onCreate,
  onTogglePaid,
  onDelete,
}: SubscriptionTrackerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDay, setDueDay] = useState("15");
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedAmount = Number(amount);
    const parsedDueDay = Number(dueDay);

    if (!trimmedName) {
      setError("Nama langganan wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Nominal tagihan harus lebih dari Rp 0.");
      return;
    }
    if (!Number.isInteger(parsedDueDay) || parsedDueDay < 1 || parsedDueDay > 31) {
      setError("Tanggal jatuh tempo harus antara 1 dan 31.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreate({
        name: trimmedName,
        amount: Math.round(parsedAmount),
        dueDay: parsedDueDay,
      });
      setName("");
      setAmount("");
      setDueDay("15");
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah langganan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (sub: SubscriptionItem) => {
    setTogglingId(sub.id);
    try {
      await onTogglePaid(sub.id, !sub.isPaid);
    } finally {
      setTogglingId(null);
    }
  };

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
      aria-label="Pelacak Langganan Bulanan"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Repeat className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Pelacak Langganan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tagihan rutin bulanan &amp; status bayar
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setError(null);
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60 print:hidden"
        >
          {showAddForm ? (
            <>
              <X className="h-3.5 w-3.5" />
              Tutup
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Tambah
            </>
          )}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-900/70 dark:bg-indigo-950/30 print:hidden"
        >
          <div>
            <label
              htmlFor="sub-name"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Nama Layanan
            </label>
            <input
              id="sub-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Netflix, Spotify, Internet, Gym"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="sub-amount"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Nominal / Bulan (Rp)
              </label>
              <input
                id="sub-amount"
                type="number"
                min={1}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="186000"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="sub-due-day"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Tgl Jatuh Tempo
              </label>
              <input
                id="sub-due-day"
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                required
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Menambahkan..." : "Simpan Langganan"}
          </button>
        </form>
      )}

      {subscriptions.length === 0 ? (
        <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Belum ada langganan
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Klik tombol Tambah untuk mencatat tagihan Netflix, Spotify, Internet, atau Gym.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {subscriptions.map((sub) => (
            <li
              key={sub.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-slate-700 dark:hover:bg-slate-800"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                    {sub.name}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <CalendarClock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                    Jatuh tempo tgl {sub.dueDay} tiap bulan
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {formatRupiah(sub.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(sub.id)}
                    disabled={deletingId === sub.id}
                    aria-label={`Hapus langganan ${sub.name}`}
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 print:hidden"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    sub.isPaid
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/80 dark:bg-amber-950/60 dark:text-amber-300"
                  }`}
                >
                  {sub.isPaid ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      Sudah Dibayar
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3" />
                      Belum Dibayar
                    </>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => handleToggle(sub)}
                  disabled={togglingId === sub.id}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition disabled:opacity-60 print:hidden ${
                    sub.isPaid
                      ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-700"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {togglingId === sub.id
                    ? "Memproses..."
                    : sub.isPaid
                      ? "Tandai Belum Dibayar"
                      : "Tandai Sudah Dibayar"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
