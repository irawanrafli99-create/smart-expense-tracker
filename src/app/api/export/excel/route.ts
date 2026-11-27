import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDashboardSummary } from "@/lib/dashboard";
import { buildFinanceWorkbookBuffer } from "@/lib/excel";
import {
  parseMonthKey,
  PAYMENT_METHODS,
  type Category,
  type PaymentMethod,
  type TransactionType,
} from "@/lib/format";
import type { TransactionItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get("month");
    const { monthKey, startOfMonth, startOfNextMonth } = parseMonthKey(monthParam);

    const [summary, rawTransactions] = await Promise.all([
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
    ]);

    const transactions: TransactionItem[] = rawTransactions.map((tx) => ({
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

    const workbookBytes = await buildFinanceWorkbookBuffer(summary, transactions);
    const filename = `Laporan-Keuangan-${monthKey}.xlsx`;

    return new NextResponse(Buffer.from(workbookBytes), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/export/excel error:", error);
    return NextResponse.json(
      { error: "Gagal membuat file laporan Excel." },
      { status: 500 }
    );
  }
}
