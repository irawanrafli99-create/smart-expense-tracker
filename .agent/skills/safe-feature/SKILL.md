---
name: safe-feature
description: >-
  Use this skill whenever the user invokes /safe-feature or asks to add or
  modify a feature safely. Enforces a pre-change Git commit checkpoint, reading
  GEMINI.md with a concise Implementation Plan, and mandatory TypeScript
  (`npx tsc --noEmit`) plus live browser verification before reporting
  completion.
---

# Safe Feature SOP

Ikuti seluruh langkah SOP berikut secara berurutan setiap kali menambah atau mengubah fitur (atau saat `/safe-feature` dipanggil). **Jangan melewati langkah atau menulis kode sebelum langkah persiapan selesai.**

## Langkah 1: Git Commit Checkpoint (Wajib Sebelum Menyentuh Kode)

1. Periksa kondisi repositori terlebih dahulu dengan `git status`.
2. Pastikan tidak ada file sensitif atau database lokal (`.env`, `*.db`, dll.) yang ikut ter-stage.
3. Buat Git commit checkpoint sebelum mengubah atau membuat file kode apa pun:
   - Jika ada perubahan yang belum di-commit, jalankan `git add .` lalu `git commit -m "chore: checkpoint before <nama-fitur>"`.
   - Jika working tree sudah bersih (`nothing to commit`), verifikasi dan catat commit terakhir (`git log -1 --oneline`) atau buat empty checkpoint commit (`git commit --allow-empty -m "chore: checkpoint before <nama-fitur>"`) bila diperlukan sebagai penanda sebelum perubahan dimulai.

## Langkah 2: Baca `GEMINI.md` & Buat Implementation Plan Singkat

1. Baca file `GEMINI.md` di root proyek secara langsung untuk memastikan seluruh aturan tech stack, desain UI, format mata uang, dan larangan reset database tetap dipatuhi.
2. Buat **Implementation Plan singkat** yang mencakup:
   - Ringkasan fitur dan cakupan perubahan.
   - Daftar file yang akan dibuat atau diubah (serta perubahan skema Prisma jika ada).
   - Langkah pengujian fitur.
3. Tampilkan rencana tersebut kepada pengguna untuk ditinjau/disetujui terlebih dahulu sebelum mulai mengedit kode (sesuai aturan Planning Mode pada `GEMINI.md`).

## Langkah 3: Implementasi Fitur

1. Kerjakan perubahan kode sesuai Implementation Plan yang telah disetujui dan standar pada `GEMINI.md`.
2. Jaga agar perubahan tetap fokus pada fitur yang diminta tanpa merusak atau menghapus data database yang ada.

## Langkah 4: Verifikasi TypeScript & Pengujian Browser (Wajib Sebelum Lapor Selesai)

1. Setelah seluruh perubahan kode selesai, wajib jalankan pengecekan tipe TypeScript:
   ```powershell
   npx tsc --noEmit
   ```
   Pastikan perintah keluar dengan status sukses (0 error). Jika ada error tipe, perbaiki terlebih dahulu dan ulangi `npx tsc --noEmit`.
2. Jalankan development server (`npm run dev`), lalu buka aplikasi di **Built-in Browser**.
3. Uji fitur baru tersebut secara nyata (klik tombol, isi form, cek filter/toggle, dan reload bila menyangkut persistensi data) serta pastikan **tidak ada error di console** maupun request gagal pada tab network.
4. Hanya setelah `npx tsc --noEmit` lulus dan pengujian browser berhasil tanpa error, laporkan bahwa fitur selesai kepada pengguna.
