import { formatRupiah } from "./format";
import type { TransactionItem } from "./types";

function escapeCsvCell(value: string | number, isNumeric = false): string {
  const raw = String(value);
  const safe =
    !isNumeric && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;

  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function formatIsoDate(dateInput: string): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return dateInput;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Serializes transactions into a UTF-8 BOM CSV string compatible with Microsoft Excel.
 */
export function buildTransactionsCsv(transactions: TransactionItem[]): string {
  const header = [
    "Tanggal",
    "Nama Transaksi",
    "Tipe",
    "Kategori",
    "Nominal (Rp)",
    "Nominal Terformat",
  ].join(",");

  const rows = transactions.map((tx) => {
    const typeLabel = tx.type === "INCOME" ? "Pemasukan" : "Pengeluaran";
    return [
      escapeCsvCell(formatIsoDate(tx.date)),
      escapeCsvCell(tx.name),
      escapeCsvCell(typeLabel),
      escapeCsvCell(tx.category),
      escapeCsvCell(tx.amount, true),
      escapeCsvCell(formatRupiah(tx.amount)),
    ].join(",");
  });

  return `\uFEFF${[header, ...rows].join("\r\n")}`;
}

/**
 * Triggers a browser file download for the generated CSV string.
 */
export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
