import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDashboardSummary } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get("month");
    const payload = await getDashboardSummary(monthParam);
    return NextResponse.json(payload);
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "Gagal memuat ringkasan dashboard." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const rawBudget = Number(body?.monthlyBudget);

    if (!Number.isFinite(rawBudget) || rawBudget < 0) {
      return NextResponse.json(
        { error: "Nominal anggaran bulanan harus berupa angka >= 0." },
        { status: 400 }
      );
    }

    const updated = await prisma.budgetConfig.upsert({
      where: { id: "default" },
      update: { monthlyBudget: Math.round(rawBudget) },
      create: { id: "default", monthlyBudget: Math.round(rawBudget) },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/dashboard error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui anggaran bulanan." },
      { status: 500 }
    );
  }
}
