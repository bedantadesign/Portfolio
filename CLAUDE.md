# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Flat_Design branch — read this first

This branch replaces the blueprint landing with a **flat, résumé-paced one-pager** for recruiters and hiring managers. The old design was too dense to skim. Where this section conflicts with the blueprint rules further down, **this section wins** for `index.html`, `site.css`, `site.js` and any case-study page already migrated to the flat format. Blueprint pages not yet migrated still load `shared.css`/`shared.js` and follow the old rules until they are rewritten.

**Page order is fixed by the owner:** profile → experience → selected work → contact → photo. Keep it one page. New content goes into an existing section before it earns a new one.

**Files:**
- `index.html` — the one-pager. Sections: `#top` (profile), `#experience` (static rows, every description visible — no accordion, nobody should click to read work history), `#work` (project rows with cursor-following preview on desktop, thumbnails on mobile; both use `assets/thumbs/*.webp`, 800px), `#contact` (mailto email + copy button, links, availability), portrait section, footer.
- **Desktop fold is a hard constraint:** at 1440×900 the name, lead, facts (role, past, education, location) and CTAs must all sit above the fold. The name sets on one line at ≥821px for this reason. Re-check with a screenshot after any hero change.
- `site.css` — the whole flat design system: tokens (light, `prefers-color-scheme` dark, and `[data-theme]` overrides), type scale (`--fs-xs` … `--fs-display`), components, case-study block, print stylesheet (two A4 pages; forces light tokens; layout media queries are `screen and (…)` so print keeps the desktop grid). No per-page inline `<style>`.
- `site.js` — zero-dep runtime. Every feature guards on its own DOM hook. Scroll reveal runs first and sets `window.__flat`; the head script drops the `.js` class after 3s if that never happens, so a broken script can't leave the page invisible. Then: theme button (`localStorage` key `flat-theme`), smooth scroll (**notched mouse wheels only** — trackpads/touch stay native; cancels itself when anything else scrolls; skips scrollable ancestors and `[data-native-scroll]`), anchor scrolling under the fixed header, header hide-on-scroll, nav scroll-spy (`#top` clears it), letter-split name intro (`.sr-only` copy carries the name for screen readers; waits ≤600ms for fonts), `[data-reveal]` stagger (`data-reveal="2"`), project preview, `[data-magnetic]` buttons, `[data-copy]` clipboard, Bangalore clock, portrait load/parallax, footer year.
- `CASE_STUDY_FORMAT.md` + `case-study-template.html` — the case-study format. Follow it for every case study.

**Fonts:** PP Editorial New (serif: name, section titles, project titles) + PP Neue Montreal (sans: everything else). Pangram Pangram, free **personal-use** license — fine for this non-commercial portfolio; do not reuse them on client or commercial work. Files go in `assets/fonts/` as `PPEditorialNew-Regular.woff2`, `PPEditorialNew-Italic.woff2`, `PPNeueMontreal-Book.woff2`, `PPNeueMontreal-Medium.woff2` (convert the downloaded .otf to woff2). Until they exist the stacks fall back to Instrument Serif + Inter Tight from Google Fonts, and the browser logs 404s for the four files — expected. No third family.

**Colour:** off-white paper, near-black ink, one accent (`--accent`, the old blueprint blue). `--ink-2` is for secondary copy and is tuned to AA; `--ink-3` is decorative only (indices, rules, `.todo` marks), never reading copy. Dark mode follows the OS unless the visitor picks one.

**Placeholders:** unknown facts are `<span class="todo" data-todo="Dates TBC">–</span>`. Visitors see the fallback text; **draft mode** (`html.draft`, set by the head script on localhost, `file://` or `?draft`) adds the note in accent with a dashed underline; print hides them. Never invent dates, roles, metrics or quotes. Portrait loads from `assets/profile/portrait.webp` (4:5, WebP) and shows a dashed placeholder until that file exists.

**Agents:** `.claude/agents/case-study-architect.md` owns case-study structure and what each case study shows; `.claude/agents/design-critic.md` reviews any visible change and only advises. Run the critic after visible changes.

**Copy:** plain and specific, pulled from existing project pages and `api/chat.js` facts. No marketing filler, no stacked em dashes.

**Not on the flat pages (for now):** the chat widget, crosshair, caliper nav, 3D toggle, Interaction Lab. They still live on the blueprint branch/pages.

## Project

Multi-page design portfolio. Blueprint/drafting sheet aesthetic. No build step, no frameworks, no client-side dependencies. One exception: `api/chat.js`, a single Vercel Edge Function (zero npm deps, native `fetch`) backing the chat widget — see "Chatbot (Ask_Bedanta.AI)" below.

**Shared infrastructure lives in `shared.css` + `shared.js`** — tokens, **type scale**, caliper nav, crosshair, jaw, 3D toggle, theme, reading progress, section rail, utilities, print styles, a11y. Every page loads both. Page-specific layout stays in each page's inline `<style>`. Edit nav/toggle/crosshair behavior ONCE in shared files, never per-page. Each page also carries a tiny inline head script that applies the saved theme before first paint (do not remove — prevents dark-mode flash).

**Type is a five-step token scale, not per-page px values.** `--fs-micro` / `--fs-label` / `--fs-meta` / `--fs-body` / `--fs-lead` live in `shared.css`; prose is capped by `--measure` (68ch) at `--lh-body` (1.8). Display sizes (wordmark, project titles, case titles) stay per-page. When you add a component, reach for a step — do not introduce a bare `font-size: 10px`. See `design.md` for the table.

**Prose is Spectral, labels are mono.** Running paragraphs (`.body-text`, `.proj-subtitle`, `.case-tagline`, `.case-problem`, `.ov-desc`, `.about-body`, `.mission-p`, `.finding`, `.hmw-item`, `.metric-item`, `.num-item`, `.pain-item`, `.deliverable`) get Spectral at `--fs-prose` / `--lh-prose` / `--measure-prose` from ONE `body :is(...)` rule in `shared.css` — the `body` prefix out-ranks the per-page inline rules. New prose class → add it to that list (single class only; a compound selector inside `:is()` raises the specificity of the whole rule and breaks the lead override below it). Mono stays on nav, labels, meta, captions. The 45° hatch lives only on `.hero` / `.proj-header`; `.sheet` carries just the grid.

**Contrast is a hard constraint, not a taste call.** `--ink-soft` carries real reading copy and is tuned to WCAG AA (4.6:1 light / 4.8:1 dark). Anything purely decorative — the overview ticker, the SVG dimension labels, the vernier unit — uses `--ink-faint` instead. Don't reach for `--ink-faint` for text a visitor is meant to read, and don't dilute `--ink-soft` back down to "look softer": hierarchy comes from size, weight and case, not from washing text out.

- `index.html` — landing page (wordmark hero + Clear/Medlock overview cards + project index table)
- `project-debunked.html` — DeBunKeD UX Research case study
- `project-clear.html` — Clear Work Compilation (7 product design case studies; sub-project index in place of hero)
- `project-cadance.html` — Cadance Run Club branding
- `project-medlock.html` — Medlock+ healthcare product design (section index in place of hero)
- `project-01.html` — Hyper-Industrial Identity (UNLINKED — placeholder content)

`design.md` is the canonical token/typography/layout reference.

**`src/` is unrelated.** It contains a React/TypeScript `CameraControlCard` prototype — no build tooling exists for it, no connection to the portfolio. Ignore unless explicitly asked about it.

**`assets/` contains project images — WebP only, max 2000px longest edge, quality 80.** Subdirs: `assets/debunked/`, `assets/cadance/`, `assets/medlock/`, `assets/clear/`, `assets/hero/` (24 decorative images for the landing hero's drag-to-frame tool, see below). Add new projects as `assets/<project-slug>/`. Convert with `cwebp -q 80 -resize 2000 0 in.png -o out.webp`. Original PNGs archived in `assets/_originals/` (gitignored; delete when quality confirmed). All non-hero imgs get `loading="lazy" decoding="async"`; heroes get `fetchpriority="high" decoding="async"`.

**No inline `style=""` attributes.** Utility classes exist in shared.css: `.img-fluid`, `.img-cover`, `.frame`, `.clip`, `.grid-lined`, `.span-full`, `.mb-hair`, `.mt-hair/.mt-0/.mt-14/.mt-sm/.mt-md/.mt-lg/.mt-xl`, `.w-slim`, `.w-narrow`.

## Running

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Or open `index.html` directly — no server required. No build step, no dependencies, no frameworks.

Verify UI changes with a preview screenshot after edits. Port 8099 is configured in `launch.json`.

## External dependency

Three.js `r128` is loaded from cdnjs CDN — used for the 3D theme toggle canvas (`#themeToggle`, mirrored into the Interaction Lab, see below) and the LAB_03 wireframe. No other external client-side JS. Fonts loaded from Google Fonts (Spectral + JetBrains Mono).

Server-side: `api/chat.js` calls Groq's OpenAI-compatible API (`llama-3.1-8b-instant`) via plain `fetch` — no SDK. Needs `GROQ_API_KEY` set in Vercel env vars (Project Settings → the environment's row → Environment Variables). Without it the endpoint 500s and the widget shows its email fallback.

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

**`.mono` uppercase cascades — don't wrap prose containers in it.** `.mono` sets `text-transform: uppercase` and inherits down to every descendant. It's correct on short label elements (nav links, tags, pills, captions, eyebrows) but wrong on a wrapper around a paragraph or headline — it force-uppercases body copy that should read in normal sentence case. Scope `.mono`/explicit `text-transform: uppercase` to the label elements themselves, not their container. Hit twice:
- `.ov-card` — fixed by dropping `mono` from the `<section class="ov-card">` wrapper, keeping uppercase only on `.ov-pill`, `.ov-meta`, `.ov-ticker-track`, `.ov-flabel`, `.ov-cap-title`, `.ov-cta`.
- `index.html`'s `<aside class="info-col mono">` — force-uppercased three paragraphs of mission copy *and* both email addresses (`BEDANTA.DESIGN@GMAIL.COM`). Fixed by dropping `mono` from the `<aside>` and putting it on `.info-col h4` / `.tools` / `.work-list` instead.

**Mobile nav height is variable — don't hardcode scroll offsets.** Under `820px` `.caliper-nav` drops its fixed 66px height and wraps its 5 links + theme toggle across multiple rows (`height: auto`), so its real height varies by viewport width and can exceed 150px. Anything assuming a fixed nav height breaks on mobile:
- Anchor targets (`#work`, `#about`, `#lab`, `#contact`) need a larger `scroll-margin-top` under the `820px` breakpoint (currently `180px` in `index.html`), not the desktop `80px`.
- The landing page's scroll-spy JS reads `caliperNav.offsetHeight` at scroll time instead of a hardcoded `+80` — keep it that way if you touch that script.

**Per-page inline styles beat shared.css — the unconditional duplicates are now gone, keep them gone.** Equal-specificity rules resolve by source order regardless of media queries, so an unconditional inline copy of a shared rule silently beats `shared.css` — including its `@media (max-width:820px)` override for the same property. Every page used to re-declare `.caliper-nav` / `.cal-scale` / `.cal-links` / `.jaw-*` / `.crosshair` / `.back-strip` / `.foot` / `#themeToggle` verbatim in its own `<style>`, which made those rules un-editable from one place. **Those duplicates have been deleted from all seven pages.** Do not reintroduce them: if a shared component needs a change, change `shared.css`.

What each page *does* still duplicate — deliberately — is the mobile override block inside its own `@media (max-width:820px)` (`.cal-scale, .jaw-slide, .jaw-fixed { display:none; }`, the `.cal-links` dropdown, `.nav-burger`, `#themeToggle` margin). Keep that. If you add a new page, copy that media block verbatim from an existing project page.

**`.ov-ticker-track`'s `width:max-content` can blow out the `.lower` grid.** The marquee track is intentionally sized to its full (duplicated) content and marked `white-space:nowrap` so the CSS scroll animation has something to translate. Its `overflow:hidden` parent (`.ov-ticker`) does *not* stop that intrinsic width from propagating into the shared CSS Grid `1fr` column that `.info-col` and `.work-main` both sit in — grid tracks default to `minmax(auto, 1fr)`, and `auto` there resolves to the largest min-content contribution of any item in the track, ticker included. Without a fix this forces the whole `.lower` grid 1500px+ wide even at mobile viewport widths, silently clipped by `body{overflow-x:hidden}` (no visible scrollbar, but text reflows at the wrong width — this caused the `CAL.COM/BEDANTA-M` link and `WORK` row dates to wrap/crowd oddly). Fixed with `min-width: 0` on `.info-col` and `.work-main` (the grid items) — keep it in place; don't remove it as "unnecessary" without re-testing at ≤820px.

**Marquee loops using flex `gap` + `translateX(-50%)` snap/stutter — use `margin` instead.** `.ov-ticker-track` duplicates its tag list once and animates `translateX(0)` → `translateX(-50%)` for a seamless loop. If the spacing between items comes from a flex `gap`, the total item count is always even but the total *gap* count is always odd (N items → N−1 gaps; two duplicated halves → one extra "seam" gap connecting them) — so `-50%` of the total width lands half a gap short of the actual repeat point, producing a visible jump every cycle. Fixed by removing `gap` from `.ov-ticker-track` and giving each child (`> *`) its own `margin-right` instead — every item then carries its own trailing space, so the halves are truly identical in width and `-50%` lands exactly on the seam. Don't swap this back to `gap` without re-checking the loop.

**Don't spin up a second live WebGL context for a widget that already has one — mirror it instead.** The Interaction Lab's LAB_01 cell wanted the same 3D theme toggle shown in the nav. A naive second `THREE.WebGLRenderer` instance (same shadow-mapped scene, duplicated) rendered blank on some devices/browsers — some environments silently cap or evict WebGL contexts once too many are live on one page, with no thrown error to catch. Fixed in `shared.js`: `initThemeToggle(canvas)` owns the *one* real renderer; `toggle.addMirror(canvas)` (exposed as `window.draftsman.initThemeToggle`) instead blits the primary canvas into a plain `2D` context on the mirror canvas every animation frame via `drawImage`, and wires the same pointer/keyboard handlers onto it so dragging either canvas drives the single shared `target`/`pos` state. If you need this widget in a third place, add another mirror — don't add another `WebGLRenderer`.

## CSS architecture

### index.html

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
.hero-footline      — .hero-spec only (faint mono 'Grid unit · Material' decoration); no intro line,
                      the hero stays an empty sheet. Hero is 84dvh desktop; min-height:auto on mobile
                      (no drag tool on touch, so no empty screen above the name)
.dim-layer          — SVG overlay: auto-dimensions the wordmark on load, then is the visitor's
                      image-frame drag tool (hover devices only) — see JS responsibilities below
.crosshair          — cursor overlay (fixed, pointer-events:none, transform-free)
  .h-line / .v-line — position:fixed lines (NOT children of transformed ancestor)
  .coord            — coordinate chip (translated via JS inline style)
.lower              — 2-col grid (info-col + work-main)
.info-col           — mission text (sentence case, var(--measure)) + tools list; the `mono` class belongs on
                      the h4/.tools/.work-list labels, NOT on the <aside>
.work-main          — right column: ov-card (Clear) + ov-card (Medlock) + index table, stacked;
                      framed box on desktop — padding:var(--gap) var(--gap) 0 + 2px solid var(--line) border,
                      min-width:0 (grid-blowout guard, see gotcha below); padding/border both drop to 0/none
                      on mobile
  .ov-card          — project overview card (Clear Inc. / Medlock+); full 2px solid var(--line) border on all
                      sides, background:var(--line-soft) fill, margin-top gap between stacked cards; do NOT
                      add `mono` class to this wrapper — see ".mono uppercase cascades" gotcha below
    .ov-topbar      — dark pill (company name, clamp(16px,1.7vw,22px) — the card's DISPLAY element) +
                      role/date meta strip. The pill outranks everything else in the card on purpose
    .ov-ticker      — scrolling marquee of tags (CSS keyframe translateX, seamless via duplicated content —
                      spacing is per-item `margin`, not container `gap`, see ticker-loop gotcha above)
    .ov-body        — Spectral lead paragraph + body paragraph + role/focus-area fields (normal case), all
                      capped at var(--measure). `.ov-headline` is a LEAD (Spectral 400 at --fs-lead), not a
                      display line — it used to be 34px serif, which made a three-line sentence outrank the
                      project's own name
    .ov-imgs        — two .ov-row flex rows, each with a .small (38%) + .large (flex:1) .ov-cell —
                      reproduces the source Figma's asymmetric 2x2 image grid
    .ov-cta         — "View Full Case Study →" bordered button to the project page; ink-invert on hover
                      (the arrow nudges right). Was an 11px underline-on-hover text link — too small a
                      target for the card's only action
.index              — project table (80px · 1fr · 240px columns); vertical rule via ::after;
                      real projects only — the 8 invented placeholder rows (Hyper-Industrial Identity,
                      Brutalist Form Research, …) were removed; one non-clickable "In progress" row remains;
                      trimmed to non-compilation projects only — Clear/Medlock live as .ov-card above it, not as rows;
                      margin-top gap above it (bigger than the ov-card-to-ov-card gap) separates it from Medlock's card
.foot               — footer, shared across all 7 pages (defined once in shared.css — only the markup is
                      duplicated per page, like the chat widget)
  .foot-explode     — full-bleed empty ruled band above the copyright line — grid tint + a decorative
                      CSS-only tick strip (.fb-scale, same repeating-gradient technique as .cal-scale), no
                      canvas/JS. Previously held a Three.js exploded-view drawing of the nav's own vernier
                      caliper motif, scroll-scrubbed, plus a blueprint parts-list plate below it — both
                      pulled per feedback (read as "random scattered debris", not a deliberate mechanism);
                      kept the empty band as a blueprint-sheet accent instead of reverting it away entirely
  .foot-copy        — the actual footer content: copyright + per-page slug, two spans, back to the original
                      plain-line treatment
.chat-widget        — fixed bottom-right chat FAB + panel, see "Chatbot (Ask_Bedanta.AI)" below
```

**Interaction Lab (`#lab .lab-grid`, 3 cells):**
```
.lab-cell (LAB_01)  — mirrors the nav's 3D theme toggle onto a 2nd canvas (#labToggle), full width,
                      aspect-ratio: 2.5/1 to match the nav pill's proportions without distortion.
                      Wired via window.draftsman.initThemeToggle(canvas) — see gotcha above on why this
                      is a 2D-context mirror, not a second WebGLRenderer.
.lab-cell (LAB_02)  — 4 .fb-btn buttons (.fb-row), each gives a hard offset box-shadow "block" look
                      (4px 4px 0 var(--ink)) that flattens to 0 + margin-swap on press (simulates
                      sinking into a socket without shifting sibling layout) + ink-invert + synthesized
                      Web Audio click + navigator.vibrate haptic where supported. Purely a feel demo,
                      not wired to any real action.
.lab-cell-3d (LAB_03) — drag-to-rotate wireframe icosahedron (Three.js EdgesGeometry + Points), ink-colored
                      via getComputedStyle(--ink), re-synced on theme change via a MutationObserver on
                      [data-theme]. Idle auto-drift + inertia decay on release when untouched.
```

Single breakpoint at `820px`: nav scale strip hidden, jaw hidden, lower stacks to 1 col, index columns tighten to `44px · 1fr · 100px` (rows switch to `height:auto`+`min-height` so wrapped long titles don't overflow the row box), ov-card rows/fields stack to 1 col, crosshair hidden.

### Project pages (shared pattern across all project-*.html)

Each project page loads `shared.css` + `shared.js` for infrastructure and keeps only layout CSS inline. Shared structure:

```
.read-progress      — 4px fixed strip at top:0, fills with --ink as the reader descends. Markup is one line
                      per page (`<div class="read-progress" id="readProgress"><i></i></div>`), CSS in
                      shared.css, JS in shared.js (no-ops when the id is absent, e.g. index.html)
.back-strip         — breadcrumb bar (← Index / Project Name)
.proj-header        — large title block
  .proj-eyebrow     — client · year · category metadata
  .proj-title       — Spectral serif, large display
  .proj-subtitle    — body-sized descriptor
  .proj-meta-bar    — 4-col grid: Role · Team · Timeline · Status
.sec-rail           — horizontal §-jump list under the hero, on the pages that DON'T carry a sub-project
                      index table (debunked, cadance, wheres-my-money). Each link targets a
                      `.section-label` id="s01"…; those pages now carry those ids + scroll-margin-top:66px.
                      Clear and Medlock use their full .index table in the hero slot instead — same job.
.proj-hero-media    — full-bleed hero zone. On project-clear.html / project-medlock.html this is now a
                      sub-project/section index table (reuses the .index/.row pattern from index.html)
                      instead of an image — one row per §-section, linking to `#s01`, `#s02`, … below.
                      Other project pages (debunked, cadance) still use a real image/video hero here.
.proj-body          — 2-col grid: section-label (sticky) + section-content
  .section-label    — sticky sidebar label (§ 01, § 02 …); z-index:2, background:var(--paper) — REQUIRED to prevent overlap with content below;
                      also carries id="s01"/"s02"/… + scroll-margin-top:66px as the jump target for the index table above
  .section-content  — main content column
.proj-nav           — 2-col ← prev / next → footer nav
.foot               — footer (shared, see CSS architecture / index.html above — same markup pattern on
                      every project page, only the .foot-copy slug text differs)
```

**Overlap gotcha on project pages:** `.section-label` must have `position:sticky; top:66px; z-index:2; background:var(--paper)` — the background prevents hero placeholders or images from scrolling under the label. Already set in all pages; do not remove.

## JS responsibilities

1. **Theme** — reads `localStorage` key `draftsman-theme`, detects `prefers-color-scheme` on first load, applies via `applyTheme(mode)`. Theme state is driven by the 3D toggle animation loop.
2. **Active nav** — `scroll` listener checks section offsets, calls `setActive(id)` which also moves the jaw to the active link (when nav not hovered).
3. **Crosshair** — `mousemove` + `rAF`-throttled; positions `.h-line` top / `.v-line` left; translates `.coord` chip.
4. **Jaw animation** — `initJaw()` measures Home link center (`fixedJawX`) and theme toggle center (`maxJawX`) to set the 0–140mm scale. `setJawTo(el, open)` sets `--jaw-x` CSS var and toggles `.open` on `.jaw-slide`. Nav hover moves jaw to hovered item; mouse-leave returns jaw to active link.
5. **3D toggle (Three.js, `initThemeToggle(canvas)` factory in shared.js)** — ExtrudeGeometry track + knob rendered in `#themeToggle` (the *only* real `WebGLRenderer`). Animation loop runs always via `requestAnimationFrame`. `pos` lerps toward `target` (0 = dark, 1 = light). Pointer drag mapped to canvas NDC → world plane intersection to slide knob. `applyToggleColors(t)` lerps material colors between dark/light sets. `currentOn()` reads `data-theme` as the single source of truth; a `MutationObserver` on it keeps every instance's `on`/`target`/`aria-checked` in sync regardless of which one triggered the change. Returns `{ addMirror(canvas) }`, exposed as `window.draftsman.initThemeToggle` — index.html calls it once for `#labToggle` (see gotcha above on why that's a 2D mirror, not a second renderer).
6. **Footer year** — `document.getElementById('year').textContent = new Date().getFullYear()`.
7. **Hero image-frame tool (index.html only, hover devices)** — `drawFrame(parent, x1,y1,x2,y2)` draws a rect snapped to the 8px grid + corner registration ticks + a live `W × H MM` readout. `IMG_SLOTS` (array of `{src, ratio}`) holds the 24 `assets/hero/*.webp` images; `pickImage(w,h)` scores every slot by log-scale aspect-ratio distance to the drawn rect and returns the closest match (not round-robin) — add more `IMG_SLOTS` entries to fill gaps in ratio coverage rather than cycling. Empty `IMG_SLOTS` falls back to a dashed placeholder + `IMG_NN` ordinal tag.
8. **Interaction Lab LAB_02 buttons (index.html only)** — `.fb-btn` press plays a synthesized Web Audio square-wave click (pitch rises per button index, lazily creates one shared `AudioContext`) and calls `navigator.vibrate(12)` where supported; both wrapped in `try/catch` so unsupported browsers just skip silently.
9. **Chat widget (shared.js, all pages)** — guards on all required DOM ids existing, no-ops otherwise. Keeps an in-memory `history` (last 8 turns) and a soft client-side `MAX_TURNS` session cap (resets on reload — UX nicety, not real rate-limiting). POSTs `{ messages: history }` to `/api/chat`; renders the reply or falls back to a `mailto:` link on any error. See "Chatbot (Ask_Bedanta.AI)" below for the server side.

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
| Work | `work` | `<section id="work">` | Placeholder section; linked project rows are live |
| Interaction Lab | `lab` | `<section id="lab">` | 3 live widgets: LAB_01 mirrored 3D toggle, LAB_02 tactile buttons, LAB_03 drag-to-rotate wireframe |
| Contact Me | `contact` | `<section id="contact">` | Placeholder |

## Chatbot (Ask_Bedanta.AI)

Floating chat widget (`.chat-widget`, bottom-right, `✦` FAB) on all 6 pages — markup is duplicated per page (same pattern as the caliper nav), CSS in `shared.css`, behavior in `shared.js`, backend at `api/chat.js`.

- **Backend**: `api/chat.js` is a Vercel Edge Function (`export const config = { runtime: 'edge' }`), zero npm dependencies — calls Groq's OpenAI-compatible endpoint via native `fetch`. Needs `GROQ_API_KEY` in Vercel env vars (see "External dependency" above).
- **Persona**: the system prompt is hardcoded in `api/chat.js` (`SYSTEM_PROMPT`) — first-person as Bedanta, career story, hobbies, strengths/weaknesses, availability, and an explicit decline-list (salary/rate negotiation, comparisons to other designers, working hours) that redirects to email/cal.com instead. Edit it there, not in the frontend.
- **Cost/abuse guards actually built**: `max_tokens: 400` cap, last-8-turns history trim, 2000-char/message trim (all server-side in `api/chat.js`); client-side soft `MAX_TURNS` session cap in `shared.js` (UX nicety, resets on reload, not real protection).
- **Staged for later, not built**: IP rate-limiting, a hard budget kill-switch, a CAPTCHA gate on first message. Groq's own free-tier rate limits provide some backstop in the meantime.
- **Backend history**: originally built against Anthropic's Messages API — swapped to Groq because the Anthropic account had no credit balance and re-adding billing didn't take effect in testing. If reverting to Anthropic (or another provider), the shape to change is confined to the `apiKey`/`fetch(...)`/response-parsing block in `api/chat.js`; the frontend contract (`POST {messages}` → `{reply}`) doesn't need to change.

## Landing page overview cards (Clear / Medlock)

Clear and Medlock are no longer plain rows in the `.index` table — they're "work compilation" projects (multiple sub-projects/sections each), so they get an expanded `.ov-card` overview block instead (see CSS architecture above), stacked above the trimmed `.index` table inside `.work-main`. Content in these cards must be pulled from that project's existing page copy (headline/subtitle, meta-bar values, tag lists, case-entry titles+taglines) — don't invent new claims. Image cells: use real shipped assets when they exist and match the caption's title (both cards are fully real now — Medlock's 4 cells use existing `assets/medlock/*.webp` screenshots, Clear's 4 cells use `assets/clear/*.webp`, product screenshots picked to match each case-entry title); fall back to a dashed placeholder frame (`.ov-cell-img` with no `<img>`) only for sub-projects that don't have a matching screenshot yet.

If a new project is a single case study (not a multi-project compilation), it stays a plain `.index` row — the `.ov-card` treatment is only for compilation-style projects.

## Project index (current state)

`.index` table (trimmed — Clear and Medlock live as `.ov-card` overview blocks above it, not rows):

| ID | Name | File | Category |
|---|---|---|---|
| 01 | DeBunKeD | `project-debunked.html` | UX Research |
| 02 | Cadance Run Club | `project-cadance.html` | Branding |
| 03 | Where's My Money? | `project-wheres-my-money.html` | Product Design |
| 04 | "In progress / More soon" (single non-clickable row) | — | — |

The eight invented placeholder rows that used to fill 04–11 were removed — they were fabricated project names at 45% opacity, and eight of eleven rows reading as filler undercut the three real case studies. `project-01.html` (Hyper-Industrial Identity) still exists but is unlinked — fake placeholder content; give it a real row when real content lands. `project-clear.html` has 7 commented `IMAGE SLOT` markers — restore `.case-img` frames when screenshots arrive.

When adding a new single-case-study project: (1) create `project-<slug>.html`, (2) add `assets/<slug>/` for images, (3) add `<a href="project-<slug>.html" class="row">` in `index.html`'s `.index` table with the next sequential ID, (4) bump placeholder IDs if needed. When adding a new compilation-style project (multiple sub-projects, like Clear/Medlock), give it an `.ov-card` overview block in `.work-main` instead of an `.index` row.
