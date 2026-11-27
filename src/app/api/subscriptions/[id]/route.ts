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

    const now = new Date();
    const currentMonthKey = getMonthKey(now);
    const localNoonToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      12,
      0,
      0
    );

    const updated = await prisma.$transaction(async (tx) => {
      if (nextIsPaid) {
        const existingLinkedTx =
          existing.lastPaidTransactionId &&
          existing.lastPaidMonth === currentMonthKey
            ? await tx.transaction.findUnique({
                where: { id: existing.lastPaidTransactionId },
              })
            : null;

        let linkedTransactionId = existingLinkedTx?.id ?? null;

        if (!linkedTransactionId) {
          const createdTx = await tx.transaction.create({
            data: {
              name: `Langganan: ${existing.name}`,
              amount: existing.amount,
              type: "EXPENSE",
              category: "Tagihan",
              date: localNoonToday,
            },
          });
          linkedTransactionId = createdTx.id;
        }

        return tx.subscription.update({
          where: { id },
          data: {
            isPaid: true,
            lastPaidMonth: currentMonthKey,
            lastPaidTransactionId: linkedTransactionId,
          },
        });
      }

      if (existing.lastPaidTransactionId) {
        await tx.transaction.deleteMany({
          where: { id: existing.lastPaidTransactionId },
        });
      }

      return tx.subscription.update({
        where: { id },
        data: {
          isPaid: false,
          lastPaidMonth: null,
          lastPaidTransactionId: null,
        },
      });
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
