# TOKOSINON — Contract Archive

**Website:** https://tokosinon.vercel.app  
**Vercel project:** https://vercel.com/ryoga9753-1916s-projects/tokosinon  
**Source:** https://github.com/Mcpecreative28/TOKOSINON

Indonesian-first game-service storefront for Blood Strike and Echocalypse. Built with Next.js App Router, TypeScript, Neon PostgreSQL, `pg`, Drizzle ORM, and Auth.js.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL` to the pooled Neon PostgreSQL connection string.
3. Run `npm ci`.
4. Apply `drizzle/0000_init.sql` to a new database.
5. Run `npm run dev`.

## Vercel environment

Required server-side variables:

- `DATABASE_URL`
- `AUTH_SECRET`
- `ANALYTICS_HASH_SECRET`

Google OAuth and admin access:

- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `ADMIN_EMAILS` — comma-separated Google account email addresses with admin access.
- `EDITOR_EMAILS` — optional comma-separated editor addresses.

Google OAuth callback URL: `https://tokosinon.vercel.app/api/auth/callback/google`.

Cloudflare Turnstile for public testimonials:

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- `TURNSTILE_SECRET_KEY`

Add both Turnstile keys to Vercel Production and Preview environments. Allow the hostname `tokosinon.vercel.app`. Testimonial submissions stay disabled until both keys and the database update are configured.

## Implemented

- Responsive storefront with day/night theme and ocean-blue accent.
- Live product, price-tier, and active-discount reads from Neon.
- Server-priced order creation, per-visitor request throttling, and WhatsApp handoff.
- Google OAuth allowlists and role-aware admin access foundation.
- Admin order ledger and status management.
- Admin product, discount, testimonial moderation, site settings, and analytics pages.
- Public testimonial form protected by Cloudflare Turnstile; new submissions enter the moderation queue.
- Approved testimonials only on the public page.
- Daily page-view analytics with HMAC-pseudonymized visitor identifiers.
- Sitemap, robots policy, custom favicon, and not-found page.

Never commit environment secrets or customer credentials.
