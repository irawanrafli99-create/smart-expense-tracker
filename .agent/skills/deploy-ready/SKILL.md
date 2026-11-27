---
name: deploy-ready
description: >-
  Use this skill whenever preparing Smart Expense & Subscription Tracker for
  production deployment. Audits .gitignore to keep .env and local SQLite *.db
  files untracked, provides a concise migration checklist from local SQLite to
  cloud databases (Turso/PostgreSQL), and verifies tsc plus npm run build pass
  100% cleanly.
---

# Deploy-Ready Verification SOP

Ikuti SOP ini sebelum melakukan push ke repositori remote atau mendeploy aplikasi ke platform cloud (Vercel, Railway, Render, dll.).

## Langkah 1: Audit `.gitignore` & Keamanan File Sensitif

1. Periksa `.gitignore` dan jalankan `git status` serta `git ls-files` untuk memastikan file sensitif maupun database lokal **tidak** terlacak oleh Git:
   - `.env`, `.env*.local`, `.env*` (kecuali `!.env.example` jika disediakan)
   - `prisma/dev.db`, `prisma/*.db*`, `*.db`, `*.db-bak`, `*.db-journal`, `*.db-shm`, `*.db-wal`
   - `node_modules/`, `.next/`
2. Jika ada file `.env` atau `*.db` yang telanjur ter-track di Git index, keluarkan dari tracking tanpa menghapus file lokal (`git rm --cached <file>`).

## Langkah 2: Panduan Migrasi SQLite ke Database Cloud

SQLite lokal (`file:./dev.db`) tidak persisten pada environment serverless (seperti Vercel). Pilih salah satu jalur migrasi berikut saat deploy online:

### Opsi A — Turso (libSQL / SQLite Serverless)
1. Buat database di Turso dan salin `TURSO_DATABASE_URL` serta `TURSO_AUTH_TOKEN` ke environment variables platform deploy.
2. Untuk Prisma v5, aktifkan `driverAdapters` (`previewFeatures = ["driverAdapters"]` di `prisma/schema.prisma`) dan pasang `@libsql/client` + `@prisma/adapter-libsql` pada `src/lib/prisma.ts`, lalu dorong skema ke Turso.

### Opsi B — PostgreSQL (Neon / Supabase / Railway)
1. Ubah `provider = "postgresql"` pada blok `datasource db` di `prisma/schema.prisma` dan arahkan `DATABASE_URL` ke connection string PostgreSQL cloud.
2. Sesuaikan tipe/migrasi (`npx prisma migrate deploy` atau `npx prisma db push`), lalu uji seluruh API routes (`/api/dashboard`, `/api/transactions`, `/api/subscriptions`, `/api/export/excel`).

## Langkah 3: Verifikasi TypeScript & Production Build

1. Hentikan dev server jika berjalan, lalu jalankan pemeriksaan tipe dan build produksi:
   ```powershell
   npx tsc --noEmit
   npm run build
   ```
2. Pastikan keduanya keluar dengan kode `0` (100% tanpa error TypeScript, ESLint, maupun bundler Next.js) dan seluruh route dinamis terkompilasi sebelum deployment dimulai.

