"use client";

import { CalendarDays, SlidersHorizontal, Wallet } from "lucide-react";

interface NavbarProps {
  monthLabel: string;
  onOpenBudgetModal: () => void;
}

export function Navbar({ monthLabel, onOpenBudgetModal }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-200">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Smart Expense &amp; Subscription Tracker
            </h1>
            <p className="text-xs text-slate-500">
              Kelola arus kas harian &amp; tagihan rutin dalam satu dashboard
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <CalendarDays className="h-3.5 w-3.5 text-indigo-600" />
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={onOpenBudgetModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Atur Anggaran
          </button>
        </div>
      </div>
    </header>
  );
}
