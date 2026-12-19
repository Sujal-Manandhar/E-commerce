# Design System: shopify

## Visual Direction
- **Pattern:** Feature-Rich Editorial Commerce Showcase (Minimalism & Swiss Style grid discipline)
- **Brand Positioning:** Modern Nepal-first premium lifestyle & commerce brand in NPR (`Rs.`)
- **Theme Portability:** All CSS custom properties in `src/app/globals.css` map 1:1 to a future WordPress `theme.json` preset palette and typography scale, and all storefront sections map cleanly to WordPress template parts.

## Color Tokens
| Role | Hex | CSS Variable |
|---|---|---|
| Background | `#FAFAF9` | `--color-background` |
| Foreground | `#0C0A09` | `--color-foreground` |
| Card | `#FFFFFF` | `--color-card` |
| Card Foreground | `#0C0A09` | `--color-card-foreground` |
| Primary | `#1C1917` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#44403C` | `--color-secondary` |
| On Secondary | `#FFFFFF` | `--color-on-secondary` |
| Accent / Highlight | `#A16207` | `--color-accent` |
| On Accent | `#FFFFFF` | `--color-on-accent` |
| Muted Surface | `#F1F0EE` | `--color-muted` |
| Muted Foreground | `#57534E` | `--color-muted-foreground` |
| Border | `#D6D3D1` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| On Destructive | `#FFFFFF` | `--color-on-destructive` |
| Focus Ring | `#1C1917` | `--color-ring` |

## Typography
- **Display / Headings:** `Cormorant` (`500`, `600`, `700`) — `--font-heading`
- **Body / UI / Tabular Pricing:** `Montserrat` (`300`, `400`, `500`, `600`, `700`) — `--font-body`

## Anti-Patterns to Avoid
- Excessive gradients, neon/playful block colors, cluttered cards, emoji icons, layout-shifting hover effects, or missing keyboard focus/error summaries.

## Pre-Delivery Checklist
- SVG icons only via Lucide React (`aria-hidden="true"` when decorative beside text; accessible label when standalone)
- Contrast >= 4.5:1 for all body and muted text
- Responsive breakpoints verified at `375px`, `768px`, `1024px`, `1440px`
- `prefers-reduced-motion` respected on all transitions
- Accessible inline validation (`aria-describedby`) + focusable error summary (`role="alert"`)
