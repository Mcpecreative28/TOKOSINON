# TOKOSINON — Contract Archive

**Production preview:** https://tokosinon.vercel.app  
**Vercel project:** https://vercel.com/ryoga9753-1916s-projects/tokosinon  
**Source:** https://github.com/Mcpecreative28/TOKOSINON

Indonesian-first game-service storefront for Blood Strike and Echocalypse. Built with Next.js App Router, TypeScript, Neon PostgreSQL, Drizzle ORM and Auth.js Google OAuth.

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Configure `DATABASE_URL` with the Neon pooled PostgreSQL URL.
3. Configure `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `ADMIN_EMAILS` (comma-separated allowlist).
4. Run `npm install`, then `npm run dev`.
5. Apply `drizzle/0000_init.sql` to the Neon database.

## Vercel
The first production deployment is live at the URL above. The Vercel project currently receives deployments from the GitHub source through an explicit deployment request; automatic Git push integration still needs to be connected under **Vercel → Project Settings → Git**. Select the existing repository `Mcpecreative28/TOKOSINON`; do not create another Vercel project.

Set environment variables in Vercel Project Settings. Set the Google OAuth redirect URI to `https://tokosinon.vercel.app/api/auth/callback/google`. Never commit secrets.

## Current scope
The storefront, catalog, transparent base pricing, WhatsApp order handoff, database schema, theme switch, SEO sitemap/robots, and custom 404 page are in place. Admin CRUD, Google OAuth allowlist, live Neon connection from the app, active discount calculation, Turnstile-backed testimonial intake, analytics ingestion/dashboard, dependency remediation and production security verification remain before a full public launch. No demo reviews or fabricated orders are seeded.
