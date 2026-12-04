# TOKOSINON — Contract Archive

**Website:** https://tokosinon.vercel.app  
**Vercel project:** https://vercel.com/ryoga9753-1916s-projects/tokosinon  
**Source:** https://github.com/Mcpecreative28/TOKOSINON

Indonesian-first game-service storefront for Blood Strike and Echocalypse. Built with Next.js App Router, TypeScript, Neon PostgreSQL, \`pg\`, and Auth.js dependencies.

## Local setup

1. Copy \`.env.example\` to \`.env.local\`.
2. Set \`DATABASE_URL\` to the pooled Neon PostgreSQL connection string.
3. Run \`npm ci\`.
4. Apply \`drizzle/0000_init.sql\` to a new database. The schema and seed statements are idempotent.
5. Run \`npm run dev\`.

## Vercel

The Vercel project is deployed from the GitHub source through explicit deployment requests. Automatic Git push integration still needs to be connected under **Project Settings → Git**. Select the existing repository \`Mcpecreative28/TOKOSINON\`; do not create another Vercel project.

The production project has server-side \`DATABASE_URL\`, \`AUTH_SECRET\`, and \`ANALYTICS_HASH_SECRET\` configured. Google OAuth still requires \`AUTH_GOOGLE_ID\`, \`AUTH_GOOGLE_SECRET\`, and the admin email allowlist.

Google OAuth callback URL: \`https://tokosinon.vercel.app/api/auth/callback/google\`.

## Implemented

- Responsive storefront and day/night theme.
- Live product, tier, and active-discount reads from Neon.
- WhatsApp order handoff with a stable reference code and discounted price breakdown.
- Public testimonials limited to approved database records; no sample reviews.
- Daily page-view analytics using HMAC-pseudonymized visitor identifiers, without storing raw IP addresses.
- Sitemap, robots policy, custom favicon, and not-found page.

## Remaining before public launch

- Google OAuth credentials and admin allowlist.
- Admin dashboard and CRUD workflows for products, discounts, testimonials, settings, and analytics.
- Public testimonial submission with Turnstile verification.
- Persisted order records and status management.
- Dependency audit remediation and end-to-end security/performance verification.

Never commit environment secrets or customer credentials.
