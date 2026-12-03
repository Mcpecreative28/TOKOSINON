# TOKOSINON — Contract Archive

Indonesian-first game-service storefront for Blood Strike and Echocalypse. Built with Next.js App Router, TypeScript, Neon PostgreSQL, Drizzle ORM and Auth.js Google OAuth.

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Configure `DATABASE_URL` with the Neon pooled PostgreSQL URL.
3. Configure `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `ADMIN_EMAILS` (comma-separated allowlist).
4. Run `npm install`, then `npm run dev`.
5. Apply `drizzle/0000_init.sql` to the Neon database.

## Vercel
Connect this repository to Vercel and add environment variables in Project Settings. Set Google OAuth redirect URI to `https://YOUR_DOMAIN/api/auth/callback/google`. Never commit secrets.

## Current scope
The initial storefront, catalog, WhatsApp order handoff, database schema and protected admin entry are being established. Full admin CRUD, Turnstile-backed testimonial intake, analytics ingestion/dashboard and production verification remain before public launch. No demo reviews or fabricated orders are seeded.