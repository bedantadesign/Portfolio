# Draftsman — Portfolio_vol.01

Design portfolio landing page built on a drafting/blueprint aesthetic. Grid paper, crosshair cursor, technical metadata — reads like a precision drawing sheet.

## Stack

- Plain HTML + CSS + vanilla JS — zero dependencies, zero build step
- **Spectral** (serif) — display only: wordmark
- **JetBrains Mono** — all UI, metadata, labels, table

## Features

- Sticky nav with active-link tracking on scroll
- Dark / light mode toggle (OS preference detected, persisted in `localStorage`)
- Full-viewport crosshair cursor (H + V lines, live X/Y coord chip)
- Responsive via `clamp()` spacing scale — single breakpoint at ≤820px
- Blueprint grid background (fine grid + diagonal hatch)
- Project index table with hover slide effect
- Dynamic copyright year via JS

## Structure

```
portoflio1 copy/
├── index.html       # everything — markup, styles, scripts (single-file)
├── design.md        # token reference, typography scale, layout spec
└── src/             # assets (if any)
```

## Running locally

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Or open `index.html` directly — no server needed.

## Fonts

Loaded via Google Fonts:
- `Spectral` — 400, 500, 600
- `JetBrains Mono` — 400, 500, 700

## Nav sections

| Link | Anchor | Status |
|---|---|---|
| Home | `#` (top) | Done |
| Work | `#work` | Placeholder |
| Interaction Lab | `#lab` | Placeholder |
| Contact Me | `#contact` | Placeholder |

## Design tokens

| Token | Value |
|---|---|
| `--paper` (light) | `#e8e8e5` |
| `--ink` (light) | `#1f2bc4` |
| `--paper` (dark) | `#0a0e2a` |
| `--ink` (dark) | `#5b6cff` |
| `--grid` | `44px` |
| `--pad-x` | `clamp(20px, 4vw, 56px)` |
| `--pad-y` | `clamp(18px, 2.4vw, 30px)` |
| `--gap` | `clamp(16px, 2vw, 32px)` |
