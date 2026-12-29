# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Bedanta Mandal's design portfolio: a **flat, résumé-paced site** for recruiters and hiring managers. One landing page plus one case-study page per project. Plain HTML + CSS + vanilla JS, no build step, no frameworks, no client-side dependencies.

The earlier "blueprint / drafting sheet" design (grid paper, caliper nav, crosshair cursor, 3D toggle, Interaction Lab, chat widget) is **retired**. Don't bring any of it back; it lives only in git history before the Flat_Design branch.

## Files

- `index.html` — the one-pager. **Order is fixed by the owner:** profile (`#top`) → experience (`#experience`) → selected work (`#work`) → contact (`#contact`) → photo → footer. Keep it one page; new content goes into an existing section before it earns a new one. Selected work leads with three **featured** projects (`.feat`: 16:9 image from `assets/thumbs/<slug>-feature.webp`, 1400×788, text on the list grid with the image on the right, plus summary, meta and a "Read case study" link): Techix, Clear, Countersign. The rest sit under "More work" as the indexed `.work-list` (04 onward), which keeps the cursor-following preview.
- `project-<slug>.html` — one case study per project, all in the same format: `project-techix.html`, `project-clear.html`, `project-countersign.html`, `project-wheres-my-money.html`, `project-paused-not-stuck.html`, `project-medlock.html`, `project-debunked.html`, `project-cadance.html`, `project-nofence.html`, `project-isomorph.html` (film hero; its one-minute version is `digest-isomorph.html`; the prototype's React source is in `src/isomorph-review/`, built to `assets/isomorph/prototype.html`). Next-project links chain in landing-page order and loop back to Techix.
- `CASE_STUDY_FORMAT.md` — the case-study spec (section order, ids, word budgets, image and prototype rules, checklist). **Follow it for every case study.** `case-study-template.html` is the copy-and-fill start; `project-wheres-my-money.html` is the reference implementation.
- `site.css` — the whole design system: tokens, type scale, components, case-study block, print. No per-page `<style>` blocks, no inline `style=""` attributes.
- `game.js` — **Red Thread**, the footer game (owner's request): an original pixel platformer, three chapters (Blue Ruins, Ember Wastes, Ink Keep), each ending in a boss (Grey Colossus, Cinder Wyrm, Murk the Ink King), with the six Experience animals as guides. No assets: sprites, parallax backgrounds, tiles and chiptune music are all generated in code, so the game is this one file (~100 KB, ~30 KB gzipped). It is **never loaded with the page**; site.js injects it when the footer's Play button is pressed. It builds its own `.rt-*` modal (styles at the end of site.css; always dark), 320×180 canvas scaled crisp, with DOM text in the site's faces. Mechanic: the world starts ink-grey and each colour shard restores colour; beating a boss restores it fully. Progress and mute live in `localStorage` (`rt-save`, `rt-muted`). Keys: arrows/A D, Space (double jump), X (brush), C or K (colour spark: ranged, 18-frame cooldown, max 3 on screen, damages enemies and bosses, shoots down fireballs, orbs and rocks), Esc (pause), M (sound); touch buttons on coarse pointers, including ● for the spark. Boss health (20, 20, 28) is tuned for the spark. `?rtdebug` exposes `RedThread.debug` (go, place, state, ui, hurtBoss, god) for testing. Deferred work goes through `later()`, which a new session (open, close, title) cancels. Esc pauses during play and closes everywhere else; touch gets a pause button and a rotate hint in portrait. Keep the story and copy original; never borrow characters from existing games.
- `site.js` — zero-dep runtime. Every feature guards on its own DOM hook, so a page only gets what its markup asks for.
- `assets/<slug>/` — project images (WebP), each case study's `og.jpg` share card, and any prototype (`assets/wheres-my-money/prototype.html`). `assets/thumbs/` holds the 800px project thumbnails used on the landing page. `assets/og-portrait-2.jpg` is the landing page's share card (1200×630: name and role on paper beside the portrait). Share images are cached by URL, so give a new card a new filename rather than overwriting.
- `api/chat.js` — Vercel Edge Function from the old chat widget (Groq, needs `GROQ_API_KEY`). **No page calls it any more**, but the owner wants it kept; keep its persona facts in sync with the landing page. Don't wire a widget back in without being asked.
- `src/` — `src/isomorph-review/` is the source of the Isomorph prototype and its film script (Vite; not part of the site build). Everything else there is an unrelated React/TypeScript `CameraControlCard` prototype with no connection to the site. Ignore unless asked.

## Running

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Verify every visible change with Playwright screenshots at 1440×900 and 390×844, light and dark. Before a full-page screenshot, add `is-in` to every `[data-reveal]` **and scroll through the page** so lazy images load; otherwise image frames capture blank. Launch Playwright with `chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1,0.0.0.0' } })` in this environment.

Use `http://0.0.0.0:8099` to see what visitors see; `localhost` switches on draft mode (below).

## Design system

**Type.** PP Editorial New (serif: names, titles, section heads) + PP Neue Montreal (sans: everything else). Pangram Pangram, free **personal-use** licence: fine for this non-commercial portfolio, never for client or commercial work. Self-hosted in `assets/fonts/` as Latin-subset woff2 (~21 KB each): Editorial New Regular + Italic, Neue Montreal Regular + Italic + Semibold. Every page preloads Editorial Regular + Italic and Neue Montreal Regular. No Google Fonts or other third-party font requests. The sans uses **two weights only: 400** (text, labels, buttons) **and 600** (bold lead-ins, `.cs-h3`, `.cs-list b`); there is no Medium, so never write `font-weight: 500`. To add a face, subset from the owner's .otf: `python3 -m fontTools.subset in.otf --unicodes="U+0000-00FF,U+2000-206F,U+20B9,U+2190-2199,U+2264-2265" --layout-features='kern,liga,tnum,case,frac' --flavor=woff2` (add ranges if a page uses a character outside them). Editorial New's caps and italic overhangs run past a tight line box, so `.name .line` carries padding with matching negative margins; keep it or the name's tops clip.

**Scale.** `--fs-xs`, `--fs-sm`, `--fs-base`, `--fs-lg`, `--fs-xl`, `--fs-display` (plus `--fs-h2` in the case-study block). Reach for a step; never a bare `font-size: 13px`. Prose caps at `--measure`.

**Colour.** Off-white paper, near-black ink, one accent (`--accent`, the red taken from the portrait). Selection is two-tone: an ink bar for reading copy, the accent for `h1`, `h2`, `.signoff` and italics. `--ink-2` is secondary reading copy and is tuned to WCAG AA; `--ink-3` is decorative only (indices, rules), never text a visitor must read. Dark mode follows the OS unless the visitor picks one (`localStorage` key `flat-theme`). Dark tokens are wrapped in `@media screen` so print is always light.

**Spacing and layout.** `--pad-x`, `--gap`, `--section-y`, `--max`. Sizes are fluid via `clamp()`. Single breakpoint at 820px; layout media queries are written `@media screen and (max-width: 820px)` so print keeps the desktop grid.

**Motion.** Ease-out curve `--ease-out`, durations `--t-fast` / `--t-med` / `--t-slow`. Every effect has a reduced-motion path. Motion never delays reading.

## Hard constraints

- **Desktop fold.** At 1440×900 the landing page shows name, lead, facts (role, past, education, location) and the Email / Résumé / LinkedIn buttons. Case studies show eyebrow, title, summary, meta and the hero (or its top). Re-check with a screenshot after any change near the top of a page.
- **Facts are never invented.** No made-up dates, roles, metrics, quotes or outcomes. Gaps are `<span class="todo" data-todo="Dates TBC">–</span>`: visitors see the fallback text; draft mode (`html.draft`, set by the head script on localhost, `file://` or `?draft`) adds the note in accent with a dashed underline; print hides them. Find them with `grep -n 'class="todo"' *.html`.
- **Contrast** for anything meant to be read stays at AA in both themes.
- **Images**: WebP, ≤2000px long edge, quality 80, real `alt`, `width`/`height` attributes; `loading="lazy" decoding="async"` except the hero (`fetchpriority="high"`).
- **Copy** is plain and specific. No marketing filler, no stacked em dashes, no invisible Unicode.

## site.js behaviour (in run order)

1. Scroll reveal for `[data-reveal]` (`data-reveal="2"` = stagger step), then sets `window.__flat`. The inline head script removes `.js` after 3s if that flag never appears, so a broken script can't leave a page invisible.
2. Theme button.
3. Smooth scroll for **notched mouse wheels only**; trackpads and touch stay native. It cancels itself when anything else scrolls, skips scrollable ancestors and `[data-native-scroll]`, and is off under reduced motion.
4. In-page anchor scrolling under the fixed header; header hairline + hide-on-scroll-down; nav scroll-spy (index only; `#top` clears it).
5. Letter-split name intro (an `.sr-only` copy carries the name for screen readers; waits at most 600ms for fonts).
6. Work-list preview that follows the cursor (fine pointers only; side chosen once per hover).
7. `[data-magnetic]` buttons (they also set `--mx`/`--my` where the cursor enters and leaves, so the Email button's red fill grows from that point), `[data-copy]` clipboard, Bangalore clock, portrait load/parallax, and the portrait's **dither veil** (fine pointers only, off under reduced motion): a `.portrait-dither` canvas shows the photo as an 8×8 Bayer dither in `--ink-3` on `--paper` (tones normalised per photo, density follows the theme so dark mode isn't a negative), and the cursor opens a soft dithered window onto the colour photo. It redraws only while that window moves and the portrait is on screen. Keep it tertiary: decorative ink, no labels. Touch devices see the plain photo.
8. **Pixel fringes** (the owner asked for the dither in exactly two more places, nowhere else): one fixed `.pixel-fx` canvas draws the same 8×8 Bayer dither (a) as an accent halo that dissolves outward around `.btn-solid` on hover (fine pointers, off under reduced motion), and (b) trailing off both ends of each selected line in the selection's colour, skipping a side where unselected text continues on that line. The grid is page-anchored; it redraws only on selection change, scroll, resize, theme flip or while the halo animates.
9. **Pixel crew** (index, Experience rows only; the owner asked for it): every row's `.xp-body` ends with a `.xp-pix-walk[data-pix="<animal>"]`, and the Clear row also has `[data-pix="stamper"]`. These are small **original** pixel animals (never recreations of existing cartoon characters), each picked for its row: cat (Clear), rose-ringed parakeet that "talks" (Techix, AI voice), frog (Crew, gaming), bunny (Nexuscare, physio), fox (Freelance), baby one-horned rhino (IIT Guwahati, Assam). Sprites and palettes are in `SPECIES` in site.js; each has its own muted colours and its own click trick (heart, notes in ink, tongue, double hop with a blossom, stars, stomp with dust). Every red pixel is the theme accent (`THEME.r`); never add another red. Nothing is painted paper-white, or it vanishes in light mode. The animal stands on the row's hairline in the date column; site.js sizes the scene to the room under the label (max 22 cells, 66px); on a short row (no headroom for hops) it moves the scene beside the label and date text, and hides it only if neither fits. The scene's bottom offset uses `--xp-pad`, the row padding, so the two stay in sync. The clerk is a penguin who stamps invoices (paperwork in `--ink-3`/`--accent`) onto a pile and clears it at seven. It sits at the far right of the content column and hides if it would come within 16px of the prose. Hover: "!" and the animal comes over, the clerk waves its stamp. A click away from an animal calls it over; the trick fires only when the click lands near it. First ambient moves are staggered by row. Ambient moves are rare (every 6–15s), capped at two per scene each time a row comes into view; after that only blinks until hover or click, which are unlimited. Cells are drawn in whole device pixels so they stay crisp at fractional DPR. Runs on a 12fps timer, only while on screen and the tab is visible; the hand cursor shows only near a sprite. Reduced motion gets still frames that change on click. Hidden ≤820px and in print. This is sprite art, not the Bayer dither.
10. Case-study prototype embed: `.cs-proto-frame[data-proto-src]` shows a poster; desktop swaps the iframe in when idle after load, phones get a "Tap to try" button.
11. Case-study film: `.cs-video[data-video]` shows a poster, then a silent loop that plays only on screen, with a pause button; reduced motion waits for a press.
12. Footer game loader: `[data-game]` (the footer's centre Play button) injects `game.js` on first click and calls `RedThread.open()`.
13. Footer year.

Every page carries the same inline head script (theme before first paint, `.js` flag, draft mode, safety net). Copy it from `index.html` when adding a page; don't remove it.

## Placeholders still open

- Landing: freelance dates. The portrait is `assets/profile/portrait.webp` (4:5, 1040×1300, metadata stripped); if the file is ever missing, visitors see the sign-off alone and draft mode shows a dashed placeholder.
- Case studies: run the `.todo` grep above.

## Agents

- `.claude/agents/case-study-architect.md` owns case-study structure: what each page shows, in what order, with which images or prototype. Use it to create or restructure a case study.
- `.claude/agents/design-critic.md` reviews any visible change and only advises (Must fix / Should fix / Could try). Run it after visible changes, then apply what holds up.

## Deploy

Vercel builds every pushed branch as a preview and deploys `main` to production (bedanta.vercel.app). Pages load the Vercel Web Analytics script from `/_vercel/insights/script.js` (it 404s locally; that's expected).
