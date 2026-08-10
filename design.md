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
Lower section (2-col grid)
  ├─ Info col: Mission text + Tools list
  └─ Work main (right column — framed box: padding all sides + 1px border on desktop, full-bleed on mobile)
       ├─ Overview card: Clear Inc. (ticker, headline, fields, asymmetric image grid, CTA)
       ├─ Overview card: Medlock+ (same structure, real screenshots)
       └─ Index table: remaining projects (10 rows)
Footer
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
- Framed with a full `1px solid var(--line)` border on all sides (not just top/bottom); headline, description, and role/focus-area fields run the card's full width — no `max-width` cap; stacked cards get `margin-top` spacing so each reads as its own boxed unit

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
