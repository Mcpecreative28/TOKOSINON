---
name: tokosinon-design-quality
description: Use when designing, redesigning, reviewing, polishing, or writing UI and UX copy for TOKOSINON. Combines anti-slop filtering, design critique, brand-specific frontend craft, accessibility, responsive quality, and production verification.
---

# TOKOSINON Design Quality

Use this skill for every user-facing TOKOSINON change. Treat it as a working standard, not a visual preset. Do not blindly copy layouts, themes, colors, components, or effects from any reference.

## Source principles

This project guide is a synthesis of the following public projects. Their original instructions remain authoritative for their own tools and licenses; this file records the practical principles adopted for TOKOSINON.

- Anti-slop: https://github.com/miqdadbadjuber/anti-slop
- Impeccable: https://github.com/pbakaus/impeccable
- Taste Skill: https://github.com/Leonxlnx/taste-skill
- Hallmark: https://github.com/Nutlope/hallmark

## 1. Start with the actual product

TOKOSINON is a storefront for game services. Design for people who want to understand a service, compare what is offered, place an order, and get support.

Before editing:
1. Read this file and the root `DESIGN.md`.
2. Inspect the target route, shared components, current tokens, responsive rules, and relevant data flow.
3. Identify the visitor's task and the one primary action for that screen.
4. Record what must remain: routes, links, form fields, names, IDs, handlers, analytics hooks, data calls, validation, admin review, and actual product facts.
5. Pick a narrow target. Improve the weakest real problem first; do not redesign unrelated areas as collateral.

Never invent prices, stock, order counts, review counts, customer quotes, ratings, response times, guarantees, or service capabilities.

## 2. Anti-slop filter

Reject patterns that are decorative substitutes for product thinking:

- Generic AI phrases, hype, inflated promises, empty superlatives, fabricated social proof, and abstract corporate wording.
- Repeating the same hero + three cards + CTA composition on every route.
- An eyebrow label above every heading, excessive tracked uppercase microcopy, random English jargon, or ornamental labels that explain nothing.
- One highlighted italic word in an otherwise roman heading, arbitrary gradient text, decorative status dots, emoji pretending to be icons, and fake dashboard metrics.
- Identical cards with icon tiles above every heading; cards nested inside cards; excessive pill radii; shadows and glow on every element.
- Purple/blue neon gradients, floating blurred orbs, grid overlays, and glass blur used as a default rather than for a clear reason.
- Unnecessary animation, autoplay audio, carousels, marquee loops, counters, cursor-follow effects, and scroll-jacking.

Every visual element must clarify hierarchy, communicate real information, support an action, or establish a deliberate brand detail. If it does none of these, remove it.

## 3. Brand and visual direction

- Preserve TOKOSINON's actual logo, ocean-blue brand direction, current product identity, and useful existing visual assets.
- Do not reinterpret the brand as a generic cyberpunk dashboard or generic AI SaaS template.
- Prefer a calm, confident, editorial storefront with game-service character: precise typography, strong composition, clear pricing/order information, and restrained details.
- Keep the palette small: brand anchor, page/surface colors, readable text, and one purposeful accent. Use the project's tokens; no scattered hard-coded colors.
- Use a deliberate type system: display, body, and at most one utility/mono role. Do not use a font merely because it looks fashionable.
- Establish a spacing and radius scale. Different component roles should not all look like pills or floating cards.
- Glass is an accent, not the whole design language. Limit prominent blur surfaces to one or two per screen. Most content surfaces should remain grounded and readable.
- Use shadows only to communicate elevation. Prefer clear surface contrast, borders, and spacing over glow.

## 4. Composition and layout

- Give each route a composition suited to its purpose. Do not repeat the same section order by habit.
- Establish a clear first-screen hierarchy: useful headline, concise explanation, primary action, and relevant product/context visual.
- Balance visual density with meaningful empty space; do not leave large empty areas merely to imitate an award-site design.
- Keep content edges aligned and use a consistent container.
- Use asymmetric composition only when it improves reading or highlights real content.
- At narrow widths, reflow content intentionally. Never solve mobile overflow by shrinking everything.
- Headings must wrap naturally at 320px and never clip, collide with decorative elements, or force horizontal scrolling.
- Forms should be grouped by task, use explicit labels, useful examples, inline validation, and clear pending/success/error states.
- Empty states must explain what is absent and what the visitor can do next. Do not use fabricated sample reviews or fake content to fill space.

## 5. Interaction and motion

- Motion should explain state, give feedback, or add a single memorable moment. It must not compete with reading or ordering.
- Prefer short, calm transitions on opacity and transform. Never use `transition: all`; do not animate layout dimensions or positional properties when a transform can do the job.
- No perpetual movement unless it communicates live information. Background motion should be subtle, slow, low-contrast, and disabled or simplified under `prefers-reduced-motion`.
- Respect touch devices: no hover-only information or interactions.
- Every control needs hover, focus-visible, active, disabled, loading, success, and error states where applicable.
- Do not make sound autoplay. Audio must be opt-in, clearly labelled, pausable, and quiet by default.
- Use native semantics and keyboard interaction. Do not replace browser affordances with inaccessible custom controls.

## 6. Copy and language

- Write in natural Indonesian for Indonesian customers unless the user chooses another language.
- Use words customers actually use: layanan, harga, pesanan, akun, pembayaran, bantuan, ulasan.
- Avoid awkward jargon such as contract, operations desk, control room, archive, or other English labels when a simple Indonesian term works.
- Make each sentence answer a real question: what is offered, what the customer needs, what happens next, or how to get help.
- Do not add claims that are not supported by the app or business.
- Keep headings specific and short enough to fit the intended screen. Break lines intentionally; do not rely on clipping or tiny type.
- Error messages should say what happened and what the user can do. Success messages should confirm only an action that actually succeeded.

## 7. Accessibility and device support

- Verify normal text contrast at WCAG AA (4.5:1); large text and meaningful non-text controls at least 3:1.
- Every interactive element must be keyboard reachable and have a visible focus indicator.
- Preserve semantic headings, labels, button names, alt text, and form associations.
- Do not disable zoom, selection, copy, context menus, or browser developer tools as a security measure. These are not real content protection and can harm accessibility.
- Never expose secrets, private data, admin-only records, or privileged API credentials in client HTML or JavaScript.
- Test at minimum 320, 390, 768, 1024, and 1440 CSS pixels. Check portrait and landscape where relevant.
- Avoid horizontal overflow, clipped headings, overlapping controls, sticky elements that hide content, and touch targets that are too small.
- Respect `prefers-reduced-motion`, system text scaling, and keyboard focus.

## 8. Production engineering

- Preserve existing application behavior unless the user explicitly asks to change it.
- Do not delete or replace routes, forms, handlers, field names, IDs, data-testid attributes, analytics, or business logic without an approved plan.
- Keep components cohesive; do not add a dependency for a small effect that CSS or existing utilities can handle.
- Avoid duplicate CSS overrides and append-only patch piles. Edit the source rule or component that owns the behavior.
- Do not weaken validation, authorization, rate limits, anti-abuse controls, or admin review to make a UI look simpler.
- Check console/build errors, broken links, form submission, loading and error states, and production behavior.
- A successful compile is not visual verification. Inspect rendered pages at phone and desktop sizes before claiming visual quality.

## 9. Review vocabulary

Use the Impeccable review mindset when useful:
- `critique`: assess hierarchy, clarity, task completion, consistency, and visual distinction.
- `audit`: inspect accessibility, responsiveness, performance, and edge cases.
- `polish`: finish details without changing the visual direction.
- `quieter`: reduce noise and effects.
- `distill`: remove elements that do not earn their place.
- `typeset`: fix hierarchy, measure, line-height, and wrapping.
- `layout`: fix rhythm, alignment, and responsive composition.
- `animate`: add only purposeful interaction motion.
- `clarify`: rewrite confusing labels and messages.
- `adapt`: verify each breakpoint and device behavior.
- `optimize`: reduce rendering, CSS, image, and script cost.
- `harden`: handle errors, validation, localization, and edge cases.

These are review lenses, not claims that the Impeccable CLI is installed.

## 10. Delivery gate

Before calling UI work complete, report and verify:

1. **Purpose:** the visitor's task and primary action are obvious.
2. **Specificity:** the result feels like TOKOSINON, not a reusable template.
3. **Hierarchy:** one clear lead; no competing decoration.
4. **Copy:** natural, accurate, concise Indonesian; no invented facts.
5. **Responsive:** no clipping or horizontal overflow at 320/390/768/1024/1440.
6. **Accessibility:** contrast, keyboard, focus, labels, reduced motion.
7. **Interaction:** controls work in pending/success/error/disabled states.
8. **Performance:** no needless packages, heavy effects, or perpetual expensive animation.
9. **Regression:** routes, links, form fields, handlers, and data behavior remain intact.
10. **Evidence:** state which checks were actually run. Never claim a browser/device inspection that did not happen.

Fix all blockers before delivery. If a check could not be run, state that limitation plainly.
