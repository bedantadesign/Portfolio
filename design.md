# Design System — Bedanta.m Portfolio_vol.01

## Concept

Blueprint / drafting sheet aesthetic. Every element references technical drawing conventions — grid paper, ruler ticks, crosshair cursor, coordinate readouts, metadata bars, project index as a table of contents. The page *is* the drawing.

---

## Color

### Light mode (default)
| Token | Value | Use |
|---|---|---|
| `--paper` | `#e8e8e5` | Background |
| `--ink` | `#1f2bc4` | Primary color, all text, lines |
| `--ink-soft` | `rgba(31,43,196,0.55)` | Labels, captions, soft text |
| `--line` | `rgba(31,43,196,0.22)` | Borders, dividers |
| `--line-soft` | `rgba(31,43,196,0.10)` | Grid, background lines |
| `--invert` | `#e8e8e5` | Text on ink backgrounds |
| `--invert-soft` | `rgba(232,232,229,0.7)` | Soft text on ink backgrounds |

### Dark mode
| Token | Value | Use |
|---|---|---|
| `--paper` | `#0a0e2a` | Deep navy background |
| `--ink` | `#5b6cff` | Electric blue — primary |
| `--ink-soft` | `rgba(125,138,255,0.6)` | Labels |
| `--line` | `rgba(91,108,255,0.26)` | Borders |
| `--line-soft` | `rgba(91,108,255,0.10)` | Grid lines |
| `--invert` | `#0a0e2a` | Text on ink backgrounds |
| `--invert-soft` | `rgba(10,14,42,0.72)` | Soft text on ink backgrounds |

Theme persisted in `localStorage` key `draftsman-theme`. OS preference detected on first load via `prefers-color-scheme`.

---

## Typography

Two families only. All other type falls through to system monospace.

### Spectral (serif)
Display use only.

| Element | Size | Weight | Tracking | Leading |
|---|---|---|---|---|
| Wordmark "Bedanta.m" | `clamp(76px, 22vw, 380px)` | 500 | `-0.02em` | `0.82` |

### JetBrains Mono
Everything else.

| Element | Size | Weight | Tracking |
|---|---|---|---|
| Nav links | `clamp(13px, 1.4vw, 20px)` | 500 | — |
| Theme toggle label | `clamp(11px, 1.1vw, 16px)` | 500 | `0.06em` |
| Protfolio_vol.01 | `clamp(20px, 2.6vw, 38px)` | 500 | — |
| Grid unit / Material captions | `clamp(12px, 1.1vw, 16px)` | 500 | — |
| Index row name | `clamp(13px, 1.4vw, 15px)` | 700 | `0.02em` |
| Index ID / category | `10–12px` | 400–500 | — |
| Ruler ticks | `9px` | 400 | — |
| Coord chip | `9px` | 400 | `0.08em` |
| Footer | `10px` | 400 | — |

`.mono` utility class: JetBrains Mono + `text-transform: uppercase` + `letter-spacing: 0.08em`.

---

## Spacing Scale

All via CSS custom properties, fluid via `clamp()`:

| Token | Value |
|---|---|
| `--pad-x` | `clamp(20px, 4vw, 56px)` |
| `--pad-y` | `clamp(18px, 2.4vw, 30px)` |
| `--gap` | `clamp(16px, 2vw, 32px)` |
| `--grid` | `44px` (background grid unit) |

---

## Layout

### Page structure (top → bottom)
```
Nav (sticky)
Ruler (mm ticks, scrollable)
Hero (full-height, bottom-anchored content)
  └─ Wordmark (bottom-left) + Vol label (bottom-right)
  └─ Caption row: Grid unit (left) · Material (right)
  └─ Live drafting layer: auto-dimensions the wordmark on load, then hands the visitor an
     image-frame drag tool (hover devices) — see "Hero image-frame tool" below
Lower section (2-col grid)
  ├─ Info col: Mission text + Tools list
  └─ Work main (right column — framed box: padding all sides + 2px border on desktop, full-bleed on mobile)
       ├─ Overview card: Clear Inc. (ticker, headline, fields, asymmetric image grid, CTA)
       ├─ Overview card: Medlock+ (same structure, real screenshots)
       └─ Index table: remaining projects (10 rows)
About / Interaction Lab / Contact sections
  └─ Interaction Lab: 3 live widgets — mirrored 3D toggle, tactile buttons, drag-rotate wireframe
     (see "Interaction Lab widgets" below)
Footer
Chat widget (fixed, all pages) — see "Chat widget" below
```

### Hero
- `min-height: calc(100vh - nav height)`
- `display: flex; flex-direction: column; justify-content: flex-end`
- Wordmark and vol label baseline-aligned via `align-items: flex-end`

### Index table columns
`80px (ID) · 1fr (Name) · 240px (Category)`

Vertical rule drawn via `::after` pseudo at `right: 240px`.

---

## Components

### Crosshair cursor
- Full-viewport `position: fixed` H-line + V-line following mouse
- `position: fixed` on the lines directly (NOT children of a transformed element — breaks fixed containing block)
- Coord chip at cursor `+3px` offset, bottom-right quadrant
- `requestAnimationFrame` throttled, opacity transitions in/out
- Hidden on touch (`@media (hover: none)`) + at `≤820px`
- Native cursor hidden via `cursor: none` on `body` (hover-capable devices only)

### Nav
- `position: sticky; top: 0; z-index: 10`
- 4 links + theme toggle pill (rightmost)
- Active link: full opacity + underline (scaleX from left)
- Inactive links: `opacity: 0.55`
- Hover underline: same scaleX animation
- Active state updated on `scroll` event (section offset check)

### Theme toggle (inside nav)
- Pill with slide dot: dot left = light, dot right = dark
- Label reads the mode you'll *switch to* ("Light" when dark, "Dark" when light)
- Hover inverts: ink bg, paper text

### Index rows
- Hover: `background: var(--ink)`, `color: var(--invert)`, `padding-left` nudge (+10px slide)

### Overview cards (`.ov-card`)
For "work compilation" projects (Clear, Medlock) — a richer alternative to a plain index row, used when a project bundles multiple sub-projects/sections worth previewing on the landing page itself.
- Structure: dark pill (company/project name) + role/date meta strip → scrolling tag ticker (CSS `@keyframes` marquee, duplicated content for a seamless loop, `overflow:hidden` on the ticker container) → Spectral headline + body paragraph + Role/Focus-Area fields (**normal case** — do not wrap this block in `.mono`) → asymmetric 2×2 image grid (two flex rows, each a 38%/62% small+large pair) → "View Full Case Study →" CTA
- Content is pulled from the linked project page's existing copy, never invented
- Caps stay only on label-scale elements (pill, meta strip, ticker tags, field labels, image caption titles, CTA) — each has its own explicit `text-transform: uppercase`, independent of any wrapper class
- Sits in `.work-main` inside `.lower`'s right column, above the trimmed `.index` table — not full-bleed, not inside the table's row list
- Framed with a full `2px solid var(--line)` border on all sides (not just top/bottom), filled with `background: var(--line-soft)`; headline, description, and role/focus-area fields run the card's full width — no `max-width` cap; stacked cards get `margin-top` spacing so each reads as its own boxed unit
- CTA (`.ov-cta`) reveals a sliding underline on hover (`::after` scaleX), same convention as the nav-link underline

### Hero image-frame tool
Hover-devices-only drag tool layered over the hero (SVG `.dim-layer`, same element that draws the auto-dimension lines around the wordmark on load). Drag anywhere in the hero to draw a rectangle, snapped to the 8px grid on both axes:
- Renders corner registration ticks + a live `W × H MM` readout at the bottom-right corner
- Picks the closest-aspect-ratio image from a 24-image pool (`assets/hero/*.webp`) by log-scale ratio distance — not round-robin — so the fill rarely needs heavy cropping
- Falls back to a dashed `var(--line-soft)`-filled placeholder with an `IMG_NN` ordinal tag if the image pool is empty
- Keeps the last 10 frames, oldest fades out (`.user-dim.out`) as new ones are drawn

### Interaction Lab widgets (3-cell `.lab-grid`)
- **LAB_01** — the nav's 3D theme toggle, mirrored onto a second canvas at full cell width (`aspect-ratio: 2.5/1` to match the pill's proportions). One real `WebGLRenderer`; the mirror is a 2D-context `drawImage` copy each frame, sharing the same drag/click state — see CLAUDE.md's WebGL-context gotcha for why.
- **LAB_02** — 4 buttons with a hard offset-shadow "block" look (`4px 4px 0 var(--ink)`) that flattens + shifts on press (margin-swap, not `transform`, so siblings don't jump), plus a synthesized Web Audio click and `navigator.vibrate` haptic. Feel demo only, not wired to a real action.
- **LAB_03** — drag-to-rotate wireframe icosahedron (Three.js), ink-colored and theme-reactive, idle auto-drift + inertia decay when untouched.

### Chat widget (`Ask_Bedanta.AI`)
Fixed bottom-right on all pages — `✦` FAB opens a square panel (no rounded corners, matches the rest of the site) with a dark `.chat-head` pill styled like `.ov-pill`/`.jaw-window`. Messages render as label+text rows (`YOU` / `BEDANTA`), not chat bubbles — keeps the technical/terminal feel instead of a soft messaging-app look. Backed by `api/chat.js` (Groq); see CLAUDE.md for the full backend writeup.

---

## Background

Three-layer CSS gradient:
1. Horizontal lines (fine grid)
2. Vertical lines (fine grid)
3. Diagonal 45° hatch (very soft)

All use `--line-soft`. Grid unit `44px`.

---

## Breakpoints

Single breakpoint at `820px`:
- Nav wraps to multiple rows (no longer a fixed 66px bar — height becomes variable/content-driven)
- Lower section stacks (1 col); `.work-main` loses its desktop padding + border (goes full-bleed)
- Index columns tighten (`44px · 1fr · 100px`); rows switch to `height:auto` + `min-height` so wrapped long titles don't overflow
- Overview card rows/fields stack to 1 col
- Anchor sections (`#work`/`#about`/`#lab`/`#contact`) get a larger `scroll-margin-top` (`180px`) to clear the now-taller wrapped nav; the scroll-spy JS reads the nav's actual `offsetHeight` rather than a hardcoded offset, for the same reason
- Crosshair hidden
- Chat widget: FAB/panel inset tightens to `12px`; panel width becomes `calc(100vw - 24px)`, height caps at `min(70vh, 500px)`. Hidden entirely in print.
