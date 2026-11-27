import { PrismaClient } from "@prisma/client";
import { getMonthKey } from "../src/lib/format";

const prisma = new PrismaClient();

async function main() {
  await prisma.budgetConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      monthlyBudget: 5000000,
    },
  });

  const existingTxCount = await prisma.transaction.count();
  if (existingTxCount === 0) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const safeDay = (d: number) => new Date(year, month, Math.min(d, now.getDate()), 12, 0, 0);

    await prisma.transaction.createMany({
      data: [
        {
          name: "Gaji Bulanan",
          amount: 8500000,
          type: "INCOME",
          category: "Lainnya",
          date: safeDay(1),
        },
        {
          name: "Makan Siang & Kopi",
          amount: 85000,
          type: "EXPENSE",
          category: "Makan",
          date: safeDay(Math.max(1, now.getDate() - 4)),
        },
        {
          name: "Belanja Bahan Dapur",
          amount: 340000,
          type: "EXPENSE",
          category: "Makan",
          date: safeDay(Math.max(1, now.getDate() - 3)),
        },
        {
          name: "Isi Bensin & Tol",
          amount: 210000,
          type: "EXPENSE",
          category: "Transportasi",
          date: safeDay(Math.max(1, now.getDate() - 2)),
        },
        {
          name: "Beli Kebutuhan Rumah",
          amount: 425000,
          type: "EXPENSE",
          category: "Belanja",
          date: safeDay(Math.max(1, now.getDate() - 1)),
        },
        {
          name: "Tiket Bioskop Akhir Pekan",
          amount: 120000,
          type: "EXPENSE",
          category: "Hiburan",
          date: safeDay(now.getDate()),
        },
        {
          name: "Token Listrik PLN",
          amount: 300000,
          type: "EXPENSE",
          category: "Tagihan",
          date: safeDay(Math.max(1, now.getDate() - 5)),
        },
      ],
    });
  }

  const existingSubCount = await prisma.subscription.count();
  if (existingSubCount === 0) {
    const monthKey = getMonthKey();
    await prisma.subscription.createMany({
      data: [
        {
          name: "Netflix Premium",
          amount: 186000,
          dueDay: 5,
          isPaid: true,
          lastPaidMonth: monthKey,
        },
        {
          name: "Spotify Duo",
          amount: 71500,
          dueDay: 12,
          isPaid: true,
          lastPaidMonth: monthKey,
        },
        {
          name: "Internet Fiber Rumah",
          amount: 385000,
          dueDay: 20,
          isPaid: false,
          lastPaidMonth: null,
        },
        {
          name: "Membership Gym",
          amount: 450000,
          dueDay: 28,
          isPaid: false,
          lastPaidMonth: null,
        },
      ],
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed completed successfully.");
  })
  .catch(async (error) => {
    console.error("Seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
