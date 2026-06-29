# Design System — Draftsman Protfolio_vol.01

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
| Wordmark "Draftsman" | `clamp(76px, 22vw, 380px)` | 500 | `-0.02em` | `0.82` |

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
  └─ Index table: 10 projects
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
- Nav wraps
- Lower section stacks (1 col)
- Index columns tighten (`44px · 1fr · 100px`)
- Crosshair hidden
