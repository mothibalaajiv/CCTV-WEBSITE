---
name: minimal-card-design
description: Ideates, then builds aesthetic, minimal, polished UI cards (product, article, profile, pricing, stat, event, media, testimonial, feature, listing, card grids) with exact type, spacing, alignment, radius and image placement, plus one deliberate creative move per design. Use whenever the user asks for a card, card layout, card grid, tile, or any component that bundles an image, title, text, meta or action, even if they only say "make it look good".
---

# Minimal Card Design

A card is a small poster: one focal point, one reading path, one tight system, and one signature move. Beauty here comes from exact numbers and a clear idea, not from effects.

## Process (always in this order)

**1. Inventory.** List every component and text you were given: image, title, meta, body, price, tags, avatar, action. Rank them: one **primary** (the thing the eye lands on first), up to two **secondary**, the rest **tertiary**. If copy is missing, write realistic copy for the subject and mark invented facts `TODO` in code comments.

**2. Read the content.** Note title length (short, medium, long), body lines, image shape (portrait, landscape, square, none), whether the card sits alone or in a grid, and the mood of the subject (editorial, product, travel, finance, music, food, developer).

**3. Ideate.** Show a compact block with three concepts. Each concept gets a name, one line of mood, and an ASCII wireframe using a different archetype from the list below. Then pick one and justify it in two lines against the checks: focal point, reading path, alignment, image placement, worst-case content.

```
Concept A "Gallery mat"      Concept B "Poster bleed"     Concept C "Type first"
┌──────────────┐             ┌──────────────┐             ┌──────────────┐
│ ┌──────────┐ │             │▓▓▓▓▓▓▓▓▓▓▓▓▓▓│             │ 04           │
│ │  image   │ │             │▓▓▓ image ▓▓▓▓│             │ Title        │
│ └──────────┘ │             │▓▓▓▓▓▓▓▓▓▓▓▓▓▓│             │ body text    │
│ Title    $48 │             │ Title        │             │ meta    ( → )│
│ meta         │             │ meta   ( → ) │             └──────────────┘
└──────────────┘             └──────────────┘
```

**4. Pick one signature move** from the list further down. One only. It should come from the content, not from a menu.

**5. Write the spec sheet** before any code: recipe (R, p, image radius), image ratio, type tiers, gaps, colours, signature move.

**6. Build** from the base CSS below. Do not invent new spacing, sizes or radii.

**7. Verify.** Render the card at 320, 360 and 400 px wide, and as a row of 3 in a grid. Stress-test with the longest title, shortest title, no image and missing meta. Measure alignment (edges, gaps) with the browser or DOM, then fix. Run the quality gate.

**8. Deliver** in this order: ideation block, spec sheet, code, two lines on what to review.

## Layout archetypes (ideate from these)

| Archetype | Structure | Best for |
|---|---|---|
| Gallery mat | image inset on all sides, text below | products, listings, portfolios |
| Poster bleed | image touches card edges, text panel below | travel, articles, events |
| Row | image left (36 to 44%), text right; stacks on narrow widths | lists, search results, media |
| Type first | no image; large title or numeral, meta pinned bottom | stats, quotes, features, pricing |
| Caption plate | image fills card, solid text plate inset at the bottom | editorial, gallery |
| Portrait | large square or 4:5 photo, name and role below, left aligned | people, team, speakers |
| Split field | tinted top field holding the image or numeral, white text field below | tools, courses |
| Spec sheet | hairline-divided rows of label and value | technical, pricing, specs |

Choose by content. Short title plus strong image: Gallery mat or Poster bleed. Long title plus no image: Type first. Many data points: Spec sheet. A face: Portrait.

## Geometry: the numbers

**Recipes.** Pick one recipe per card. Image radius is always `R − p − 1px border`, so curves stay concentric.

| Recipe | R (card radius) | p (padding) | Image radius | Title / body / meta (size/line) | Use |
|---|---|---|---|---|---|
| Tight | 20 | 12 | 7 | 16/22, 14/20, 12/16 | dense grids, thumbnails |
| Standard | 24 | 16 | 7 | 20/26, 15/22, 13/18 | default |
| Round | 28 | 16 | 11 | 20/26, 15/22, 13/18 | friendly, consumer |
| Soft | 28 | 20 | 7 | 22/28, 16/24, 13/18 | editorial, portfolios |
| Roomy | 32 | 24 | 7 | 28/34, 16/24, 14/20 | feature, hero cards |

**One edge rule.** In a Gallery mat card the image, title, body and footer all share the same left edge at `p`. The image frame is `p` on three sides and `p` above the text. In a Poster bleed card the image has no radius of its own (the card clips it) and the text plate has padding `p`. Never mix bleed and inset on one card.

**Vertical rhythm.** Image to text gap: `p`. Meta to title: 4. Title to body: 8. Body to footer: at least 12, pushed to the bottom with `margin-top:auto` so footers align across a grid. Footer padding-top 4.

**Alignment.** One axis per card: left aligned by default; centre only for Portrait or a quote card, and then all of it. Rows that hold two items (title and price, meta and action) use `align-items: baseline`, or `center` only when one item is an icon button. Icons are 16 or 20 px and visually centred on the x-height.

**Image placement.** Set `aspect-ratio` so nothing jumps. Ratios: 4:3 (default), 3:2 (landscape scenes), 1:1 (products, albums), 4:5 (people, posters), 16:9 (video). Every card in a grid uses the same ratio. Use `object-fit: cover` with `object-position` set to the subject, never stretch. Give the frame a tint background so a loading image does not flash white. Put the focal subject on a third line, not dead centre, when you crop. Text never sits directly on a busy photo; use a solid plate.

**Type.** Only weights 400 and 500 (serif titles use 400). Title 500 with tracking -0.01em (-0.015em at 24px and up). Body 400 in `--text-2`. Meta 400 or 500 in `--text-3`. Prices and numbers: tabular figures. Maximum four sizes per card. Title clamps to 2 lines, body to 3. Keep line length 28 to 48 characters.

**Colour.** Surface, one hairline border, three text levels, one accent used once (action, price or a single tag). No gradients on the card or its buttons. Tinted fields come from `color-mix(in oklab, var(--accent) 8%, var(--surface))`.

**Elevation.** Choose border or shadow, not both: flat cards on a `--page` background use the 1px border; a card floating on a tinted or photo background uses `0 1px 2px rgba(0,0,0,.04), 0 8px 24px -8px rgba(0,0,0,.10)`. Hover: border to `--line-strong`, image scale 1.02 inside its frame, 200 to 400ms. The card itself does not move.

## Signature moves (pick one per design, vary across a set)

1. **Type as image.** An oversized numeral, price or first letter (56 to 96px, weight 400) as the focal graphic.
2. **Asymmetric crop.** A portrait crop inside a landscape card, subject offset to a third.
3. **Tinted mat.** The image frame sits in a field tinted from the image's dominant colour.
4. **Seam button.** A 40px circular action anchored at the image and text seam, inset `p` from the right, with a 4px surface-coloured ring.
5. **Serif and sans pair.** Serif title, sans meta and body; the only decoration is the contrast.
6. **Leader line.** Title and price joined by a dotted leader on the baseline, menu style.
7. **Hairline spec grid.** Two-column label and value rows separated by 1px rules, mono for values.
8. **Hanging meta.** A small meta label offset into the card padding so it aligns with the card edge, not the text edge, like a margin note.
9. **Stacked edge.** A second card edge peeking 6px below, 1px border, for collections.
10. **Corner cut tab.** A small tab in one corner with a concentric inverse radius, holding a single status word.

Match mood to the move: editorial (5, 1), product (3, 4), travel (2, 4), finance (1, 7), food (6, 5), developer (7), people (2, 8).

## Palettes

```css
/* Paper */    --page:#FAF9F7; --surface:#FFFFFF; --tint:#F3F1EC; --text:#171716; --text-2:#55534E; --text-3:#85827B; --accent:#C6613F;
/* Porcelain */--page:#F6F7F9; --surface:#FFFFFF; --tint:#EEF0F4; --text:#0F1115; --text-2:#4A4F5A; --text-3:#7A7F8B; --accent:#2F5BEA;
/* Graphite */ --page:#121214; --surface:#1A1A1D; --tint:#222226; --text:#F2F2F3; --text-2:#B4B4BB; --text-3:#8A8A93; --accent:#E08868;
/* Sage */     --page:#F4F5F0; --surface:#FFFFFF; --tint:#E9EDE3; --text:#1B2118; --text-2:#4D5648; --text-3:#7E8878; --accent:#4F7A3A;
```
Pick one palette per set. In dark palettes raise `--line` to `rgba(255,255,255,.10)`.

## Base CSS (use as written, then add the signature move)

```css
:root{
  --page:#FAF9F7; --surface:#FFFFFF; --tint:#F3F1EC; --text:#171716; --text-2:#55534E; --text-3:#85827B;
  --line:rgba(23,23,22,.10); --line-strong:rgba(23,23,22,.22); --accent:#C6613F; --focus:#3F7FBF;
  --sans:"Hanken Grotesk",system-ui,sans-serif; --serif:"Source Serif 4",Georgia,serif;
  --ease:cubic-bezier(.2,0,0,1);
}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(18rem,1fr));gap:24px;align-items:stretch}
.card{
  --p:16px; --r:24px; --ir:calc(var(--r) - var(--p) - 1px);
  --t-title:20px; --t-title-lh:26px; --t-body:15px; --t-body-lh:22px; --t-meta:13px; --t-meta-lh:18px;
  position:relative; display:flex; flex-direction:column; gap:var(--p); min-width:0;
  padding:var(--p); background:var(--surface); border:1px solid var(--line); border-radius:var(--r);
  color:var(--text-2); font:400 var(--t-body)/var(--t-body-lh) var(--sans); overflow:hidden;
  transition:border-color 200ms var(--ease);
}
.card:hover{border-color:var(--line-strong)}
.card--tight{--p:12px;--r:20px;--t-title:16px;--t-title-lh:22px;--t-body:14px;--t-body-lh:20px;--t-meta:12px;--t-meta-lh:16px}
.card--round{--r:28px}
.card--soft{--p:20px;--r:28px;--t-title:22px;--t-title-lh:28px;--t-body:16px;--t-body-lh:24px}
.card--roomy{--p:24px;--r:32px;--t-title:28px;--t-title-lh:34px;--t-body:16px;--t-body-lh:24px;--t-meta:14px;--t-meta-lh:20px}

.card__media{margin:0;aspect-ratio:4/3;border-radius:var(--ir);overflow:hidden;background:var(--tint)}
.card__media img{display:block;width:100%;height:100%;object-fit:cover;object-position:var(--focus-point,50% 50%);transition:transform 400ms var(--ease)}
.card:hover .card__media img{transform:scale(1.02)}

.card__body{display:flex;flex-direction:column;flex:1;min-width:0}
.card__meta{margin:0 0 4px;font:500 var(--t-meta)/var(--t-meta-lh) var(--sans);color:var(--text-3)}
.card__title{margin:0;font:500 var(--t-title)/var(--t-title-lh) var(--sans);letter-spacing:-.01em;color:var(--text);
  text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.card__text{margin:8px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty}
.card__foot{margin-top:auto;padding-top:12px;display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.card__price{font:500 var(--t-title)/var(--t-title-lh) var(--sans);color:var(--text);font-variant-numeric:tabular-nums}

/* Whole card is the link; focus shows on the card */
.card__link{color:inherit;text-decoration:none}
.card__link::after{content:"";position:absolute;inset:0}
.card:has(.card__link:focus-visible){outline:2px solid var(--focus);outline-offset:2px}
.card__link:focus-visible{outline:0}

/* Poster bleed: image touches edges, text plate has padding p */
.card--bleed{padding:0;gap:0}
.card--bleed .card__media{border-radius:0}
.card--bleed .card__body{padding:var(--p)}

/* Row: stacks by default, becomes a row when its wrapper is wide */
.card-wrap{container-type:inline-size}
@container (min-width:34rem){
  .card--row{flex-direction:row;max-width:42rem}
  .card--row .card__media{flex:0 0 40%;aspect-ratio:auto;min-height:11rem}
}

@media (prefers-reduced-motion:reduce){.card,.card__media img{transition:none}.card:hover .card__media img{transform:none}}
```

Markup:
```html
<article class="card">
  <figure class="card__media"><img src="…" alt="Describe the image" width="640" height="480" loading="lazy"></figure>
  <div class="card__body">
    <p class="card__meta">Ceramics · 6 min read</p>
    <h3 class="card__title"><a class="card__link" href="#">Title that says what this is</a></h3>
    <p class="card__text">One or two sentences, plain and specific.</p>
    <div class="card__foot"><span class="card__meta">Today</span><span class="card__price">$48</span></div>
  </div>
</article>
```

## Quality gate

**Geometry (measure, do not eyeball)**
- [ ] Image, title, body and footer left edges are identical (within 0.5px)
- [ ] Padding is equal on all sides; image to text gap equals `p`
- [ ] Image radius equals `R − p − 1`; no square corners peeking out
- [ ] Same image ratio on every card in the set; footers align across the row

**Type**
- [ ] At most 2 weights (400, 500) and 4 sizes; sizes match the recipe table
- [ ] Title clamps at 2 lines, body at 3; nothing overflows at 320px
- [ ] Contrast 4.5:1 for text, 3:1 for icons and borders that carry meaning

**Craft**
- [ ] Exactly one signature move, and it belongs to this content
- [ ] One accent, used once; no gradients, glass, coloured side borders or emoji
- [ ] Hover, focus-visible, active and disabled states exist; whole-card link is keyboard reachable
- [ ] Works with no image, a very long title, and missing meta
- [ ] Images have meaningful `alt` text, explicit size and `loading="lazy"`; reduced motion respected

Before delivering, remove one element. If the card still reads clearly, it is better.

## Avoid

Gradient overlays with white text on photos; frosted glass; drop shadows heavier than the one above; icon-in-tinted-circle decoration; more than one badge; centred body paragraphs; stretched or distorted images; weights 600 and above; random radii between sibling elements; "Learn more →" on every card; identical three-up grids where only the icon changes; placeholder names like Acme or John Doe; invented ratings or review counts.
