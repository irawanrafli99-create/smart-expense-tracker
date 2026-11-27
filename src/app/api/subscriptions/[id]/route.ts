import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getMonthKey } from "@/lib/format";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.subscription.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "Langganan tidak ditemukan." }, { status: 404 });
    }

    let nextIsPaid = !existing.isPaid;
    try {
      const body = await request.json();
      if (typeof body?.isPaid === "boolean") {
        nextIsPaid = body.isPaid;
      }
    } catch {
      // Allow empty PATCH body to toggle status cleanly.
    }

    const updated = await prisma.subscription.update({
      where: { id },
      data: {
        isPaid: nextIsPaid,
        lastPaidMonth: nextIsPaid ? getMonthKey() : null,
      },
    });

    return NextResponse.json({ subscription: updated });
  } catch (error) {
    console.error("PATCH /api/subscriptions/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status langganan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await prisma.subscription.findUnique({ where: { id } });

    if (!existing) {
      return NextResponse.json({ error: "Langganan tidak ditemukan." }, { status: 404 });
    }

    await prisma.subscription.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/subscriptions/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus langganan." },
      { status: 500 }
    );
  }
}
