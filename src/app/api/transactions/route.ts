import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, TRANSACTION_TYPES, type Category, type TransactionType } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryParam = searchParams.get("category");

    const where =
      categoryParam && categoryParam !== "ALL" && CATEGORIES.includes(categoryParam as Category)
        ? { category: categoryParam }
        : undefined;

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
