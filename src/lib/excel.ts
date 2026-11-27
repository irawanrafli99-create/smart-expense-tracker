import ExcelJS from "exceljs";
import { formatDateId } from "./format";
import type { DashboardSummary, TransactionItem } from "./types";

const RUPIAH_NUM_FMT = '"Rp "#,##0';
const PERCENT_NUM_FMT = "0.0%";

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFCBD5E1" } },
  left: { style: "thin", color: { argb: "FFCBD5E1" } },
  bottom: { style: "thin", color: { argb: "FFCBD5E1" } },
  right: { style: "thin", color: { argb: "FFCBD5E1" } },
};

const BANNER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF312E81" }, // Indigo 900
};

const HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FF1E293B" }, // Slate 800
};

const ZEBRA_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFF8FAFC" }, // Slate 50
};

const WHITE_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFFFFFFF" },
};

const TOTAL_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFE2E8F0" }, // Slate 200
};

const NET_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: "FFEEF2FF" }, // Indigo 50
};

function formatIsoDate(dateInput: string): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return dateInput;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDisplayTextLength(cell: ExcelJS.Cell): number {
  const val = cell.value;
  if (val === null || val === undefined) return 0;

  let rawVal: unknown = val;
  if (typeof val === "object" && "formula" in val) {
    rawVal = val.result ?? "";
  }

  if (typeof rawVal === "number") {
    if (cell.numFmt?.includes("Rp")) {
      return `Rp ${Math.abs(rawVal).toLocaleString("en-US")}`.length + (rawVal < 0 ? 1 : 0);
    }
    if (cell.numFmt?.includes("%")) {
      return `${(rawVal * 100).toFixed(1)}%`.length;
    }
    return String(rawVal).length;
  }

  return String(rawVal).length;
}

function autoFitColumns(
  worksheet: ExcelJS.Worksheet,
  skipRowsMax = 2,
  minWidth = 10,
  maxWidth = 48
): void {
  worksheet.columns.forEach((column) => {
    let maxLength = 0;
    column.eachCell?.({ includeEmpty: false }, (cell, rowNumber) => {
      if (rowNumber <= skipRowsMax && cell.isMerged) return;
      if (
        cell.isMerged &&
        typeof cell.value === "string" &&
        (cell.value.startsWith("TOTAL") || cell.value.startsWith("SELISIH"))
      ) {
        return;
      }
      maxLength = Math.max(maxLength, getDisplayTextLength(cell));
    });
    column.width = Math.min(maxWidth, Math.max(minWidth, maxLength + 4));
  });
}

function applyRowStyle(
  row: ExcelJS.Row,
  colCount: number,
  options: {
    fill: ExcelJS.Fill;
    bold?: boolean;
    color?: string;
    height?: number;
  }
): void {
  if (options.height) {
    row.height = options.height;
  }
  for (let col = 1; col <= colCount; col++) {
    const cell = row.getCell(col);
    cell.fill = options.fill;
    cell.border = THIN_BORDER;
    cell.font = {
      bold: Boolean(options.bold),
      color: { argb: options.color ?? "FF0F172A" },
      size: 10,
    };
    cell.alignment = {
      vertical: "middle",
    };
  }
}

/**
 * Generates an Excel (.xlsx) workbook buffer with dynamic cross-sheet formulas.
 */
export async function buildFinanceWorkbookBuffer(
  summary: DashboardSummary,
  transactions: TransactionItem[]
): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Smart Expense & Subscription Tracker";
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet("Ringkasan");
  const txSheet = workbook.addWorksheet("Riwayat Transaksi", {
    views: [{ state: "frozen", ySplit: 3 }],
  });

  // =========================================================================
  // SHEET 2: Riwayat Transaksi (populated first to compute exact summary rows)
  // =========================================================================
  txSheet.mergeCells("A1:G1");
  const txTitleCell = txSheet.getCell("A1");
  txTitleCell.value = `RIWAYAT TRANSAKSI — ${summary.monthLabel.toUpperCase()}`;
  txTitleCell.fill = BANNER_FILL;
  txTitleCell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 13 };
  txTitleCell.alignment = { horizontal: "left", vertical: "middle", indent: 1 };
  txSheet.getRow(1).height = 30;

  const txHeaderRow = txSheet.getRow(3);
  txHeaderRow.values = [
    "No",
    "Tanggal",
    "Nama Transaksi",
    "Tipe",
    "Kategori",
    "Metode Pembayaran",
    "Nominal",
  ];
  applyRowStyle(txHeaderRow, 7, {
    fill: HEADER_FILL,
    bold: true,
    color: "FFFFFFFF",
    height: 24,
  });
  txHeaderRow.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
  txHeaderRow.getCell(2).alignment = { horizontal: "center", vertical: "middle" };
  txHeaderRow.getCell(4).alignment = { horizontal: "center", vertical: "middle" };
  txHeaderRow.getCell(7).alignment = { horizontal: "right", vertical: "middle" };

  const txStartRow = 4;
  let incomeTotalRowIdx: number;
  let expenseTotalRowIdx: number;
  let netTotalRowIdx: number;

  let totalIncomeValue = 0;
  let totalExpenseValue = 0;

  if (transactions.length === 0) {
    txSheet.mergeCells(`A${txStartRow}:G${txStartRow}`);
    const emptyRow = txSheet.getRow(txStartRow);
    emptyRow.getCell(1).value = `Belum ada transaksi pada ${summary.monthLabel}.`;
    applyRowStyle(emptyRow, 7, { fill: WHITE_FILL, height: 22 });
    emptyRow.getCell(1).alignment = { horizontal: "center", vertical: "middle" };

    incomeTotalRowIdx = txStartRow + 1;
    expenseTotalRowIdx = txStartRow + 2;
    netTotalRowIdx = txStartRow + 3;

    const addEmptySummaryRow = (
      rowIdx: number,
      label: string,
      value: ExcelJS.CellValue,
      fill: ExcelJS.Fill
    ) => {
      txSheet.mergeCells(`A${rowIdx}:F${rowIdx}`);
      const row = txSheet.getRow(rowIdx);
      row.getCell(1).value = label;
      row.getCell(7).value = value;
      applyRowStyle(row, 7, { fill, bold: true, height: 23 });
      row.getCell(1).alignment = { horizontal: "right", vertical: "middle" };
      row.getCell(7).numFmt = RUPIAH_NUM_FMT;
      row.getCell(7).alignment = { horizontal: "right", vertical: "middle" };
    };

    addEmptySummaryRow(incomeTotalRowIdx, "TOTAL PEMASUKAN", 0, TOTAL_FILL);
    addEmptySummaryRow(expenseTotalRowIdx, "TOTAL PENGELUARAN", 0, TOTAL_FILL);
    addEmptySummaryRow(
      netTotalRowIdx,
      "SELISIH BERSIH",
      { formula: `G${incomeTotalRowIdx}-G${expenseTotalRowIdx}`, result: 0 },
      NET_FILL
    );
  } else {
    transactions.forEach((tx, idx) => {
      const isIncome = tx.type === "INCOME";
      if (isIncome) {
        totalIncomeValue += tx.amount;
      } else {
        totalExpenseValue += tx.amount;
      }

      const row = txSheet.getRow(txStartRow + idx);
      row.values = [
        idx + 1,
        formatIsoDate(tx.date),
        tx.name,
        isIncome ? "Pemasukan" : "Pengeluaran",
        tx.category,
        tx.paymentMethod,
        tx.amount,
      ];
      applyRowStyle(row, 7, {
        fill: idx % 2 === 1 ? ZEBRA_FILL : WHITE_FILL,
        height: 21,
      });
      row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
      row.getCell(2).alignment = { horizontal: "center", vertical: "middle" };
      row.getCell(4).alignment = { horizontal: "center", vertical: "middle" };
      row.getCell(7).numFmt = RUPIAH_NUM_FMT;
      row.getCell(7).alignment = { horizontal: "right", vertical: "middle" };
    });

    const txEndRow = txStartRow + transactions.length - 1;
    incomeTotalRowIdx = txEndRow + 1;
    expenseTotalRowIdx = txEndRow + 2;
    netTotalRowIdx = txEndRow + 3;

    const addFormulaSummaryRow = (
      rowIdx: number,
      label: string,
      formulaValue: ExcelJS.CellFormulaValue,
      fill: ExcelJS.Fill
    ) => {
      txSheet.mergeCells(`A${rowIdx}:F${rowIdx}`);
      const row = txSheet.getRow(rowIdx);
      row.getCell(1).value = label;
      row.getCell(7).value = formulaValue;
      applyRowStyle(row, 7, { fill, bold: true, height: 23 });
      row.getCell(1).alignment = { horizontal: "right", vertical: "middle" };
      row.getCell(7).numFmt = RUPIAH_NUM_FMT;
      row.getCell(7).alignment = { horizontal: "right", vertical: "middle" };
    };

    addFormulaSummaryRow(
      incomeTotalRowIdx,
      "TOTAL PEMASUKAN",
      {
        formula: `SUMIF(D${txStartRow}:D${txEndRow},"Pemasukan",G${txStartRow}:G${txEndRow})`,
        result: totalIncomeValue,
      },
      TOTAL_FILL
    );
    addFormulaSummaryRow(
      expenseTotalRowIdx,
      "TOTAL PENGELUARAN",
      {
        formula: `SUMIF(D${txStartRow}:D${txEndRow},"Pengeluaran",G${txStartRow}:G${txEndRow})`,
        result: totalExpenseValue,
      },
      TOTAL_FILL
    );
    addFormulaSummaryRow(
      netTotalRowIdx,
      "SELISIH BERSIH",
      {
        formula: `G${incomeTotalRowIdx}-G${expenseTotalRowIdx}`,
        result: totalIncomeValue - totalExpenseValue,
      },
      NET_FILL
    );
  }

  autoFitColumns(txSheet, 1, 8, 48);
  txSheet.getColumn(1).width = 6;
  txSheet.getColumn(2).width = Math.max(txSheet.getColumn(2).width ?? 14, 14);
  txSheet.getColumn(6).width = Math.max(txSheet.getColumn(6).width ?? 20, 20);
  txSheet.getColumn(7).width = Math.max(txSheet.getColumn(7).width ?? 18, 18);

  // =========================================================================
  // SHEET 1: Ringkasan (cross-sheet references + dynamic percentage formulas)
  // =========================================================================
  summarySheet.mergeCells("A1:D1");
  const titleCell = summarySheet.getCell("A1");
  titleCell.value = `LAPORAN KEUANGAN — ${summary.monthLabel.toUpperCase()}`;
  titleCell.fill = BANNER_FILL;
  titleCell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 13 };
  titleCell.alignment = { horizontal: "left", vertical: "middle", indent: 1 };
  summarySheet.getRow(1).height = 30;

  summarySheet.mergeCells("A2:D2");
  const subtitleCell = summarySheet.getCell("A2");
  subtitleCell.value = `Diekspor pada ${formatDateId(new Date())}`;
  subtitleCell.font = { italic: true, color: { argb: "FF475569" }, size: 10 };
  subtitleCell.alignment = { horizontal: "left", vertical: "middle", indent: 1 };
  summarySheet.getRow(2).height = 20;

  const metricSectionRow = summarySheet.getRow(4);
  metricSectionRow.getCell(1).value = "RINGKASAN ANGGARAN & ARUS KAS";
  metricSectionRow.getCell(1).font = { bold: true, color: { argb: "FF1E293B" }, size: 11 };

  const metricHeaderRow = summarySheet.getRow(5);
  metricHeaderRow.values = ["No", "Metrik Keuangan", "Nominal", "Keterangan"];
  applyRowStyle(metricHeaderRow, 4, {
    fill: HEADER_FILL,
    bold: true,
    color: "FFFFFFFF",
    height: 24,
  });
  metricHeaderRow.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
  metricHeaderRow.getCell(3).alignment = { horizontal: "right", vertical: "middle" };

  const budgetUsedPct =
    summary.monthlyBudget > 0
      ? Math.round((summary.totalExpenseThisMonth / summary.monthlyBudget) * 100)
      : 0;

  const metricRows: Array<[number, string, ExcelJS.CellValue, string]> = [
    [1, "Target Anggaran Bulanan", summary.monthlyBudget, "Batas pengeluaran bulan aktif"],
    [
      2,
      "Total Pemasukan",
      {
        formula: `'Riwayat Transaksi'!G${incomeTotalRowIdx}`,
        result: summary.totalIncomeThisMonth,
      },
      `Pemasukan selama ${summary.monthLabel}`,
    ],
    [
      3,
      "Total Pengeluaran",
      {
        formula: `'Riwayat Transaksi'!G${expenseTotalRowIdx}`,
        result: summary.totalExpenseThisMonth,
      },
      `${budgetUsedPct}% dari target anggaran`,
    ],
    [
      4,
      "Sisa Anggaran",
      {
        formula: "C6-C8",
        result: summary.remainingBudget,
      },
      summary.remainingBudget < 0 ? "Melebihi anggaran" : "Anggaran aman",
    ],
    [
      5,
      "Total Tagihan Langganan Bulanan",
      summary.totalSubscriptionMonthly,
      `${summary.paidSubscriptionCount}/${summary.totalSubscriptionCount} lunas`,
    ],
  ];

  metricRows.forEach((entry, idx) => {
    const row = summarySheet.getRow(6 + idx);
    row.values = entry;
    applyRowStyle(row, 4, {
      fill: idx % 2 === 1 ? ZEBRA_FILL : WHITE_FILL,
      bold: entry[1] === "Sisa Anggaran",
      height: 21,
    });
    row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
    row.getCell(3).numFmt = RUPIAH_NUM_FMT;
    row.getCell(3).alignment = { horizontal: "right", vertical: "middle" };
  });

  // Section 2: Rekap Pengeluaran per Kategori (Rows 14..19, Total Row 20)
  const catSectionRow = summarySheet.getRow(12);
  catSectionRow.getCell(1).value = "REKAP PENGELUARAN PER KATEGORI";
  catSectionRow.getCell(1).font = { bold: true, color: { argb: "FF1E293B" }, size: 11 };

  const catHeaderRow = summarySheet.getRow(13);
  catHeaderRow.values = ["No", "Kategori", "Total Pengeluaran", "Persentase"];
  applyRowStyle(catHeaderRow, 4, {
    fill: HEADER_FILL,
    bold: true,
    color: "FFFFFFFF",
    height: 24,
  });
  catHeaderRow.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
  catHeaderRow.getCell(3).alignment = { horizontal: "right", vertical: "middle" };
  catHeaderRow.getCell(4).alignment = { horizontal: "right", vertical: "middle" };

  const catStartRow = 14;
  const catEndRow = catStartRow + summary.categoryBreakdown.length - 1;
  const catTotalRowIdx = catEndRow + 1;

  summary.categoryBreakdown.forEach((item, idx) => {
    const rowNum = catStartRow + idx;
    const row = summarySheet.getRow(rowNum);
    const pctResult =
      summary.totalExpenseThisMonth > 0 ? item.amount / summary.totalExpenseThisMonth : 0;

    row.values = [
      idx + 1,
      item.category,
      item.amount,
      {
        formula: `IF($C$${catTotalRowIdx}=0,0,C${rowNum}/$C$${catTotalRowIdx})`,
        result: pctResult,
      },
    ];
    applyRowStyle(row, 4, {
      fill: idx % 2 === 1 ? ZEBRA_FILL : WHITE_FILL,
      height: 21,
    });
    row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
    row.getCell(3).numFmt = RUPIAH_NUM_FMT;
    row.getCell(3).alignment = { horizontal: "right", vertical: "middle" };
    row.getCell(4).numFmt = PERCENT_NUM_FMT;
    row.getCell(4).alignment = { horizontal: "right", vertical: "middle" };
  });

  const catTotalRow = summarySheet.getRow(catTotalRowIdx);
  catTotalRow.getCell(1).value = "";
  catTotalRow.getCell(2).value = "TOTAL PENGELUARAN KATEGORI";
  catTotalRow.getCell(3).value = {
    formula: `SUM(C${catStartRow}:C${catEndRow})`,
    result: summary.totalExpenseThisMonth,
  };
  catTotalRow.getCell(4).value = {
    formula: `SUM(D${catStartRow}:D${catEndRow})`,
    result: summary.totalExpenseThisMonth > 0 ? 1 : 0,
  };
  applyRowStyle(catTotalRow, 4, {
    fill: TOTAL_FILL,
    bold: true,
    height: 23,
  });
  catTotalRow.getCell(3).numFmt = RUPIAH_NUM_FMT;
  catTotalRow.getCell(3).alignment = { horizontal: "right", vertical: "middle" };
  catTotalRow.getCell(4).numFmt = PERCENT_NUM_FMT;
  catTotalRow.getCell(4).alignment = { horizontal: "right", vertical: "middle" };

  autoFitColumns(summarySheet, 2, 8, 42);
  summarySheet.getColumn(1).width = 8;

  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}
