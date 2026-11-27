"use client";

import { useEffect, useState } from "react";
import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CATEGORY_COLORS, formatRupiah } from "@/lib/format";
import type { CategoryBreakdownItem } from "@/lib/types";

interface CategoryChartProps {
  breakdown: CategoryBreakdownItem[];
  totalExpense: number;
}

export function CategoryChart({ breakdown, totalExpense }: CategoryChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeCategories = breakdown.filter((item) => item.amount > 0);

  return (
    <section
      aria-label="Visualisasi Pengeluaran per Kategori"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <PieChartIcon className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Visualisasi Kategori</h2>
            <p className="text-xs text-slate-500">
              Persentase pengeluaran bulan ini per kategori
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          Total: {formatRupiah(totalExpense)}
        </span>
      </div>

      {totalExpense <= 0 || activeCategories.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Belum ada pengeluaran di bulan ini
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tambahkan transaksi pengeluaran untuk melihat grafik persentase kategori.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="h-[220px] w-full md:col-span-5">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeCategories}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {activeCategories.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatRupiah(Number(value)),
                      name,
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
            )}
          </div>

          <div className="space-y-3 md:col-span-7">
            {breakdown.map((item) => {
              const colorStyle = CATEGORY_COLORS[item.category];
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${colorStyle.dot}`}
                        aria-hidden="true"
                      />
                      <span className="font-semibold text-slate-800">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-slate-900">
                        {formatRupiah(item.amount)}
                      </span>
                      <span className="w-12 rounded-md bg-slate-100 px-1.5 py-0.5 text-right text-xs font-bold text-slate-700">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
