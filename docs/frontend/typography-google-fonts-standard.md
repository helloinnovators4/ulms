# ULMS typography system

## Ecosystem-wide font standard

All ULMS browser interfaces use **Inter**, delivered through Google Fonts, as the primary user-interface typeface. Apply it consistently to learner and faculty portals, academic and administrative workspaces, institutional services, MAC, MAD and future module workspaces.

The web application loads Google Fonts CSS2 Inter with weights 400, 500, 600, 700 and 800 using `font-display: swap`. The global CSS retains system sans-serif fallbacks so the interface remains legible when Google Fonts is unavailable, including offline/PWA use.

## Implementation rules

- Use the global Inter family; do not introduce module-specific font families.
- Apply it to headings, body copy, navigation, cards, tables, dialogs, forms and status labels.
- Establish hierarchy through weight, size, line-height and spacing, not a second display font.
- Keep the system fallback stack available for offline and restricted networks.
- If Content Security Policy is enabled, allow `fonts.googleapis.com` in `style-src` and `fonts.gstatic.com` in `font-src`.
- Independently deployed ULMS web clients must adopt the same family, weights and fallback behavior.

## Current implementation

- `apps/web/index.html`: Google Fonts preconnects and Inter stylesheet.
- `apps/web/src/styles.css`: Inter global font family and inherited form typography.

This establishes the shared standard for this repository. It does not claim that every independently deployed or embedded client has already been migrated; those surfaces remain part of frontend parity acceptance.
