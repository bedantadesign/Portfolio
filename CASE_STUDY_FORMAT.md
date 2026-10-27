# Case study format (flat design)

The format every `project-*.html` page follows on the Flat_Design branch.
Start from `case-study-template.html`. Styles live in `site.css` under the
`── Case study ──` block; behaviour comes from `site.js` (nothing
case-study-specific is needed there). The pilot is
`project-wheres-my-money.html`.

## Who this is for

Recruiters, hiring managers and design leads, skimming. Most give a case
study 60 to 90 seconds. In that time the page has to answer four questions,
in this order:

1. What was this? (title, one-line summary)
2. What did Bedanta do? (meta row, "What I did")
3. What changed because of it? (outcome)
4. Show me the thing. (hero artefact)

Everything after the TL;DR strip is for the few who keep reading. Write it
so someone can stop at any section boundary and still leave with the story.

## Page skeleton (required, in this order)

| # | Block | Class | Budget |
|---|---|---|---|
| 1 | Header (same markup as `index.html`, links point to `index.html#…`) | `.site-head` | — |
| 2 | Back link to `index.html#work` | `.cs-back` | 2 words |
| 3 | Eyebrow: context, domain, client | `.label` | ≤ 6 words |
| 4 | Title | `.cs-title` | the project name |
| 5 | One-line summary: what it is + who it's for | `.cs-summary` | ≤ 30 words |
| 6 | Hero artefact: live prototype **or** strongest image | `.cs-proto` / `.cs-hero` | 1 item |
| 7 | Meta row: Role · Team · Timeline · Type | `.cs-meta` | ≤ 6 words per cell |
| 8 | TL;DR strip: The problem · What I did · Outcome | `.cs-tldr` | ≤ 30 words per cell |
| 9 | Sections (below) | `.cs-section` | see below |
| 10 | Next project link | `.cs-next` | title + ≤ 12 words |
| 11 | Footer (same as `index.html`) | `.site-foot` | — |

Items 3 to 6 must be visible in the first screen at 1440×900. With a
prototype hero, the title block and prototype sit side by side
(`.cs-head-grid.has-proto`); with an image hero, the image follows the
summary at full width.

## Sections

Each section is a `.cs-section`: a sticky label column (number + short
serif heading) and a reading column. Headings are plain statements of what
the section shows, not "§ 03 Mapping the Flow".

### Required

| Section | What goes in it | Budget |
|---|---|---|
| **The problem** | The situation and why it hurts, in the user's terms. Evidence if you have it. Optional single pull quote (`.cs-quote`) stating the design question. | ≤ 120 words |
| **Role and constraints** | What you owned, who else was involved, and the 2–4 constraints that shaped the design (`.cs-list`). | ≤ 120 words + list |
| **The work / key decisions** | 2–4 decisions that changed the design. Each: `.cs-h3` heading naming the decision, ≤ 80 words on why, then 1–2 figures that prove it. Process steps that didn't change anything get cut. | ≤ 80 words per decision |
| **Outcome / what I'd do next** | Shipped results with numbers if they exist. If unshipped or unmeasured, say so and name what you'd measure. What you'd change. | ≤ 150 words + list |

### Optional (use only when they carry weight)

- **The flow / system** — one overview figure or 3-up gallery when the
  structure itself is the insight.
- **Boundary** (`.cs-split`) — what you owned vs. what you deliberately
  left to others. Use when scope judgement is part of the story.
- **Research findings** — max 3–4 findings as a `.cs-list`, each tied to a
  design decision later on the page. Findings that don't lead anywhere get cut.
- **Tools / AI workflow** — a short `.cs-list`, only when how you worked is
  part of the pitch.

Total body copy: aim for **≤ 1,000 words**. 6 sections maximum.

## Images

- **Count:** 4 to 10 figures per page. Fewer, larger, better.
- **One idea per figure.** If two screenshots make the same point, keep the
  stronger one. Near-duplicates (same screen, different thread or state
  that isn't the point) get cut.
- **Captions say what to notice**, not what the image is:
  `<span class="n">04</span><b>Mid-check.</b> One step confirmed, the next
  still running.` A bold 1–3 word label, then ≤ 15 words.
- **Ratios:**
  - Desktop UI / mockups: 16:9 to 4:3, full reading-column width
    (`.cs-gallery.cols-1` or a bare `.cs-figure`).
  - Phone screens: `.cs-figure.is-phone` (tinted plate, bezel corners
    clipped, normalised to 9:19). Group in 2s or 3s with
    `.cs-gallery.is-scroller` (`cols-3` for three); a lone phone shot gets
    `.is-solo` so it doesn't sit on a full-width plate. On mobile these
    become a swipeable row.
  - Brand / identity: full width; let it breathe.
- **Files:** WebP, ≤ 2000px long edge, quality 80, in `assets/<slug>/`.
- **Markup:** always `width`/`height` attributes (real pixel size, prevents
  layout shift), meaningful `alt`, `loading="lazy" decoding="async"`. The
  hero image only gets `fetchpriority="high"` and no lazy loading.

## Prototype embeds

- Wrap in `.cs-proto` with `data-native-scroll` (the smooth scroller then
  leaves wheel events inside it alone).
- The iframe renders at the app's native size (412×874 for phone
  prototypes) and is scaled with `--s` on `.cs-proto`; never squeeze the
  iframe itself or the app grows internal scrollbars. Adjust the native
  size in `site.css` if a prototype isn't phone-sized.
- Always pair it with an **Open full screen ↗** link (`.cs-proto-cap`), so
  it still works if the embed fails or on small screens.
- A hero prototype loads eagerly; any other embed gets `loading="lazy"`.
- Give the iframe a `title`.
- Prototypes must be self-contained files in `assets/<slug>/`.

## Missing facts

Never invent a date, metric, quote or outcome. Mark the gap as
`<span class="todo" data-todo="Timeline TBC">–</span>`. Visitors see the
fallback text (an en dash, or a vague-but-true phrase like "During
college"). Draft mode (localhost, `file://` or `?draft` on any URL) adds the
`data-todo` note in accent colour with a dashed underline, so gaps are
obvious on review. Print hides them. List every `.todo` in the PR or commit
message. Find them all with:

```bash
grep -n 'class="todo"' index.html project-*.html
```

## Writing

- Plain and specific. First person. Short sentences.
- Name the decision, then the reason. Skip "I conducted extensive research".
- No marketing filler, no stacked em dashes, no "seamless", "robust",
  "delightful".
- Numbers as digits. Product names spelled the way the product spells them.

## Technical rules

- Load `site.css` + `site.js` + the Google Fonts link + the inline head
  script exactly as `index.html` does. Never load `shared.css`,
  `shared.js` or three.js on a flat page.
- No inline `style=""`. Stagger reveals with `data-reveal="1"`, `"2"`, …
- Type comes from the tokens (`--fs-*`, `.label`, `.cs-h2`, `.cs-h3`); no
  bare px font sizes.
- New case-study layout goes in the `── Case study ──` block of
  `site.css`, not in an inline `<style>`.
- Section `id`s are short and lowercase (`#problem`, `#decisions`).

## Checklist before a case study ships

- [ ] First screen at 1440×900 shows eyebrow, title, summary and the hero artefact.
- [ ] Meta row has Role, Team, Timeline, Type (gaps marked `.todo`).
- [ ] TL;DR strip answers problem / what I did / outcome in ≤ 30 words each.
- [ ] Every section is under budget; total body copy ≤ 1,000 words.
- [ ] Every decision has a figure that proves it; no orphan images.
- [ ] No near-duplicate images; every caption says what to notice.
- [ ] All images have real `width`/`height`, `alt`, lazy loading (hero excepted).
- [ ] Prototype (if any) has the full-screen link and `data-native-scroll`.
- [ ] No invented facts; every `.todo` listed for the user.
- [ ] No console errors (the PP font 404s are expected until the files land).
- [ ] No horizontal scroll at 390px; tested light and dark.
- [ ] Next-project link points at the next row in `index.html`'s work list.
