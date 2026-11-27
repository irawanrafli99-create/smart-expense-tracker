---
name: fintech-ui-guard
description: >-
  Use this skill whenever creating or editing UI components in src/components/
  or styling in src/app/globals.css. Enforces using theme CSS Variables
  (--accent-primary, --accent-hover, --accent-soft), verifying Light and Dark
  Mode contrast, formatting all currency amounts as Rupiah (Rp 150.000), and
  ensuring responsive layouts across mobile and desktop viewports.
---

# Fintech UI Guard SOP

Ikuti SOP ini setiap kali membuat atau memodifikasi komponen antarmuka di `src/components/` atau gaya di `src/app/globals.css`.

## Langkah 1: Gunakan CSS Variables Tema Aktif (Tanpa Hardcode Aksen)

1. Gunakan variabel CSS yang terhubung dengan **Color Palette Switcher** (`Indigo Royal`, `Emerald Cuan`, `Ocean Calm`, `Sunset Coral`, `Amethyst Vibe`) di `src/app/globals.css`:
   - `--accent-primary`
   - `--accent-hover`
   - `--accent-soft`
   - `--accent-soft-border`
   - `--accent-soft-text`
   - `--accent-rgb`
2. Manfaatkan kelas utilitas seperti `.accent-btn-primary`, `.accent-btn-soft`, dan `.accent-range`, atau `style={{ color: "var(--accent-primary)" }}`.
3. **Hindari** meng-hardcode kelas aksen statis seperti `bg-indigo-600` atau `text-indigo-700` pada tombol utama, chip filter aktif, ikon brand, dan highlight aksen agar seluruh komponen otomatis serasi saat pengguna mengganti palet warna.

## Langkah 2: Uji Kontras Light Mode & Dark Mode

1. Pastikan setiap kartu, border, teks, input form, dropdown, badge, dan modal memiliki pasangan kelas `dark:*` (`dark:bg-slate-900`, `dark:border-slate-800`, `dark:text-slate-100`, dll.) dengan kontras baca yang tajam.
2. Untuk elemen SVG/grafik (seperti Recharts label atau tooltip), pastikan teks tetap terbaca jelas di latar terang (`slate-50`/`white`) maupun latar gelap (`slate-900`/`slate-950`).
3. Uji tampilan minimal dengan dua palet berbeda pada **Light Mode** dan **Dark Mode** di browser.

## Langkah 3: Wajib Format Rupiah (`Rp 150.000`)

1. Seluruh nominal uang di tampilan UI harus diformat menggunakan helper `formatRupiah()` dari `src/lib/format.ts` sehingga selalu menampilkan awalan `Rp ` dengan pemisah ribuan titik (contoh: `Rp 150.000`).
2. Jangan memformat nominal secara manual di komponen menggunakan `.toLocaleString()` tanpa memastikan konsistensi pemisah titik.

## Langkah 4: Pastikan Responsif Mobile & Desktop

1. Gunakan grid/flex responsif Tailwind (`grid-cols-1`, `sm:`, `md:`, `lg:`) serta *card-based UI* yang rapi.
2. Pastikan tidak ada *horizontal overflow*, tombol saling bertumpuk, atau teks terpotong baik pada layar HP (`375px`) maupun laptop (`1280px`).
