# AdaCurve Design System

## Direction
Preset: Custom Warm Architectural Editorial (adapted from Preset A).
AdaCurve is a real estate and property promoters governance platform combining luxury residential oversight with verified surveillance telemetry.
The theme pairs mild warm cream paper surfaces with charcoal-espresso typography and a singular heritage carmine red accent reserved strictly for primary actions and active state indicators.

## Tokens
Colours:
- `--bg`: `#FAF7F2` (mild cream canvas)
- `--surface`: `#FFFFFF` (pure crisp architectural surface)
- `--subtle`: `#F3EFE7` (recessed warm cream tint for secondary bands and headers)
- `--muted`: `#EAE3D8` (warm sand/linen for neutral badges and hover states)
- `--text`: `#1C1715` (deep warm espresso charcoal)
- `--text-2`: `#4A433E` (secondary warm slate-stone body ink)
- `--text-3`: `#787069` (tertiary warm taupe for metadata and table headers)
- `--line`: `rgba(28, 23, 21, 0.10)` (1px architectural hairline rule)
- `--line-strong`: `rgba(28, 23, 21, 0.20)` (emphasized border on hover)
- `--accent`: `#9E2A2B` (heritage architectural carmine red)
- `--accent-hover`: `#842223` (deepened carmine for button hover/active)
- `--accent-soft`: `#F9EFEF` (delicate cream-rose tint for subtle accent washes)
- `--accent-ink`: `#FFFFFF` (white ink on carmine accent)
- `--status-ok`: `#2B5B3F` (subdued forest sage for verified live / recording)
- `--status-ok-bg`: `#EEF5F0` (soft pale sage surface)
- `--status-warn`: `#9A5B13` (warm ochre amber for standby / notice)
- `--status-warn-bg`: `#FBF4E9` (soft pale amber surface)
- `--status-err`: `#9E2A2B` (aligned carmine for alerts / errors)
- `--status-err-bg`: `#F9EFEF` (soft pale rose surface)
- `--focus`: `#9E2A2B` (accessible focus outline)

Type:
- Display: `"Source Serif 4", Georgia, serif`
- Body: `"Hanken Grotesk", system-ui, -apple-system, sans-serif`
- Mono: `"JetBrains Mono", monospace`
- Weights: `400` (regular) and `500` (medium) exclusively; no bold/semibold/heavy weights.
- Scale: Display `clamp(2rem, 4vw, 3rem)`, H2 `1.75rem`, H3 `1.25rem`, Body Large `1.125rem`, Body `1rem`, Small `0.875rem`, Micro `0.75rem`.

Spacing:
- 4px base scale: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`

Radius:
- Control (buttons, inputs, badges, nav items): `8px` (`rounded-lg`)
- Container (cards, tables, panels): `16px` (`rounded-2xl`)
- Feature / Card Showcase (Minimal Card Standard): `24px` (`rounded-3xl`), inner image `11px` or `7px` concentric (`R - p - 1`).

Shadow:
- Reserved solely for dropdowns, popovers, and mobile drawer: `0 1px 2px rgba(28, 23, 21, 0.04), 0 8px 24px rgba(28, 23, 21, 0.06)`.
- Cards and panels use 1px hairline `--line` borders with zero drop shadow.

Motion:
- `150ms` and `200ms`, `cubic-bezier(0.2, 0, 0, 1)`. Zero parallax, zero perpetual float, `prefers-reduced-motion` respected.

## Layout
- App shell: Fixed 256px left sidebar on desktop (`16rem`), collapsing to slide-over drawer under `1024px`.
- Top header: `64px` high (`4rem`), hairline bottom border, breadcrumb trail + search + status pill.
- Main container: Max `72rem` centered, responsive padding (`16px` mobile, `24px` tablet, `32px` desktop), `24px` grid gutters.

## Components
- Primary Button: `--accent` fill, `--accent-ink` text, `40px` height (`h-10`), `8px` radius, `500` weight, `20px` horizontal padding. One primary CTA per screen view.
- Secondary / Outline Button: transparent background, `1px` `--line` border, `40px` height, `8px` radius, hover fills `--muted`.
- Input: `44px` height (`h-11`), `1px` `--line` border, `8px` radius, `--surface` fill, `2px` `--focus` ring with `2px` offset.
- Card: `--surface` fill, `1px` `--line` border, `16px` or `24px` radius, `24px` padding, zero shadow; hover transitions border to `--line-strong` without spatial movement.
- Table: hairline row dividers (`--line`), no zebra striping, uppercase micro header in `--text-3`, tabular numerals.
- Badge: at most one per card, subtle `--muted` or `--subtle` fill, `500` weight, `8px` radius.

## Page patterns
- Auth: Centered single-column or split architectural panel on `--bg` mild cream, clean serif headline, calm trust narrative, single carmine primary sign-in button.
- Dashboard: Page heading + single primary CTA top right, 3-to-4 metric spec cards, active property portfolio cards using Minimal Card Spec Sheet archetype, and concise movement audit log.
- Live Streams: Grouped by property estate, 16:9 framed feeds with hairline border, calm `--subtle` standby overlay (no alarm red) with single carmine action button to activate stream lease.

## Decisions log
- 2026-11-30: Replaced dark navy/gold theme with warm mild cream (`#FAF7F2`) and heritage architectural carmine red (`#9E2A2B`) palette using Source Serif 4 + Hanken Grotesk per pro-web-design and minimal-card-design skills.
