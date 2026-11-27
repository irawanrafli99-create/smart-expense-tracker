import { prisma } from "@/lib/prisma";
import { getDashboardSummary } from "@/lib/dashboard";
import {
  parseMonthKey,
  PAYMENT_METHODS,
  type Category,
  type PaymentMethod,
  type TransactionType,
} from "@/lib/format";
import type { SubscriptionItem, TransactionItem } from "@/lib/types";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { monthKey, startOfMonth, startOfNextMonth } = parseMonthKey();

  const [initialSummary, monthTransactions, subscriptions] = await Promise.all([
    getDashboardSummary(monthKey),
    prisma.transaction.findMany({
      where: {
        date: {
          gte: startOfMonth,
          lt: startOfNextMonth,
        },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    }),
    prisma.subscription.findMany({
      orderBy: [{ dueDay: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const initialTransactions: TransactionItem[] = monthTransactions.map((tx) => ({
    id: tx.id,
    name: tx.name,
    amount: tx.amount,
    type: tx.type as TransactionType,
    category: tx.category as Category,
    paymentMethod: PAYMENT_METHODS.includes(tx.paymentMethod as PaymentMethod)
      ? (tx.paymentMethod as PaymentMethod)
      : "Tunai",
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
