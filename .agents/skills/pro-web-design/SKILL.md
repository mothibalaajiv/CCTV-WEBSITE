---
name: pro-web-design
description: Designs and builds stunning, clean, consistent professional websites and UI (landing pages, marketing sites, dashboards, web apps, components) from a locked design system, without the generic AI-generated look. Use whenever the user asks to design, build, restyle, polish or review any page, layout, component or frontend UI, even if they do not mention design.
---

# Pro Web Design

The bar: a visitor should think a design studio made this. Not "which AI made this". Quality comes from a small set of decisions made once and applied everywhere, not from effects.

## Five rules

1. **System before screens.** Create `DESIGN.md` and the token file first. Every page and component reads from them. Consistency is the product.
2. **Restraint.** One font pairing, one accent colour, two radii, one shadow style, one icon set. Spend boldness in a single place per page (the hero type, one visual) and keep everything else quiet.
3. **Real content.** Write specific copy for the actual product. No lorem ipsum, no filler, no invented statistics, logos or testimonials.
4. **Hierarchy from size, space and weight.** Not from boxes, borders, gradients or colour.
5. **Look before you ship.** Open the page in the browser and screenshot it. Never deliver a design you have not seen rendered.

## Workflow

**0. Brief.** Work out the product, audience, the page's one job, and the tone. If the subject is missing, ask one short question. Otherwise state your assumptions in two lines and continue.

**1. References.** Open 2 real sites in the same category in the browser (for example Linear, Stripe, Vercel, Notion, Apple, Anthropic, Framer). Study structure, spacing, type scale and rhythm. Do not copy their copy, assets, logos or branding.

**2. Direction.** Pick one preset below (or a custom one the user asked for) and write 3 lines: theme, type roles, how the accent is used. Name specific choices, never "clean and modern".

**3. Lock the system.** Write `DESIGN.md` (template at the end) and put tokens in one file (`tokens.css` or the Tailwind theme). Nothing else may define colours, sizes, radii or shadows.

**4. Build primitives first.** Button, input, card, nav, section wrapper, footer. Then compose pages from primitives only. If you need a value that does not exist, add a token to `DESIGN.md` first, then use it.

**5. Verify.** Run the app, then capture screenshots at 1440, 768 and 390 px wide (and dark mode if the design has it). Compare against the checklist below, fix, and re-capture. Do up to three passes. Run the consistency audit commands.

**6. Report.** Two or three sentences: direction chosen, what to review, and any assumptions.

## Presets

Choose one. Keep the structure, swap values only if the user gives a brand.

**A. Warm editorial** (calm, human, Claude-like). Serif headlines, paper surfaces, clay accent.
```css
--bg:#FAF9F5; --surface:#FFFFFF; --subtle:#F5F4ED; --muted:#F0EEE6;
--text:#141413; --text-2:#3D3D3A; --text-3:#73726C;
--line:rgba(31,30,29,.15); --accent:#C6613F; --accent-ink:#FFFFFF;
--font-display:"Source Serif 4",Georgia,serif; --font-body:"Hanken Grotesk",system-ui,sans-serif;
```
Dark: bg `#262624`, surface `#30302E`, text `#FAF9F5`, line `rgba(222,220,209,.15)`, accent `#D97757`.

**B. Crisp light** (precise, product-led, Stripe/Linear light). Sans only, white canvas, cobalt accent.
```css
--bg:#FFFFFF; --surface:#FFFFFF; --subtle:#F7F7F8; --muted:#EFEFF1;
--text:#0B0B0F; --text-2:#4B4B55; --text-3:#6B6B76;
--line:#E6E6EA; --accent:#2F5BEA; --accent-ink:#FFFFFF;
--font-display:"Geist",system-ui,sans-serif; --font-body:"Geist",system-ui,sans-serif; --font-mono:"Geist Mono",monospace;
```

**C. Quiet dark** (technical, developer tools). Near-black, hairlines, one cool accent.
```css
--bg:#0B0B0C; --surface:#141416; --subtle:#101012; --muted:#1C1C1F;
--text:#EDEDEF; --text-2:#A1A1AA; --text-3:#8A8A94;
--line:rgba(255,255,255,.08); --accent:#6C8CFF; --accent-ink:#0B0B0C;
--font-display:"Geist",system-ui,sans-serif; --font-body:"Geist",system-ui,sans-serif; --font-mono:"Geist Mono",monospace;
```

Other pairings that work: Instrument Serif + Instrument Sans; Fraunces + DM Sans; Plus Jakarta Sans alone. Never load more than two families plus one mono.

## Foundations

**Spacing.** 4px base. Allowed steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. No other values.

**Layout.** Container max 72rem (text pages 44rem). 12-column grid, 24px gutters on desktop, 16px side padding on mobile. Section padding 96 to 128px desktop, 56 to 72px mobile. Align everything to the grid: left edges must line up down the page.

**Type scale** (ratio about 1.25, rem):

| Role | Size | Line height | Notes |
|---|---|---|---|
| Display | clamp(2.5rem, 6vw, 4.5rem) | 1.05 | tracking -0.02em, weight 400 to 500 |
| H2 | clamp(1.75rem, 3.5vw, 2.5rem) | 1.15 | tracking -0.015em |
| H3 | 1.25rem | 1.3 | weight 500 |
| Body large | 1.125rem | 1.6 | intro paragraphs |
| Body | 1rem | 1.6 | `--text-2` |
| Small | 0.875rem | 1.5 | `--text-3` |

Only weights 400 and 500 (600 at most for a tiny label). Line length 60 to 72 characters. `text-wrap: balance` on headings, `pretty` on paragraphs. Sentence case everywhere. `tabular-nums` on numbers in tables and stats.

**Colour.** Neutral ramp does 95% of the work. One accent for primary actions, links and one highlight per screen. Semantic colours (success, warning, danger) only for status. Never pure `#000` text on pure `#FFF` for long reading in preset A. Contrast 4.5:1 for text, 3:1 for UI.

**Shape.** Two radii: 8px for controls, 16px for containers (24px for a hero panel). Nested radius equals outer radius minus padding. Borders are 1px hairlines from `--line`. One shadow only: `0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06)`, reserved for menus, modals and floating elements. Cards use borders, not shadows.

**Icons.** One set (Lucide), 1.5px stroke, 20px, `currentColor`. No emoji as icons.

**Imagery.** No stock photos, no 3D blobs, no generated gradient art. Show the product itself: build real UI panels in HTML and CSS with believable data, framed in a bordered surface. If a photo is required, use a single high-quality one, full-bleed or in a rounded container, never a collage.

**Motion.** Only responsive motion: hover, focus, open, close, state change. 120 to 200ms, `cubic-bezier(.2,0,0,1)`. At most one deliberate entrance on the hero. No parallax, floating shapes, marquee gimmicks or fade-up on every section. Respect `prefers-reduced-motion`.

## Components

| Component | Spec |
|---|---|
| Primary button | accent fill, 40px high (48px on touch), 8px radius, 500 weight, 20 to 24px padding. One per view. |
| Secondary button | transparent, 1px `--line` border, same height. Hover fills `--muted`. |
| Link | `--text` with underline offset 3px, or accent colour in running text. |
| Input | 44px high, 1px border, 8px radius, label above, helper text below, visible focus ring (2px, 2px offset, blue-ish and high contrast). |
| Card | `--surface`, 1px border, 16px radius, 24px padding, no shadow. Hover: border darkens, nothing moves. |
| Nav | 64px high, logo left, links centre or right, one primary button right. Sticky with a 1px bottom border once scrolled. Collapses to a sheet under 768px. |
| Footer | 3 to 4 link columns, small print row, same container width as the page. |
| Table | hairline row dividers, no zebra, header in `--text-3`, numbers right-aligned and tabular. |
| Badge | at most one per card, small text, `--muted` fill. Not on every item. |

Every interactive element needs hover, active, `:focus-visible`, disabled, and loading states where relevant.

## Page blueprints

**Marketing landing page.** Order: nav, hero, proof, feature sections, how it works, pricing (if relevant), FAQ, final call to action, footer.
- Hero: one headline (max 12 words, says what the product does), one sub line, one primary and one secondary button, then the product visual. Left-aligned or centred, but never both styles on one site.
- Proof: real logos or metrics only if the user supplied them. Otherwise omit the section.
- Feature sections: one idea each, a short heading, two lines of text, and a real product visual. Alternate sides or stack, but vary layout across sections, do not repeat identical three-up card grids.
- Bands alternate `--bg` and `--subtle` instead of using divider lines.
- Final CTA repeats the hero action with different words.

**Dashboard or app.** Left sidebar (240 to 264px) plus content. Page title, one primary action top right, filters under the title. Metric cards in a row of 3 to 4, then one main table or chart. Charts use 2px lines, no gridline clutter, 3 colours maximum from the accent and neutral ramp.

**Auth and forms.** Single column, 24rem to 28rem wide, centred on `--bg`, one primary button, errors inline under the field in plain language.

**Docs and articles.** 44rem reading column, sticky contents on the left or right in `--text-3`, code blocks in `--subtle` with a 1px border.

## AI-slop blacklist

If you catch yourself doing any of these, stop and redo it from the tokens.

- Purple-to-pink or blue-to-purple gradients, gradient text, glowing blobs, glassmorphism, neon borders
- A dark page with a floating tilted dashboard mockup and sparkles
- Three identical feature cards with a tinted circle icon each
- Rounded-2xl and large shadows on everything; coloured left-border cards
- Small ALL-CAPS tracked labels above every heading; numbered 01 / 02 / 03 on things that are not a sequence
- Fake testimonials, stock avatars, invented "10,000+ teams" claims, fake brand logos
- Words like "seamless", "unleash", "elevate", "revolutionize", "supercharge", "next-generation"; placeholder names like Acme, John Doe, Lorem
- Default Tailwind blue-500 and slate everywhere with no decision behind it; shadcn/ui defaults left unstyled
- More than one accent colour, more than two typefaces, mixed radii, five different greys
- Entrance animations on every block; hover transforms that move cards around

## Copy

Plain, specific, second person. A button says what happens ("Start free trial", "Download the report"), never "Get started" or "Learn more". Headlines state the benefit in concrete terms. No exclamation marks. Errors say what went wrong and how to fix it. If the user did not supply copy, write realistic copy for their product and mark invented facts with a visible `TODO` comment in code, not in the UI.

## Code standards

- Default stack when none is given: plain HTML/CSS for a single page; Vite or Next.js with Tailwind (theme mapped to the tokens) for anything larger. Keep one tokens file.
- No raw hex values, pixel values outside the spacing scale, or arbitrary Tailwind values (`[17px]`) in components.
- Semantic HTML (`header`, `nav`, `main`, `section`, `footer`), one `h1` per page, labelled inputs, `aria-label` on icon buttons, meaningful `alt` text.
- Mobile first. Touch targets 44px minimum. No horizontal scroll at 320px. Use `dvh` and `env(safe-area-inset-*)` for full-height or fixed elements.
- Performance: fonts with `display=swap`, images sized and lazy-loaded, no layout shift, no unused libraries.

## Consistency audit (run before finishing)

```bash
# raw colours outside the tokens file
grep -rEn "#[0-9a-fA-F]{3,8}\b" src --include=*.{css,scss,tsx,jsx,vue,svelte,html} | grep -v tokens
# arbitrary Tailwind values
grep -rEn "\[[0-9.]+(px|rem|em)\]" src --include=*.{tsx,jsx,vue,svelte,html}
# off-scale font weights
grep -rEn "font-(bold|semibold|extrabold|black)|font-weight:\s*(6|7|8|9)00" src
```
Fix every hit unless it is in the tokens file.

## Final checklist

**Visual**
- [ ] Every colour, size, radius and shadow traces to a token
- [ ] One accent, used sparingly; no gradients as decoration
- [ ] Left edges align down the page; spacing follows the scale
- [ ] Hierarchy is obvious in 2 seconds: one clear focal point per section
- [ ] Looks right at 1440, 768 and 390 px, and in dark mode if offered
- [ ] No item on the blacklist

**Behaviour and quality**
- [ ] Hover, focus-visible, active and disabled states exist and look deliberate
- [ ] Keyboard order matches visual order; contrast passes
- [ ] No console errors, no layout shift, no horizontal scroll
- [ ] Copy is specific, with no placeholder text in the UI

Before delivering, remove one decoration. If the page still works, the page is better.

## DESIGN.md template

Create this file at the project root and keep it updated. Read it at the start of every design task.

```md
# Design system

## Direction
Preset: <A | B | C | custom>. <3 lines: theme, type roles, accent use>.

## Tokens
Colours: bg, surface, subtle, muted, text, text-2, text-3, line, accent, accent-ink (+ dark values)
Type: display <font>, body <font>, mono <font>; scale <list>
Spacing: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
Radius: control 8px, container 16px
Shadow: <single definition>
Motion: 120ms and 200ms, cubic-bezier(.2,0,0,1)

## Layout
Container <width>; grid 12 col; section padding <values>; breakpoints 640, 768, 1024, 1280

## Components
<one line per primitive: size, radius, states>

## Page patterns
<hero style, section rhythm, CTA wording>

## Decisions log
<date: what changed and why>
```
