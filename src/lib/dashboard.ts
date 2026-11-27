import { prisma } from "./prisma";
import { CATEGORIES, CATEGORY_COLORS, getMonthKey, parseMonthKey } from "./format";
import type { CategoryBreakdownItem, DashboardSummary, MonthStatus } from "./types";

/**
 * Computes the target month's dashboard summary metrics, insight metadata, and category breakdown.
 */
export async function getDashboardSummary(monthParam?: string | null): Promise<DashboardSummary> {
  const now = new Date();
  const currentMonthKey = getMonthKey(now);
  const { monthKey, startOfMonth, startOfNextMonth, daysInMonth, monthLabel } =
    parseMonthKey(monthParam);

  let monthStatus: MonthStatus = "current";
  let remainingDays = Math.max(1, daysInMonth - now.getDate() + 1);
  if (monthKey < currentMonthKey) {
    monthStatus = "past";
    remainingDays = 0;
  } else if (monthKey > currentMonthKey) {
    monthStatus = "future";
    remainingDays = daysInMonth;
  }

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

  return {
    monthKey,
    monthLabel,
    daysInMonth,
    remainingDays,
    monthStatus,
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
