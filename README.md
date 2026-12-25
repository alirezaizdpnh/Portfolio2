# Portfolio & Block-Based Case Study CMS (Cloudflare Pages + D1 + R2)

A modular, entity-driven, full-stack portfolio and block-based Case Study CMS designed for UI/UX and Graphic Designers.

## Architecture Overview

- **Frontend (`src/`)**: React + TypeScript + Tailwind CSS.
  - **Public UI (`src/components/public/` & `src/components/blocks/`)**: Clean UI placeholders completely decoupled from CMS logic so you can apply your custom design freely.
  - **Admin CMS (`src/pages/admin/` & `src/components/admin/`)**: Email/password login, dashboard with publish/homepage toggles and ordering, 6-type block builder (with per-block `LTR / EN` and `RTL / FA` Vazirmatn typography), and visual Media Library modal.
- **Backend (`functions/api/`)**: Cloudflare Pages Functions (Serverless API).
  - **Database (`schema.sql`)**: Cloudflare D1 (SQLite).
  - **Assets Storage**: Cloudflare R2 bucket (`portfolio-assets`) under `assets/` prefix.
  - **Auth**: HMAC-SHA256 JWT stored in `HttpOnly` cookies (zero external crypto dependencies).

---

## 1. Quick Local Preview (Frontend Only with Mock Data)

```bash
npm install
cp .env.example .env
# Ensure VITE_USE_MOCK_API=true in .env
npm run dev
```

- Public site: `http://localhost:5173`
- Admin CMS: `http://localhost:5173/admin/login`
- Mock credentials: `admin@portfolio.com` / `admin123`

---

## 2. Full-Stack Cloudflare Deployment

### Step 1: Create D1 Database & Apply Schema
```bash
npx wrangler d1 create portfolio-db
```
Copy the returned `database_id` into `wrangler.toml`, then run:
```bash
npx wrangler d1 execute portfolio-db --remote --file=./schema.sql
```

### Step 2: Create R2 Bucket for Assets
```bash
npx wrangler r2 bucket create portfolio-assets
```

### Step 3: Configure Cloudflare Pages Project
1. Push this repository to GitHub.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. In **Settings → Functions → Bindings**:
   - Add **D1 database binding**: Variable name `DB` → select `portfolio-db`.
   - Add **R2 bucket binding**: Variable name `ASSETS_BUCKET` → select `portfolio-assets`.
5. In **Settings → Environment Variables (Production)**:
   - `VITE_USE_MOCK_API` = `false`
   - `ADMIN_EMAIL` = your admin email
   - `ADMIN_PASSWORD` = your strong admin password (encrypt as Secret)
   - `JWT_SECRET` = a random 32+ character string (encrypt as Secret)

Deploy and visit `https://your-domain.pages.dev/admin/login`.
