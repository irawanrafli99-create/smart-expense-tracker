---
name: finance-audit
description: >-
  Use this skill whenever modifying financial calculations, summary metrics,
  category breakdowns, or Excel (.xlsx) export generation in src/lib/dashboard.ts
  or src/lib/excel.ts. Enforces zero-division/NaN/Infinity guards, category
  percentage accuracy, and strict verification of Excel cell coordinates and
  formulas (=SUMIF, =IF, =SUM, cross-sheet references).
---

# Finance & Excel Audit SOP

Ikuti SOP ini setiap kali mengubah logika kalkulasi keuangan (`src/lib/dashboard.ts`, komponen summary/insight/chart) atau generator laporan Excel (`src/lib/excel.ts` dan `src/app/api/export/excel/route.ts`).

## Langkah 1: Tangani Edge-Case Perhitungan (`NaN` / `Infinity` Guard)

1. Selalu lindungi pembagian terhadap nilai yang berpotensi `0` atau negatif:
   - **Anggaran Bulanan `Rp 0`**: persentase penggunaan anggaran dan persentase sisa anggaran tidak boleh menghasilkan `NaN` atau `Infinity`.
   - **0 Transaksi / Total Pengeluaran `Rp 0`**: seluruh persentase kategori harus bernilai `0` (bukan `NaN`).
   - **Sisa Anggaran <= 0 atau `remainingDays <= 0`**: batas pengeluaran aman harian pada Smart Insight harus bernilai `Rp 0/hari` dengan status peringatan yang jelas, bukan angka negatif tak wajar atau `Infinity`.
   - **Liquid Wave**: pastikan persentase tinggi gelombang selalu di-clamp pada rentang `0%`–`100%`.

## Langkah 2: Pastikan Presisi Persentase Kategori

1. Pada tampilan UI/chart, hitung persentase kategori secara konsisten dari total pengeluaran bulan aktif (`totalExpenseThisMonth > 0`).
2. Pada worksheet `"Ringkasan"` Excel (`.xlsx`), kolom persentase kategori wajib menggunakan rumus dinamis `=IF($C$<barisTotal>=0,0,C<baris>/$C$<barisTotal>)` dengan format `0.0%` dan baris total `=SUM(D<awal>:D<akhir>)` agar totalnya selalu akurat `100,0%` tanpa selisih pembulatan.

## Langkah 3: Sinkronisasi Koordinat & Rumus Excel (`.xlsx`)

1. Setiap kali menambah, menggeser, atau menghapus kolom/baris pada `src/lib/excel.ts`:
   - Periksa ulang koordinat kolom pada Sheet 2 (`"Riwayat Transaksi"`), misalnya kolom `Tipe` (`D`), `Kategori` (`E`), `Metode Pembayaran` (`F`), dan `Nominal` (`G`).
   - Verifikasi rentang baris rumus pada Sheet 2 (`TOTAL PEMASUKAN` `=SUMIF(...)`, `TOTAL PENGELUARAN` `=SUMIF(...)`, dan `SELISIH BERSIH` `=G...-G...`) baik saat memiliki data maupun saat transaksi kosong (`0` baris data).
   - Verifikasi referensi lintas sheet pada Sheet 1 (`"Ringkasan"`): sel *Total Pemasukan* dan *Total Pengeluaran* harus tetap menunjuk ke alamat sel baris ringkasan yang tepat di `'Riwayat Transaksi'!G...`, dan *Sisa Anggaran* tetap `=C6-C8`.
   - Pastikan kolom nominal tetap bertipe angka asli dengan `numFmt = '"Rp "#,##0'` dan lebar kolom (`autoFitColumns`) disesuaikan ulang.
2. Jalankan verifikasi dengan memuat ulang buffer `.xlsx` lewat `ExcelJS` (`workbook.xlsx.load(...)`) dan memeriksa seluruh string rumus hasil generate sebelum melapor selesai.
