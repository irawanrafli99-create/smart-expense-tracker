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

interface ChartTooltipPayloadItem {
  name?: string;
  value?: number;
  payload?: CategoryBreakdownItem;
}

function CustomCategoryTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ChartTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const label = item.name ?? item.payload?.category ?? "";
  const amount = Number(item.value ?? item.payload?.amount ?? 0);
  const percentage = item.payload?.percentage;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="font-semibold text-slate-900 dark:text-slate-100">{label}</p>
      <p className="mt-0.5 font-bold text-indigo-600 dark:text-indigo-400">
        {formatRupiah(amount)}
        {typeof percentage === "number" ? ` (${percentage}%)` : ""}
      </p>
    </div>
  );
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
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
            <PieChartIcon className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Visualisasi Kategori
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Persentase pengeluaran bulan ini per kategori
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Total: {formatRupiah(totalExpense)}
        </span>
      </div>

      {totalExpense <= 0 || activeCategories.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Belum ada pengeluaran di bulan ini
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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
                  <Tooltip content={<CustomCategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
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
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatRupiah(item.amount)}
                      </span>
                      <span className="w-12 rounded-md bg-slate-100 px-1.5 py-0.5 text-right text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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
