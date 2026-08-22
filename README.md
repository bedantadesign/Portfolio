# Bedanta.m — Portfolio_vol.01

Design portfolio landing page built on a drafting/blueprint aesthetic. Grid paper, crosshair cursor, technical metadata — reads like a precision drawing sheet.

## Stack

- Plain HTML + CSS + vanilla JS — zero client-side dependencies, zero build step
- Shared infra in `shared.css` / `shared.js`; page-specific styles inline per page
- **Spectral** (serif) — display only: wordmark
- **JetBrains Mono** — all UI, metadata, labels, table
- One server-side exception: `api/chat.js`, a Vercel Edge Function (zero npm deps) backing the chat widget — needs `GROQ_API_KEY` set in Vercel env vars to work; without it, the widget falls back to an email link

## Features

- Sticky nav with active-link tracking on scroll
- Dark / light mode toggle (OS preference detected, persisted in `localStorage`)
- Full-viewport crosshair cursor (H + V lines, live X/Y coord chip)
- Responsive via `clamp()` spacing scale — single breakpoint at ≤820px
- Blueprint grid background (fine grid + diagonal hatch)
- Project index table with hover slide effect
- Hero drag tool: draw a rectangle in the hero to place an image frame, auto-picks the
  closest-aspect-ratio image from `assets/hero/`
- Interaction Lab: 3D theme toggle mirrored as a widget, 4 tactile buttons (sound + haptic),
  drag-to-rotate 3D wireframe
- `Ask_Bedanta.AI` — floating chat widget backed by Groq, answers as a first-person avatar
  using a bio/persona system prompt
- Dynamic copyright year via JS

## Structure

```
portoflio1 copy/
├── index.html               # landing page — markup, styles, scripts
├── project-debunked.html    # DeBunKeD — UX Research
├── project-clear.html       # Clear — Work Compilation (product design)
├── project-cadance.html     # Cadance Run Club — branding
├── project-medlock.html     # Medlock+ — healthcare product design
├── project-01.html          # Hyper-Industrial Identity (unlinked)
├── api/
│   └── chat.js              # Vercel Edge Function — Groq-backed chat proxy, zero deps
├── assets/
│   ├── debunked/            # project screenshots
│   ├── cadance/             # brand images
│   ├── medlock/             # UI screenshots
│   ├── clear/               # UI screenshots
│   ├── hero/                # 24 images for the hero's drag-to-frame tool
│   └── _originals/          # gitignored — pre-WebP source PNGs
├── shared.css               # shared tokens, nav, crosshair, jaw, chat widget, utilities, print
├── shared.js                # shared theme, crosshair, jaw, 3D toggle (+ mirror), chat widget runtime
├── design.md                # token reference, typography scale, layout spec
├── CLAUDE.md                 # architecture reference for AI-assisted edits
└── src/                     # unrelated React/TS prototype (CameraControlCard)
```

## Running locally

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Or open `index.html` directly — no server needed. The chat widget needs `api/chat.js` deployed on Vercel with `GROQ_API_KEY` set (Project Settings → Environments → the environment's row → Environment Variables) — it won't work from a plain static server or `file://`, it'll just show its email fallback.

## Fonts

Loaded via Google Fonts:
- `Spectral` — 400, 500, 600
- `JetBrains Mono` — 400, 500, 700

## Nav sections

| Link | Anchor | Status |
|---|---|---|
| Home | `#` (top) | Done |
| Work | `#work` | Section placeholder; 5 project pages live |
| Interaction Lab | `#lab` | 3 live widgets — mirrored 3D toggle, tactile buttons, drag-rotate wireframe |
| Contact Me | `#contact` | Placeholder |

## Design tokens

| Token | Value |
|---|---|
| `--paper` (light) | `#e8e8e5` |
| `--ink` (light) | `#1f2bc4` |
| `--paper` (dark) | `#0a0e2a` |
| `--ink` (dark) | `#6d7cff` |
| `--grid` | `44px` |
| `--pad-x` | `clamp(20px, 4vw, 56px)` |
| `--pad-y` | `clamp(18px, 2.4vw, 30px)` |
| `--gap` | `clamp(16px, 2vw, 32px)` |
| `--ink-soft` (light) | `rgba(31,43,196,0.75)` — secondary text, AA 4.6:1 |
| `--ink-faint` (light) | `rgba(31,43,196,0.5)` — decorative marks only |
| `--fs-micro` / `--fs-label` / `--fs-meta` / `--fs-body` / `--fs-lead` | type scale |
| `--measure` | `68ch` — prose line length cap |
| `--lh-body` | `1.8` |
