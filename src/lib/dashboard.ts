import { prisma } from "./prisma";
import { CATEGORIES, CATEGORY_COLORS } from "./format";
import type { CategoryBreakdownItem, DashboardSummary } from "./types";

/**
 * Computes the current month's dashboard summary metrics and category breakdown.
 */
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);

  const [budgetConfig, monthTransactions, subscriptions] = await Promise.all([
    prisma.budgetConfig.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default", monthlyBudget: 5000000 },
    }),
    prisma.transaction.findMany({
      where: {
        date: {
          gte: startOfMonth,
          lt: startOfNextMonth,
        },
      },
    }),
    prisma.subscription.findMany(),
  ]);

  let totalExpenseThisMonth = 0;
  let totalIncomeThisMonth = 0;
  const categoryTotals: Record<string, number> = {};
  for (const cat of CATEGORIES) {
    categoryTotals[cat] = 0;
  }

  for (const tx of monthTransactions) {
    if (tx.type === "INCOME") {
      totalIncomeThisMonth += tx.amount;
    } else {
      totalExpenseThisMonth += tx.amount;
      if (tx.category in categoryTotals) {
        categoryTotals[tx.category] += tx.amount;
      } else {
        categoryTotals["Lainnya"] += tx.amount;
      }
    }
  }

  const categoryBreakdown: CategoryBreakdownItem[] = CATEGORIES.map((cat) => {
    const amount = categoryTotals[cat] ?? 0;
    const percentage =
      totalExpenseThisMonth > 0
        ? Math.round((amount / totalExpenseThisMonth) * 1000) / 10
        : 0;
    return {
      category: cat,
      amount,
      percentage,
      color: CATEGORY_COLORS[cat].hex,
    };
  }).sort((a, b) => b.amount - a.amount);

  const totalSubscriptionMonthly = subscriptions.reduce((sum, sub) => sum + sub.amount, 0);
  const unpaidSubscriptionTotal = subscriptions
    .filter((sub) => !sub.isPaid)
    .reduce((sum, sub) => sum + sub.amount, 0);
  const paidSubscriptionCount = subscriptions.filter((sub) => sub.isPaid).length;

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(now);

  return {
    monthLabel,
    monthlyBudget: budgetConfig.monthlyBudget,
    totalExpenseThisMonth,
    totalIncomeThisMonth,
    remainingBudget: budgetConfig.monthlyBudget - totalExpenseThisMonth,
    totalSubscriptionMonthly,
    unpaidSubscriptionTotal,
    paidSubscriptionCount,
    totalSubscriptionCount: subscriptions.length,
    categoryBreakdown,
  };
}
