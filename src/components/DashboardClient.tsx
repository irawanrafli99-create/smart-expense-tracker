"use client";

import { useState, useCallback } from "react";
import { motion } from "motion/react";
import { Navbar } from "./Navbar";
import { SummaryCards } from "./SummaryCards";
import { SmartInsightBanner } from "./SmartInsightBanner";
import { CategoryChart } from "./CategoryChart";
import { TransactionForm } from "./TransactionForm";
import { TransactionList } from "./TransactionList";
import { SubscriptionTracker } from "./SubscriptionTracker";
import { SavingsSimulator } from "./SavingsSimulator";
import { BudgetModal } from "./BudgetModal";
import { ConfirmResetModal } from "./ConfirmResetModal";
import {
  shiftMonthKey,
  type Category,
  type PaymentMethod,
  type TransactionType,
} from "@/lib/format";
import type { DashboardSummary, SubscriptionItem, TransactionItem } from "@/lib/types";

interface DashboardClientProps {
  initialSummary: DashboardSummary;
  initialTransactions: TransactionItem[];
  initialSubscriptions: SubscriptionItem[];
}

export function DashboardClient({
  initialSummary,
  initialTransactions,
  initialSubscriptions,
}: DashboardClientProps) {
  const [activeMonth, setActiveMonth] = useState<string>(initialSummary.monthKey);
  const [summary, setSummary] = useState<DashboardSummary>(initialSummary);
  const [transactions, setTransactions] = useState<TransactionItem[]>(initialTransactions);
  const [subscriptions, setSubscriptions] =
    useState<SubscriptionItem[]>(initialSubscriptions);
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | Category>("ALL");
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<"ALL" | PaymentMethod>("ALL");
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const refreshSummary = useCallback(async (monthKey: string) => {
    const res = await fetch(`/api/dashboard?month=${encodeURIComponent(monthKey)}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Gagal memuat ringkasan.");
    const data: DashboardSummary = await res.json();
    setSummary(data);
  }, []);

  const refreshTransactions = useCallback(
    async (
      monthKey: string,
      category: "ALL" | Category,
      paymentMethod: "ALL" | PaymentMethod
    ) => {
      const params = new URLSearchParams({ month: monthKey });
      if (category !== "ALL") {
        params.set("category", category);
      }
      if (paymentMethod !== "ALL") {
        params.set("paymentMethod", paymentMethod);
      }
      const res = await fetch(`/api/transactions?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Gagal memuat transaksi.");
      const data = await res.json();
      setTransactions(data.transactions ?? []);
    },
    []
  );

  const refreshSubscriptions = useCallback(async () => {
    const res = await fetch("/api/subscriptions", { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal memuat langganan.");
    const data = await res.json();
    setSubscriptions(data.subscriptions ?? []);
  }, []);

  const handleChangeMonth = async (delta: number) => {
    const nextMonth = shiftMonthKey(activeMonth, delta);
    setActiveMonth(nextMonth);
    setLoadingMonth(true);
    setLoadingFilter(true);
    try {
      await Promise.all([
        refreshSummary(nextMonth),
        refreshTransactions(nextMonth, selectedCategory, selectedPaymentMethod),
      ]);
    } finally {
      setLoadingMonth(false);
      setLoadingFilter(false);
    }
  };

  const handleSelectCategory = async (category: "ALL" | Category) => {
    setSelectedCategory(category);
    setLoadingFilter(true);
    try {
      await refreshTransactions(activeMonth, category, selectedPaymentMethod);
    } finally {
      setLoadingFilter(false);
    }
  };

  const handleSelectPaymentMethod = async (paymentMethod: "ALL" | PaymentMethod) => {
    setSelectedPaymentMethod(paymentMethod);
    setLoadingFilter(true);
    try {
      await refreshTransactions(activeMonth, selectedCategory, paymentMethod);
    } finally {
      setLoadingFilter(false);
    }
  };

  const handleSaveBudget = async (newBudget: number) => {
    const res = await fetch("/api/dashboard", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monthlyBudget: newBudget }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal memperbarui anggaran.");
    }
    await refreshSummary(activeMonth);
  };

  const handleCreateTransaction = async (payload: {
    name: string;
    amount: number;
    type: TransactionType;
    category: Category;
    paymentMethod: PaymentMethod;
    date: string;
  }) => {
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal menyimpan transaksi.");
    }
    const txMonth = payload.date.slice(0, 7);
    const targetMonth = /^\d{4}-\d{2}$/.test(txMonth) ? txMonth : activeMonth;
    if (targetMonth !== activeMonth) {
      setActiveMonth(targetMonth);
    }
    await Promise.all([
      refreshSummary(targetMonth),
      refreshTransactions(targetMonth, selectedCategory, selectedPaymentMethod),
    ]);
  };

  const handleDeleteTransaction = async (id: string) => {
    const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Gagal menghapus transaksi.");
    await Promise.all([
      refreshSummary(activeMonth),
      refreshTransactions(activeMonth, selectedCategory, selectedPaymentMethod),
    ]);
  };

  const handleResetTransactions = async (scope: "month" | "all") => {
    const query =
      scope === "month" ? `?month=${encodeURIComponent(activeMonth)}` : "";
    const res = await fetch(`/api/transactions${query}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal menghapus transaksi.");
    }
    await Promise.all([
      refreshSummary(activeMonth),
      refreshTransactions(activeMonth, selectedCategory, selectedPaymentMethod),
    ]);
  };

  const handleCreateSubscription = async (payload: {
    name: string;
    amount: number;
    dueDay: number;
  }) => {
    const res = await fetch("/api/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Gagal menambah langganan.");
    }
    await Promise.all([refreshSummary(activeMonth), refreshSubscriptions()]);
  };

  const handleToggleSubscription = async (id: string, nextIsPaid: boolean) => {
    const res = await fetch(`/api/subscriptions/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPaid: nextIsPaid }),
    });
    if (!res.ok) throw new Error("Gagal memperbarui status langganan.");
    await Promise.all([
      refreshSummary(activeMonth),
      refreshSubscriptions(),
      refreshTransactions(activeMonth, selectedCategory, selectedPaymentMethod),
    ]);
  };

  const handleDeleteSubscription = async (id: string) => {
    const res = await fetch(`/api/subscriptions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Gagal menghapus langganan.");
    await Promise.all([refreshSummary(activeMonth), refreshSubscriptions()]);
  };

  return (
    <div className="min-h-screen bg-slate-50 transition-colors dark:bg-slate-950 print:bg-white">
      <Navbar
        monthLabel={summary.monthLabel}
        onPrevMonth={() => handleChangeMonth(-1)}
        onNextMonth={() => handleChangeMonth(1)}
        loadingMonth={loadingMonth}
        onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:space-y-4 print:px-0 print:py-4">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <SummaryCards
            summary={summary}
            onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: 0.08 }}
        >
          <SmartInsightBanner summary={summary} />
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:block print:space-y-4">
          <div className="space-y-6 lg:col-span-7 print:space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut", delay: 0.14 }}
            >
              <CategoryChart
                breakdown={summary.categoryBreakdown}
                totalExpense={summary.totalExpenseThisMonth}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
              />
            </motion.div>
            <TransactionList
              transactions={transactions}
              activeMonth={activeMonth}
              monthLabel={summary.monthLabel}
              selectedCategory={selectedCategory}
              selectedPaymentMethod={selectedPaymentMethod}
              onSelectCategory={handleSelectCategory}
              onSelectPaymentMethod={handleSelectPaymentMethod}
              onDelete={handleDeleteTransaction}
              onOpenResetModal={() => setIsResetModalOpen(true)}
              loadingFilter={loadingFilter}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <TransactionForm onCreate={handleCreateTransaction} />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut", delay: 0.22 }}
            >
              <SubscriptionTracker
                subscriptions={subscriptions}
                onCreate={handleCreateSubscription}
                onTogglePaid={handleToggleSubscription}
                onDelete={handleDeleteSubscription}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
            >
              <SavingsSimulator />
            </motion.div>
          </div>
        </div>
      </main>

      <BudgetModal
        isOpen={isBudgetModalOpen}
        currentBudget={summary.monthlyBudget}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
      />

      <ConfirmResetModal
        isOpen={isResetModalOpen}
        monthLabel={summary.monthLabel}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetTransactions}
      />
    </div>
  );
}
