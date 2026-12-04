# TOKOSINON — Contract Archive

**Website:** https://tokosinon.vercel.app  
**Vercel project:** https://vercel.com/ryoga9753-1916s-projects/tokosinon  
**Source:** https://github.com/Mcpecreative28/TOKOSINON

Indonesian-first game-service storefront for Blood Strike and Echocalypse. Built with Next.js App Router, TypeScript, Neon PostgreSQL, \`pg\`, Drizzle ORM, and Auth.js.

## Local setup

1. Copy \`.env.example\` to \`.env.local\`.
2. Set \`DATABASE_URL\` to the pooled Neon PostgreSQL connection string.
3. Run \`npm ci\`.
4. Apply \`drizzle/0000_init.sql\` to a new database. Schema and seed statements are idempotent.
5. Run \`npm run dev\`.

## Vercel

The Vercel project is deployed from GitHub through explicit deployment requests. Automatic Git push integration still needs to be connected under **Project Settings → Git**. Select the existing repository \`Mcpecreative28/TOKOSINON\`; do not create another Vercel project.

Server-side \`DATABASE_URL\`, \`AUTH_SECRET\`, and \`ANALYTICS_HASH_SECRET\` are configured. Google OAuth still requires \`AUTH_GOOGLE_ID\`, \`AUTH_GOOGLE_SECRET\`, and an \`ADMIN_EMAILS\` allowlist. Optional editor accounts use \`EDITOR_EMAILS\`.

Google OAuth callback URL: \`https://tokosinon.vercel.app/api/auth/callback/google\`.

## Implemented

- Responsive storefront and day/night theme.
- Live product, tier, and active-discount reads from Neon.
- Server-priced order creation, per-visitor request throttling, and WhatsApp handoff.
- Public testimonials limited to approved database records; no sample reviews.
- Daily page-view analytics using HMAC-pseudonymized visitor identifiers, without storing raw IP addresses.
- Google OAuth/Auth.js and role-aware admin access foundation.
- Sitemap, robots policy, custom favicon, and not-found page.

## Remaining before public launch

- Google OAuth credentials and admin email allowlist.
- Admin CRUD for products, discounts, testimonials, site settings, and detailed analytics.
- Public testimonial submission with Turnstile verification.
- Full end-to-end security, dependency, and performance verification.

Never commit environment secrets or customer credentials.
