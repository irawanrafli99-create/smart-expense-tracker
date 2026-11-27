import { prisma } from "@/lib/prisma";
import { getDashboardSummary } from "@/lib/dashboard";
import type { Category, TransactionType } from "@/lib/format";
import type { SubscriptionItem, TransactionItem } from "@/lib/types";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [initialSummary, allTransactions, subscriptions] = await Promise.all([
    getDashboardSummary(),
    prisma.transaction.findMany({
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    }),
    prisma.subscription.findMany({
      orderBy: [{ dueDay: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const initialTransactions: TransactionItem[] = allTransactions.map((tx) => ({
    id: tx.id,
    name: tx.name,
    amount: tx.amount,
    type: tx.type as TransactionType,
    category: tx.category as Category,
    date: tx.date.toISOString(),
    createdAt: tx.createdAt.toISOString(),
  }));

  const initialSubscriptions: SubscriptionItem[] = subscriptions.map((sub) => ({
    id: sub.id,
    name: sub.name,
    amount: sub.amount,
    dueDay: sub.dueDay,
    isPaid: sub.isPaid,
    lastPaidMonth: sub.lastPaidMonth,
    createdAt: sub.createdAt.toISOString(),
  }));

  return (
    <DashboardClient
      initialSummary={initialSummary}
      initialTransactions={initialTransactions}
      initialSubscriptions={initialSubscriptions}
    />
  );
}
