# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-file design portfolio. Blueprint/drafting sheet aesthetic. Everything lives in `index.html` — markup, styles, scripts in one file. `design.md` is the canonical token/typography/layout reference.

**`src/` is unrelated.** It contains a React/TypeScript `CameraControlCard` prototype — no build tooling exists for it, no connection to the portfolio. Ignore unless explicitly asked about it.

## Running

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Or open `index.html` directly — no server required. No build step, no dependencies, no frameworks.

Verify UI changes with a preview screenshot after edits. Port 8099 is configured in `launch.json`.

## External dependency

Three.js `r128` is loaded from cdnjs CDN — used exclusively for the 3D theme toggle canvas (`#themeToggle`). No other external JS. Fonts loaded from Google Fonts (Spectral + JetBrains Mono).

## Design constraints — do not break these

- Blueprint aesthetic: on-grid, technical, monospace UI only
- **Two fonts only:** Spectral (serif, wordmark display) + JetBrains Mono (all UI). No third fonts.
- **Color:** ink on paper (blue on cream / electric blue on navy). No warm tones, no grays, no accent colors outside existing tokens. Exception: the 3D toggle uses warm orange (`#ff5a2c`) as an internal glow accent — this is intentional and isolated to that widget.
- All sizing fluid via `clamp()` — no hard px layout values.
- Spacing from tokens only: `--pad-x`, `--pad-y`, `--gap`.
- Dark mode via `[data-theme="dark"]` on `<html>`. Colors only in `:root` and `[data-theme="dark"]` blocks — never hardcode elsewhere.

## Known bugs / gotchas

**Crosshair + transforms:** Do NOT add `will-change: transform` or any CSS transform to `.crosshair`. Its H/V lines are `position: fixed` children — a transformed ancestor breaks their fixed containing block, collapsing them to 0 size. Already fixed once; don't reintroduce.

**Coord chip:** Uses `translate(x, y)` set via JS inline style to follow cursor. The `position: absolute; top: 3px; left: 3px` is intentional offset from the translated origin.

**3D toggle is a canvas:** `#themeToggle` is a `<canvas>` rendered by Three.js — not a CSS pill. Do not replace with HTML/CSS. It has pointer drag support (drag knob left/right) and click-to-toggle. `on = true` → light mode (knob right), `on = false` → dark mode (knob left).

## CSS architecture

```
:root               — tokens (light theme)
[data-theme="dark"] — dark theme token overrides
body                — base type, cursor:none on hover devices
.sheet              — three-layer grid background (H lines + V lines + 45° hatch)
.mono               — utility: JetBrains Mono + uppercase + letter-spacing
.caliper-nav        — sticky top nav; contains .cal-scale, .cal-links, .jaw-slide, .jaw-fixed
  .cal-scale        — decorative tick-mark strip at top of nav (CSS only, no JS)
  .cal-links        — nav links row + #themeToggle canvas
  .jaw-slide        — sliding caliper jaw (translates via --jaw-x CSS var)
    .jaw-window     — vernier readout box (shows mm value)
    .jaw-tooth      — tooth that extends downward on hover (scaleY transition)
  .jaw-fixed        — fixed reference mark at Home link position
.hero               — full-height, flex-column, justify-end
.hero-main          — wordmark + vol label row (baseline-aligned)
.hero-footline      — Grid unit / Material caption row
.crosshair          — cursor overlay (fixed, pointer-events:none, transform-free)
  .h-line / .v-line — position:fixed lines (NOT children of transformed ancestor)
  .coord            — coordinate chip (translated via JS inline style)
.lower              — 2-col grid (info-col + index)
.info-col           — mission text + tools list
.index              — project table (80px · 1fr · 240px columns); vertical rule via ::after
.foot               — footer
```

Single breakpoint at `820px`: nav scale strip hidden, jaw hidden, lower stacks to 1 col, index columns tighten to `44px · 1fr · 100px`, crosshair hidden.

## JS responsibilities

1. **Theme** — reads `localStorage` key `draftsman-theme`, detects `prefers-color-scheme` on first load, applies via `applyTheme(mode)`. Theme state is driven by the 3D toggle animation loop.
2. **Active nav** — `scroll` listener checks section offsets, calls `setActive(id)` which also moves the jaw to the active link (when nav not hovered).
3. **Crosshair** — `mousemove` + `rAF`-throttled; positions `.h-line` top / `.v-line` left; translates `.coord` chip.
4. **Jaw animation** — `initJaw()` measures Home link center (`fixedJawX`) and theme toggle center (`maxJawX`) to set the 0–140mm scale. `setJawTo(el, open)` sets `--jaw-x` CSS var and toggles `.open` on `.jaw-slide`. Nav hover moves jaw to hovered item; mouse-leave returns jaw to active link.
5. **3D toggle (Three.js IIFE)** — ExtrudeGeometry track + knob rendered in `#themeToggle` canvas. Animation loop runs always via `requestAnimationFrame`. `pos` lerps toward `target` (0 = dark, 1 = light). Pointer drag mapped to canvas NDC → world plane intersection to slide knob. `applyToggleColors(t)` lerps material colors between dark/light sets. Calls global `applyTheme()`.
6. **Footer year** — `document.getElementById('year').textContent = new Date().getFullYear()`.

## Conventions

- `clamp(min, preferred-vw, max)` for all responsive type and spacing
- Hover transitions: `0.18s ease` (snappy)
- Theme transitions: `0.35s ease` on `background` + `color` only
- `cursor: none` scoped to `@media (hover: hover)` — touch keeps native cursor
- Index row hover: `padding-left` nudge (+10px) for slide-in feel
- Nav active underline: `::after` with `scaleX` from left origin

## Sections

| Link | `data-section` | Markup ID | Status |
|---|---|---|---|
| Home | `home` | `#` (top) | Done |
| Work | `work` | `<section id="work">` | Placeholder |
| Interaction Lab | `lab` | `<section id="lab">` | Placeholder |
| Contact Me | `contact` | `<section id="contact">` | Placeholder |
