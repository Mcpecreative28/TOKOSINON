# Repository instructions

For any frontend, UI, UX, visual, or customer-facing copy task:

1. Read `DESIGN.md` before making design decisions. Treat its YAML front matter as the canonical machine-readable design tokens and its Markdown sections as the product-specific rationale.
2. Run `npm run design:lint` after changing `DESIGN.md`; fix all errors and review warnings before merging.
3. Use `npm run design:export:css` when a Tailwind v4 token export is useful. Do not blindly replace the runtime theme CSS: TOKOSINON has separate dark/light semantic variables and exports must be reviewed before integration.
4. Read `.agents/skills/tokosinon-design/SKILL.md` and apply its Delivery Gate.
5. Inspect the existing route and preserve working product behavior, data, forms, handlers, and permissions.
6. Prefer precise, product-specific design over generic templates or decorative effects.
7. Verify responsive layouts and interactions. State honestly which checks were run.

For backend-only tasks, use the relevant engineering guidance and do not apply visual redesign rules unless the change affects a user-facing surface.
