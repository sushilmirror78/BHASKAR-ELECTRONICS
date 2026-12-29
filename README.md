# BHASKAR ELECTRONICS — Business Website

Full-stack business website for **BHASKAR ELECTRONICS** (Owner: Virendra Bhaskar), Kanker, Chhattisgarh.

## Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend:** Next.js Route Handlers (REST API), Zod validation, in-memory rate limiting
- **Database:** MongoDB / MongoDB Atlas via Mongoose ODM
- **Auth:** `bcryptjs` password hashing + HMAC-SHA256 signed HTTP-only secure cookies

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in your values:
   - `MONGODB_URI` — MongoDB Atlas or local MongoDB connection string
   - `SESSION_SECRET` — Strong random string (min 32 chars)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — Initial admin user for seeding
   - `NEXT_PUBLIC_SITE_URL` — Public site URL (for sitemap, robots, and Open Graph)
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed initial services, business settings, and admin user:
   ```bash
   npm run seed
   ```
4. Run locally:
   ```bash
   npm run dev
   ```
5. Production build:
   ```bash
   npm run build && npm start
   ```

## Brand Logo
The supplied BHASKAR mark is stored at `public/logo-mark.png` and displayed with the BHASKAR ELECTRONICS wordmark through `src/components/BrandLogo.tsx` across the public site and admin pages.

## Deployment (Vercel + MongoDB Atlas)
1. Push this project to a Git repository and import it into Vercel.
2. Add all variables from `.env.example` in Vercel **Project Settings → Environment Variables**.
3. Run `npm run seed` once against your Atlas `MONGODB_URI` to create the initial 10 services, `SiteSettings`, and admin account.
4. For service image uploads in serverless production, enter hosted image URLs in the Admin Services modal (local disk uploads work in self-hosted/local environments).
