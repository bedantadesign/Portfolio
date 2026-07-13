# Draftsman — Portfolio_vol.01

Design portfolio landing page built on a drafting/blueprint aesthetic. Grid paper, crosshair cursor, technical metadata — reads like a precision drawing sheet.

## Stack

- Plain HTML + CSS + vanilla JS — zero dependencies, zero build step
- Shared infra in `shared.css` / `shared.js`; page-specific styles inline per page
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
├── index.html               # landing page — markup, styles, scripts
├── project-debunked.html    # DeBunKeD — UX Research
├── project-clear.html       # Clear — Work Compilation (product design)
├── project-cadance.html     # Cadance Run Club — branding
├── project-medlock.html     # Medlock+ — healthcare product design
├── project-01.html          # Hyper-Industrial Identity
├── assets/
│   ├── debunked/            # project screenshots (3.png–29.png)
│   ├── cadance/             # brand images
│   └── medlock/             # UI screenshots
├── shared.css               # shared tokens, nav, crosshair, utilities, print
├── shared.js                # shared theme, crosshair, jaw, 3D toggle runtime
├── design.md                # token reference, typography scale, layout spec
└── src/                     # unrelated React/TS prototype (CameraControlCard)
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
| Work | `#work` | Section placeholder; 5 project pages live |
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
