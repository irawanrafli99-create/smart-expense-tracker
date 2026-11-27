import type { Category, TransactionType } from "./format";

export interface TransactionItem {
  id: string;
  name: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string;
  createdAt: string;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  isPaid: boolean;
  lastPaidMonth: string | null;
  createdAt: string;
}

export interface CategoryBreakdownItem {
  category: Category;
  amount: number;
  percentage: number;
  color: string;
}

export interface DashboardSummary {
  monthLabel: string;
  monthlyBudget: number;
  totalExpenseThisMonth: number;
  totalIncomeThisMonth: number;
  remainingBudget: number;
  totalSubscriptionMonthly: number;
  unpaidSubscriptionTotal: number;
  paidSubscriptionCount: number;
  totalSubscriptionCount: number;
  categoryBreakdown: CategoryBreakdownItem[];
}
