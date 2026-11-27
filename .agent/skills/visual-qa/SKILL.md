---
name: visual-qa
description: >-
  Use this skill whenever performing visual QA or verifying UI changes in a
  live browser. Runs the Next.js dev server, opens http://localhost:3000 via
  the browser subagent, tests transaction creation, Color Palette and Dark Mode
  switching, checks 375px mobile and 1280px desktop viewports, and fixes any
  console or network errors found.
---

# Visual QA SOP

Ikuti SOP ini untuk memastikan tampilan visual, interaksi pengguna, dan stabilitas runtime di browser berjalan sempurna sebelum menyelesaikan tugas UI.

## Langkah 1: Pastikan Build & Dev Server Siap

1. Jalankan `npx tsc --noEmit` terlebih dahulu untuk memastikan tidak ada error TypeScript.
2. Jalankan Next.js dev server (`npm run dev`) di luar sandbox (`BypassSandbox: true`, `IsDaemon: true`) agar dapat diakses oleh Chrome / Built-in Browser pada `http://localhost:3000`.

## Langkah 2: Uji Alur Inti via Browser Subagent

Delegasikan pengujian interaktif ke **Browser Subagent** pada `http://localhost:3000` dengan cakupan wajib berikut:
1. **Alur Transaksi**: Tambah transaksi baru (isi nama, nominal, tipe, kategori, metode pembayaran), pastikan muncul di daftar Riwayat Transaksi, ringkasan & grafik ter-update, lalu hapus transaksi uji jika hanya untuk tes agar data pengguna tetap bersih.
2. **Color Palette Switcher & Dark Mode**:
   - Buka tombol palet warna di header, ganti ke tema lain (misal *Emerald Cuan* atau *Sunset Coral*), dan pastikan warna aksen berubah merata.
   - Toggle **Dark Mode** ↔ **Light Mode**, lakukan full page reload untuk memastikan kedua preferensi tersimpan di `localStorage`, dan periksa kontras warna pada kartu, modal, serta grafik.

## Langkah 3: Pemeriksaan Viewport Mobile (`375px`) & Desktop (`1280px`)

1. Uji tata letak pada ukuran layar **Desktop (`1280x800`)** dan **Mobile (`375x812`)**.
2. Pastikan:
   - Kartu ringkasan, grafik donat, form input, daftar transaksi, dan widget menumpuk rapi di mobile tanpa *horizontal overflow*.
   - Tidak ada tombol atau label di header yang terpotong atau tumpang tindih.

## Langkah 4: Audit Console & Perbaikan

1. Periksa pesan console browser, region alert UI, serta indikator issue Next.js DevTools.
2. Jika ditemukan error console, hydration mismatch, atau request API gagal (4xx/5xx), perbaiki kodenya terlebih dahulu lalu ulangi verifikasi browser hingga bersih sebelum melapor selesai.
