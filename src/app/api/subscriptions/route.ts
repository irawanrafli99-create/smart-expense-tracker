import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMonthKey } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const subscriptions = await prisma.subscription.findMany({
      orderBy: [{ dueDay: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({ subscriptions });
  } catch (error) {
    console.error("GET /api/subscriptions error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar langganan." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const amount = Number(body?.amount);
    const dueDay = Number(body?.dueDay);
    const isPaid = Boolean(body?.isPaid);

    if (!name) {
      return NextResponse.json({ error: "Nama langganan wajib diisi." }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Nominal tagihan harus lebih dari 0." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      return NextResponse.json(
        { error: "Tanggal jatuh tempo harus antara 1 sampai 31." },
        { status: 400 }
      );
    }

    const created = await prisma.subscription.create({
      data: {
        name,
        amount: Math.round(amount),
        dueDay,
        isPaid,
        lastPaidMonth: isPaid ? getMonthKey() : null,
      },
    });

    return NextResponse.json({ subscription: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/subscriptions error:", error);
    return NextResponse.json(
      { error: "Gagal menambah langganan baru." },
      { status: 500 }
    );
  }
}
