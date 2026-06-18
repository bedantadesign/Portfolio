# Draftsman — Protfolio_vol.01

A design portfolio landing page built on a drafting/blueprint aesthetic. Grid paper, crosshair cursor, technical metadata — the whole page reads like a precision drawing sheet.

## Stack

- Plain HTML + CSS + vanilla JS — zero dependencies, zero build step
- **Spectral** (serif) — display only: wordmark
- **JetBrains Mono** — all UI, metadata, labels, table

## Features

- Sticky nav with active-link tracking on scroll
- Dark / light mode toggle (OS preference detected, persisted in `localStorage`)
- Full-viewport crosshair cursor (H + V lines, live X/Y coord chip)
- Responsive via `clamp()` spacing scale — no breakpoint hacks except at ≤820px
- Blueprint grid background (fine grid + diagonal hatch)
- Project index table with hover slide effect

## Structure

```
portoflio1/
├── index.html       # everything — markup, styles, scripts (single-file)
└── src/             # assets (if any)
```

## Running locally

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Or just open `index.html` directly in a browser — no server needed.

## Fonts

Loaded via Google Fonts:
- `Spectral` — 400, 500, 600
- `JetBrains Mono` — 400, 500, 700

## Nav sections

| Link | Anchor |
|---|---|
| Home | `#` (top) |
| Work | `#work` |
| Interaction Lab | `#lab` |
| Contact Me | `#contact` |

Section IDs exist in markup; content pages not yet wired.
