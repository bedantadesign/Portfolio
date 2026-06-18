# CLAUDE.md — Draftsman Protfolio_vol.01

## Project

Single-file design portfolio. Blueprint/drafting sheet aesthetic. Everything lives in `index.html` — markup, styles, scripts. No build tooling, no dependencies, no frameworks.

## What to know before editing

**Single file.** All CSS is in `<style>`, all JS in `<script>` at bottom of `index.html`. Do not create separate files unless explicitly asked.

**No build step.** Run with `python3 -m http.server 8099` or open directly in browser.

**Verify with preview tools** after any UI change. The preview server runs on port 8099 (`launch.json` configured). Use `preview_screenshot` to confirm renders.

## Design constraints — do not break these

- Blueprint aesthetic: keep everything on-grid, technical, monospace UI
- Two fonts only: **Spectral** (serif, display) + **JetBrains Mono** (UI, everything else). Do not add third fonts.
- Color is **ink on paper** (blue on cream / electric blue on navy). No warm tones, no grays, no accent colors outside the existing token set.
- All sizing fluid via `clamp()` — no hard px values for layout dimensions.
- Spacing from tokens: `--pad-x`, `--pad-y`, `--gap`. Use these.
- Dark mode via `[data-theme="dark"]` on `<html>`. Never hardcode colors outside of `:root` and `[data-theme="dark"]` blocks.

## Known bugs / gotchas

**Crosshair lines + `will-change: transform`:** Do NOT add `will-change: transform` (or any transform) to `.crosshair`. The H/V lines are `position: fixed` children — a transformed ancestor breaks their fixed containing block, collapsing them to 0 width/height. Was a real bug, already fixed.

**`position: fixed` children of transformed elements** render relative to the transformed parent, not the viewport. Keep `.crosshair` transform-free.

**Coord chip transform:** The chip uses `translate(x, y)` set via JS inline style — this is intentional, it's how the chip follows the cursor. The `position: absolute; top: 3px; left: 3px` is its offset from the translated origin.

## CSS architecture

```
:root          — tokens (light theme)
[data-theme]   — dark theme token overrides
*              — reset
body           — base type, cursor:none on hover devices
.sheet         — grid background
.mono          — utility: JetBrains Mono + uppercase + tracking
.nav           — sticky nav + toggle
.ruler         — mm tick ruler
.hero          — full-height, flex column, justify end
.hero-main     — wordmark + vol label row
.hero-footline — Grid unit / Material caption row
.crosshair     — cursor overlay (fixed, pointer-events none)
.lower         — 2-col grid (info-col + index)
.info-col      — mission text + tools list
.index         — project table
.foot          — footer
```

## JS responsibilities

1. **Ruler** — generates `<div class="tick">` elements (0–2000mm, every 100)
2. **Theme** — reads `localStorage`, detects `prefers-color-scheme`, applies `applyTheme(mode)`, wires toggle button
3. **Active nav** — `scroll` listener checks section offsets, toggles `.active` class on nav links
4. **Crosshair** — `mousemove` listener, `rAF`-throttled, positions h-line top, v-line left, translates coord chip

## Conventions

- `clamp(min, preferred-vw, max)` for all responsive type/spacing
- Hover states use `transition: 0.18s ease` (fast, snappy)
- Theme transitions: `0.35s ease` on `background` + `color` only
- `cursor: none` scoped to `@media (hover: hover)` — touch devices keep native
- Index row hover adds `padding-left` nudge (10px) for a slide-in feel
- Nav active underline via `::after` with `scaleX` transform from left

## Sections (nav anchors)

| Link | `data-section` | ID needed in markup |
|---|---|---|
| Home | `home` | top / `#` |
| Work | `work` | `<section id="work">` |
| Interaction Lab | `lab` | `<section id="lab">` |
| Contact Me | `contact` | `<section id="contact">` |

Work, lab, and contact section content not yet built — they are anchors only.

## Design file reference

See `design.md` for full token reference, typography scale, layout spec, and component behaviour.
