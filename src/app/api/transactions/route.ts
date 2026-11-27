import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  CATEGORIES,
  parseMonthKey,
  PAYMENT_METHODS,
  TRANSACTION_TYPES,
  type Category,
  type PaymentMethod,
  type TransactionType,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryParam = searchParams.get("category");
    const paymentMethodParam = searchParams.get("paymentMethod");
    const monthParam = searchParams.get("month");

    const where: Prisma.TransactionWhereInput = {};

    if (
      categoryParam &&
      categoryParam !== "ALL" &&
      CATEGORIES.includes(categoryParam as Category)
    ) {
      where.category = categoryParam;
    }

    if (
      paymentMethodParam &&
      paymentMethodParam !== "ALL" &&
      PAYMENT_METHODS.includes(paymentMethodParam as PaymentMethod)
    ) {
      where.paymentMethod = paymentMethodParam;
    }

    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const { startOfMonth, startOfNextMonth } = parseMonthKey(monthParam);
      where.date = {
        gte: startOfMonth,
        lt: startOfNextMonth,
      };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar transaksi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const amount = Number(body?.amount);
    const type = body?.type as TransactionType;
    const category = body?.category as Category;
    const rawPaymentMethod =
      typeof body?.paymentMethod === "string" ? body.paymentMethod.trim() : "Tunai";
    const paymentMethod = rawPaymentMethod as PaymentMethod;
    const dateInput = typeof body?.date === "string" ? body.date.trim() : "";

    if (!name) {
      return NextResponse.json({ error: "Nama transaksi wajib diisi." }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Nominal transaksi harus lebih dari 0." },
        { status: 400 }
      );
    }
    if (!TRANSACTION_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "Tipe transaksi harus Pemasukan atau Pengeluaran." },
        { status: 400 }
      );
    }
    if (!CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Kategori transaksi tidak valid." }, { status: 400 });
    }
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Metode pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const parsedDate = dateInput.includes("T")
      ? new Date(dateInput)
      : new Date(`${dateInput}T12:00:00`);

    if (!dateInput || Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Tanggal transaksi tidak valid." }, { status: 400 });
    }

    const created = await prisma.transaction.create({
      data: {
        name,
        amount: Math.round(amount),
        type,
        category,
        paymentMethod,
        date: parsedDate,
      },
    });

    return NextResponse.json({ transaction: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan transaksi baru." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get("month");

    const deletedCount = await prisma.$transaction(async (tx) => {
      if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
        const { startOfMonth, startOfNextMonth } = parseMonthKey(monthParam);
        const targetRows = await tx.transaction.findMany({
          where: {
            date: {
              gte: startOfMonth,
              lt: startOfNextMonth,
            },
          },
          select: { id: true },
        });
        const targetIds = targetRows.map((row) => row.id);

        if (targetIds.length > 0) {
          await tx.subscription.updateMany({
            where: { lastPaidTransactionId: { in: targetIds } },
            data: { lastPaidTransactionId: null },
          });
        }

        const result = await tx.transaction.deleteMany({
          where: {
            date: {
              gte: startOfMonth,
              lt: startOfNextMonth,
            },
          },
        });
        return result.count;
      }

      await tx.subscription.updateMany({
        where: { lastPaidTransactionId: { not: null } },
        data: { lastPaidTransactionId: null },
      });
      const result = await tx.transaction.deleteMany();
      return result.count;
    });

    return NextResponse.json({ success: true, deletedCount });
  } catch (error) {
    console.error("DELETE /api/transactions error:", error);
    return NextResponse.json(
      { error: "Gagal mereset riwayat transaksi." },
      { status: 500 }
    );
  }
}
