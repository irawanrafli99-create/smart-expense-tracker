---
name: db-safe-migrate
description: >-
  Use this skill whenever modifying prisma/schema.prisma or changing database
  models in Smart Expense & Subscription Tracker. Enforces backing up
  prisma/dev.db to prisma/dev.db.bak, adding safe @default values, running
  non-destructive schema sync and Prisma Client generation, and verifying that
  existing records remain intact and readable.
---

# Database Safe Migration SOP

Ikuti SOP ini secara berurutan setiap kali menambah atau mengubah model/kolom pada `prisma/schema.prisma`. **Dilarang keras mereset database atau menghapus `prisma/dev.db` tanpa izin eksplisit pengguna.**

## Langkah 1: Backup Database Lokal

1. Sebelum menyentuh `prisma/schema.prisma` atau menjalankan perintah Prisma apa pun, buat salinan backup `prisma/dev.db` ke `prisma/dev.db.bak`:
   ```powershell
   Copy-Item "prisma/dev.db" "prisma/dev.db.bak" -Force
   ```
2. Pastikan `prisma/*.db*` tetap tercantum di `.gitignore` agar file database dan backup tidak pernah ikut ter-commit ke Git.

## Langkah 2: Pastikan Skema Aman untuk Data Lama

1. Setiap field baru yang bukan nullable **wajib** memiliki nilai `@default(...)` (contoh: `paymentMethod String @default("Tunai")`) atau didefinisikan opsional (`String?`).
2. Hindari mengganti nama kolom/tabel secara langsung tanpa rencana migrasi data agar Prisma tidak meminta reset tabel.
3. Pertahankan Prisma ORM **v5** sesuai ketentuan di `GEMINI.md`.

## Langkah 3: Sinkronisasi Skema & Generate Prisma Client

1. Hentikan sementara dev server jika sedang berjalan di Windows agar file engine DLL Prisma tidak terkunci.
2. Jalankan sinkronisasi skema tanpa `--force-reset`:
   ```powershell
   npx prisma db push
   npx prisma generate
   ```
3. Jika `npx prisma db push` memperingatkan potensi kehilangan data (*data loss*), **berhenti segera** dan minta konfirmasi pengguna terlebih dahulu.

## Langkah 4: Verifikasi Data Lama Tetap Terbaca

1. Jalankan pemeriksaan baca menggunakan Prisma Client (mis. cek jumlah dan sampel baris pada `Transaction`, `Subscription`, dan `BudgetConfig`) atau buka aplikasi di browser untuk memastikan seluruh data sebelum migrasi tetap muncul utuh dengan nilai default yang benar.
2. Jalankan `npx tsc --noEmit` untuk memastikan tipe TypeScript yang menggunakan `@prisma/client` lulus tanpa error.
