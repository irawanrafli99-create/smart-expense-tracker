"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PieChart as PieChartIcon, RotateCcw } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from "recharts";
import { CATEGORY_COLORS, formatRupiah, type Category } from "@/lib/format";
import type { CategoryBreakdownItem } from "@/lib/types";

interface CategoryChartProps {
  breakdown: CategoryBreakdownItem[];
  totalExpense: number;
  selectedCategory: "ALL" | Category;
  onSelectCategory: (category: "ALL" | Category) => void;
}

interface ActiveShapeProps {
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  fill: string;
}

interface CustomLabelProps {
  cx: number;
  cy: number;
  midAngle: number;
  outerRadius: number;
  percent: number;
  name: string;
  fill: string;
}

function renderActiveShape(props: unknown) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
  } = props as ActiveShapeProps;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 7}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={6}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 9}
        outerRadius={outerRadius + 12}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        fillOpacity={0.25}
        cornerRadius={3}
      />
    </g>
  );
}

function renderOuterCalloutLabel(props: unknown) {
  const { cx, cy, midAngle, outerRadius, percent, name, fill } =
    props as CustomLabelProps;

  const pct = percent * 100;
  if (pct < 5) return null;

  const RADIAN = Math.PI / 180;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);

  const sx = cx + (outerRadius + 3) * cos;
  const sy = cy + (outerRadius + 3) * sin;
  const mx = cx + (outerRadius + 16) * cos;
  const my = cy + (outerRadius + 16) * sin;
  const ex = mx + (cos >= 0 ? 12 : -12);
  const ey = my;
  const textAnchor = cos >= 0 ? "start" : "end";
  const formattedPct = `${pct.toFixed(1).replace(".", ",")}%`;

  return (
    <g className="pointer-events-none">
      <path
        d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
        stroke={fill}
        strokeWidth={1.3}
        fill="none"
        strokeOpacity={0.85}
      />
      <circle cx={ex} cy={ey} r={2.2} fill={fill} />
      <text
        x={ex + (cos >= 0 ? 4 : -4)}
        y={ey}
        dy={3.5}
        textAnchor={textAnchor}
        className="fill-slate-700 text-[11px] font-semibold dark:fill-slate-200"
      >
        {name} {formattedPct}
      </text>
    </g>
  );
}

export function CategoryChart({
  breakdown,
  totalExpense,
  selectedCategory,
  onSelectCategory,
}: CategoryChartProps) {
  const [mounted, setMounted] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeCategories = breakdown.filter((item) => item.amount > 0);
  const hoveredItem =
    hoveredIndex !== null && activeCategories[hoveredIndex]
      ? activeCategories[hoveredIndex]
      : null;

  const handleSliceClick = (category: Category) => {
    onSelectCategory(selectedCategory === category ? "ALL" : category);
  };

  return (
    <section
      aria-label="Visualisasi Pengeluaran per Kategori"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent-primary)",
            }}
          >
            <PieChartIcon className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Visualisasi Kategori
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hover untuk detail, klik potongan donat untuk filter riwayat
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedCategory !== "ALL" && (
            <button
              type="button"
              onClick={() => onSelectCategory("ALL")}
              className="accent-btn-soft inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold print:hidden"
            >
              <RotateCcw className="h-3 w-3" />
              Reset: {selectedCategory}
            </button>
          )}
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Total: {formatRupiah(totalExpense)}
          </span>
        </div>
      </div>

      {totalExpense <= 0 || activeCategories.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Belum ada pengeluaran di bulan ini
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tambahkan transaksi pengeluaran untuk melihat grafik persentase kategori.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="relative h-[268px] w-full md:col-span-6">
            {mounted ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeCategories}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={78}
                      paddingAngle={3}
                      cornerRadius={6}
                      strokeWidth={0}
                      activeIndex={hoveredIndex ?? undefined}
                      activeShape={renderActiveShape}
                      labelLine={false}
                      label={renderOuterCalloutLabel}
                      onMouseEnter={(_, index) => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onClick={(_, index) => {
                        const target = activeCategories[index];
                        if (target) handleSliceClick(target.category);
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {activeCategories.map((entry) => {
                        const isDimmed =
                          selectedCategory !== "ALL" &&
                          selectedCategory !== entry.category;
                        return (
                          <Cell
                            key={entry.category}
                            fill={entry.color}
                            fillOpacity={isDimmed ? 0.35 : 1}
                          />
                        );
                      })}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                {/* Dynamic Center Summary */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-[104px] px-1 text-center">
                    <AnimatePresence mode="wait">
                      {hoveredItem ? (
                        <motion.div
                          key={hoveredItem.category}
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.14 }}
                        >
                          <p className="truncate text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            {hoveredItem.category}
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100">
                            {formatRupiah(hoveredItem.amount)}
                          </p>
                          <p
                            className="mt-0.5 text-[11px] font-bold"
                            style={{ color: hoveredItem.color }}
                          >
                            {hoveredItem.percentage.toFixed(1).replace(".", ",")}%
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="total"
                          initial={{ opacity: 0, scale: 0.92 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={{ duration: 0.14 }}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Total
                          </p>
                          <p className="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-slate-100 sm:text-sm">
                            {formatRupiah(totalExpense)}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            )}
          </div>

          <div className="space-y-2 md:col-span-6">
            {breakdown.map((item) => {
              const colorStyle = CATEGORY_COLORS[item.category];
              const isSelected = selectedCategory === item.category;
              const isClickable = item.amount > 0 || isSelected;
              return (
                <button
                  key={item.category}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => handleSliceClick(item.category)}
                  className={`block w-full rounded-xl border px-2.5 py-1.5 text-left transition ${
                    isSelected
                      ? "shadow-sm"
                      : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  } ${!isClickable ? "cursor-default opacity-75" : "cursor-pointer"}`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: "var(--accent-soft)",
                          borderColor: "var(--accent-soft-border)",
                        }
                      : undefined
                  }
                >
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
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatRupiah(item.amount)}
                      </span>
                      <span className="w-14 rounded-md bg-slate-100 px-1.5 py-0.5 text-right text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.percentage.toFixed(1).replace(".", ",")}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
