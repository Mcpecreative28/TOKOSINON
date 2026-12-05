# TOKOSINON — Design direction

This file is the product-specific visual direction. It takes precedence over generic style defaults. Read together with `.agents/skills/tokosinon-design/SKILL.md`.

## Product

TOKOSINON is a storefront for game services, including Blood Strike and Echocalypse. The interface should help customers understand a service, compare options, place an order, read genuine customer experiences, and contact support.

## Brand character

- Calm, confident, direct, dependable.
- Game-aware without looking like a generic esports overlay or cyberpunk dashboard.
- Editorial and tactile rather than glossy for its own sake.
- Friendly Indonesian language, with clear information before decoration.

## Visual identity

- Keep the existing TOKOSINON logo and ocean-blue brand direction.
- Use the actual design tokens and assets in the repository as the source of truth; do not invent replacement brand colors.
- Keep typography purposeful and restrained. Use the current display and body roles consistently; reserve mono styling for genuinely technical metadata.
- Build hierarchy with scale, spacing, contrast, and composition rather than all-caps labels, gradient text, or glow.
- Surfaces should feel grounded. Glass blur is an occasional accent, never a treatment applied to every card, navigation item, modal, and control.
- Use varied but related compositions across routes. A contact page, order flow, FAQ, and testimonial page have different jobs and should not share a single template.

## Experience principles

- The order path is the most important customer journey. Keep service, price, required details, payment, and next steps understandable.
- Contact information must be easy to find and readable on mobile.
- Testimonials must be genuine, moderated, and clearly distinguished from empty states. Never fabricate reviews, ratings, or customer identities.
- FAQ answers should be direct and practical.
- Custom selects, dialogs, alerts, and notifications must remain accessible and behave predictably with keyboard and touch.
- Motion is quiet and purposeful. Respect reduced-motion settings.
- Sound is optional and user-controlled; never autoplay.

## Avoid

- Generic AI marketing copy and unsupported claims.
- Repeated eyebrow labels, random English terminology, and decorative microcopy.
- Three identical icon cards as a default section pattern.
- Excessive glassmorphism, blur, glow, gradients, pills, or soft shadows.
- Floating orbs, grid overlays, and animation that exists only to make the page look busy.
- Fake metrics, fake reviews, fake urgency, or invented guarantees.
- Clipped headings, horizontal scrolling, browser-default controls where custom design is required, and inaccessible custom replacements.

## Responsive targets

Review at 320, 390, 768, 1024, and 1440 CSS pixels. Mobile is a first-class layout, not a compressed desktop page. Headlines must wrap naturally and remain fully visible.
