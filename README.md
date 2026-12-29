# BHASKAR ELECTRONICS — Business Website

Full-stack business website for **BHASKAR ELECTRONICS** (Owner: Virendra Bhaskar), Kanker, Chhattisgarh.

## Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend:** Next.js Route Handlers (REST API), Zod validation, Redis-backed rate limits with in-memory fallback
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

## Admin and inquiry experience
- The admin dashboard is available at `/bhaskarelectronicsCNTRL/login`; the route name is not an authorization boundary. Keep the signed HTTP-only session and rate limits enabled.
- Inquiry results are fetched in pages of 50. The dashboard preloads the next page when the reader reaches the 30th item and also offers a manual load-more control.
- The app uses Redis through Upstash REST when both `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured. Public settings and services are cached for 60 seconds and invalidated on admin edits. If Redis is not configured or temporarily unavailable, a small per-process memory cache is used.
- Admins can add staff accounts in **Staff Access**. Stopping a staff account increments its session version; protected requests reject existing sessions immediately. Staff can manage inquiries/services but cannot manage users or security controls.
- Google OAuth is not enabled by default. Configure a Google OAuth Web client with callback `${NEXT_PUBLIC_SITE_URL}/api/admin/auth/google/callback`, then set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` on the server. An admin can enable it in Settings. Only active existing admin/staff accounts with a verified matching Google email can use it. Client secrets stay in server environment variables.
- **Security & Activity** records sign-ins, inquiry submissions, and admin changes; network identifiers are salted hashes, not raw IPs. Rate-limit events appear as higher-severity alerts. Admins can review alerts, pause/resume inquiry intake or admin operations, and block/unblock a hashed network identifier. Blocks can affect people sharing a network. This is rule-based monitoring, not an AI behavior model.

## Transport and encryption
- Use HTTPS at the hosting edge; production responses send HSTS, and admin sessions use HTTP-only, same-site cookies.
- API paths and source code are not meaningfully made secret by encrypting their names or contents. TLS protects data in transit; MongoDB Atlas provides encryption at rest when configured by the database provider. Application passwords are bcrypt-hashed and session cookies are HMAC-signed. Never publish decryption keys or secrets in project documentation.
