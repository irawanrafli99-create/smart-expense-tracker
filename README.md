# Smart Expense & Subscription Tracker

**A modern FinTech‑style personal finance dashboard** built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma v5 (SQLite), Recharts, Framer Motion, and Lucide React.

---

## 📦 Tech Stack (Wajib)
- **Framework**: Next.js 15 (App Router) – TypeScript
- **Styling**: Tailwind CSS + CSS Variables (`--accent-primary`, `--accent-hover`, `--accent-soft`)
- **Icons**: Lucide React
- **Database**: SQLite via Prisma ORM (v5)
- **Charts**: Recharts (donut chart with call‑out labels)
- **Animations**: Framer Motion & odometer‑style counters
- **Custom Skills**: `db-safe-migrate`, `fintech-ui-guard`, `finance-audit`, `visual-qa`, `deploy‑ready`, `safe‑feature`

---

## ✅ Prerequisites
1. **Node.js** ≥ 20 (recommended LTS) 
2. **pnpm** (or npm) – the project uses `pnpm` scripts, but any package manager works.
3. **Git** – for version control.
4. **Git Credential Manager** – to authenticate with GitHub when pushing.
5. **Optional** – a cloud DB (Turso / PostgreSQL) if you plan to migrate away from the local SQLite file.

---

## 🚀 Getting Started (Step‑by‑Step)
### 1. Clone the repository
```bash
git clone https://github.com/irawanrafli99-create/smart-expense-tracker.git
cd smart-expense-tracker
```
### 2. Install dependencies (sandboxed – no network restrictions inside the sandbox)
```bash
pnpm install
```
> **Note**: On Windows the `pnpm` install command runs **outside** the sandbox automatically, per policy.

### 3. Set up environment variables
Create a `.env.local` file (it is ignored by Git per `.gitignore`). Minimal example:
```dotenv
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```
Add any additional keys you need – the app will read them automatically.

### 4. Prepare the SQLite database
```bash
# Backup the default dev DB (handled by db-safe-migrate skill)
pnpm dlx db-safe-migrate   # runs `prisma db push` + backup
```
If you prefer the manual way:
```bash
npx prisma migrate dev --name init   # creates prisma/dev.db
npx prisma generate                # generate Prisma client
```
### 5. Run the development server
```bash
pnpm dev   # starts http://localhost:3000
```
Open the URL in a browser (or let the **visual‑qa** sub‑agent open it for you). You should see the FinTech‑premium UI with:
- **5‑theme Color Palette Switcher** (Indigo, Emerald, Ocean, Sunset, Amethyst) – persists via `localStorage`.
- **Tabungan** category and enlarged summary cards (`TOTAL PENGELUARAN`, `TOTAL TAGIHAN`, `SISA ANGGARAN`).
- **Donut chart** with call‑out labels, hover‑pop‑out, and dynamic center text.
- **Liquid‑wave budget card**, **hover glow**, **odometer counters**, and **Savings Simulation** slider.

### 6. Build for production
```bash
pnpm build   # creates an optimized `.next` folder
```
The **deploy‑ready** skill guarantees the build passes 100 % without errors.

### 7. Deploy (optional)
You can deploy the static build to any hosting that supports Next.js (Vercel, Netlify, Firebase App Hosting, etc.). Example for Vercel:
```bash
npm i -g vercel
vercel login
vercel
```
Follow the CLI prompts – the app will be live on a generated URL.

---

## 📚 Feature Quick Guide
| Feature | How to Use |
| ------- | ---------- |
| **Color Palette Switcher** | Click the palette icon next to the Dark‑Mode toggle in the header. Choose a theme; the UI updates instantly and the choice is saved in `localStorage`.
| **Tabungan Category** | When adding a transaction, select **“Tabungan”** from the category dropdown. The dashboard will now show a dedicated **Tabungan** card.
| **Donut Chart** | Hover over a slice → the slice expands, a call‑out label shows `Nama Kategori XX, YY%`. Clicking a slice filters the transaction list to that category; click again to reset.
| **Liquid‑Wave Budget Card** | The blue wave height reflects the remaining budget percentage 
| **Savings Simulator** | Adjust the daily‑saving slider (Rp 5.000 – Rp 100.000) and watch the projected savings for 1 month & 1 year update in real‑time.
| **Export to Excel** | Press **Export** on the summary card → a `.xlsx` file with two sheets (Ringkasan & Riwayat) is downloaded.

---

## 🤝 Contributing
1. **Create a branch**: `git checkout -b feat/your‑feature`
2. **Run the `safe-feature` skill** before committing – it creates a backup of `prisma/dev.db`, runs `npx tsc --noEmit`, and opens the visual‑qa sub‑agent for you.
3. **Commit** with a clear message (follow Conventional Commits, e.g., `feat: add dark‑mode toggle`).
4. **Push** and open a Pull Request.

The **`.gitignore`** already excludes:
```
.env*
.prisma/*.db*
*.db
node_modules/
.next/
```
so no secret files are ever committed.

---

## 📜 License
MIT – feel free to fork, modify, and ship your own version.

---

*Happy budgeting!*