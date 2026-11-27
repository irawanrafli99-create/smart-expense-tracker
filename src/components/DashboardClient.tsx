"use client";

import { useState, useCallback } from "react";
import { Navbar } from "./Navbar";
import { SummaryCards } from "./SummaryCards";
import { CategoryChart } from "./CategoryChart";
import { TransactionForm } from "./TransactionForm";
import { TransactionList } from "./TransactionList";
import { SubscriptionTracker } from "./SubscriptionTracker";
import { BudgetModal } from "./BudgetModal";
import type { Category, TransactionType } from "@/lib/format";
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
  const [summary, setSummary] = useState<DashboardSummary>(initialSummary);
  const [transactions, setTransactions] = useState<TransactionItem[]>(initialTransactions);
  const [subscriptions, setSubscriptions] =
    useState<SubscriptionItem[]>(initialSubscriptions);
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | Category>("ALL");
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  const refreshSummary = useCallback(async () => {
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal memuat ringkasan.");
    const data: DashboardSummary = await res.json();
    setSummary(data);
  }, []);

  const refreshTransactions = useCallback(async (category: "ALL" | Category) => {
    const query = category === "ALL" ? "" : `?category=${encodeURIComponent(category)}`;
    const res = await fetch(`/api/transactions${query}`, { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal memuat transaksi.");
    const data = await res.json();
    setTransactions(data.transactions ?? []);
  }, []);

  const refreshSubscriptions = useCallback(async () => {
    const res = await fetch("/api/subscriptions", { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal memuat langganan.");
    const data = await res.json();
    setSubscriptions(data.subscriptions ?? []);
  }, []);

  const handleSelectCategory = async (category: "ALL" | Category) => {
    setSelectedCategory(category);
    setLoadingFilter(true);
    try {
      await refreshTransactions(category);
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
    await refreshSummary();
  };

  const handleCreateTransaction = async (payload: {
    name: string;
    amount: number;
    type: TransactionType;
    category: Category;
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
    await Promise.all([refreshSummary(), refreshTransactions(selectedCategory)]);
  };

  const handleDeleteTransaction = async (id: string) => {
    const res = await fetch(`/api/transactions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Gagal menghapus transaksi.");
    await Promise.all([refreshSummary(), refreshTransactions(selectedCategory)]);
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
    await Promise.all([refreshSummary(), refreshSubscriptions()]);
  };

  const handleToggleSubscription = async (id: string, nextIsPaid: boolean) => {
    const res = await fetch(`/api/subscriptions/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPaid: nextIsPaid }),
    });
    if (!res.ok) throw new Error("Gagal memperbarui status langganan.");
    await Promise.all([refreshSummary(), refreshSubscriptions()]);
  };

  const handleDeleteSubscription = async (id: string) => {
    const res = await fetch(`/api/subscriptions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Gagal menghapus langganan.");
    await Promise.all([refreshSummary(), refreshSubscriptions()]);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        monthLabel={summary.monthLabel}
        onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <SummaryCards
          summary={summary}
          onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <CategoryChart
              breakdown={summary.categoryBreakdown}
              totalExpense={summary.totalExpenseThisMonth}
            />
            <TransactionList
              transactions={transactions}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              onDelete={handleDeleteTransaction}
              loadingFilter={loadingFilter}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <TransactionForm onCreate={handleCreateTransaction} />
            <SubscriptionTracker
              subscriptions={subscriptions}
              onCreate={handleCreateSubscription}
              onTogglePaid={handleToggleSubscription}
              onDelete={handleDeleteSubscription}
            />
          </div>
        </div>
      </main>

      <BudgetModal
        isOpen={isBudgetModalOpen}
        currentBudget={summary.monthlyBudget}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
      />
    </div>
  );
}
