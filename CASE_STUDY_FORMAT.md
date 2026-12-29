# Case study format (flat design)

The format every `project-*.html` page follows on the Flat_Design branch.
Start from `case-study-template.html`. Styles live in `site.css` under the
`── Case study ──` block. The only case-study behaviour in `site.js` is the
poster-first prototype embed. The pilot is `project-wheres-my-money.html`.

## Who this is for

Recruiters, hiring managers and design leads, skimming. Most give a case
study 60 to 90 seconds. In that time the page has to answer four questions,
in this order:

1. What was this? (title, one-line summary)
2. What did Bedanta do? (meta, "What I did")
3. What changed because of it? (outcome)
4. Show me the thing. (hero artefact)

Everything after the TL;DR strip is for the few who keep reading. Write it
so someone can stop at any section boundary and still leave with the story.

## Page skeleton (required, in this order)

| # | Block | Class | Budget |
|---|---|---|---|
| 1 | Header (same markup as `index.html`; links point to `index.html#…`; `aria-current="true"` on Work) | `.site-head` | n/a |
| 2 | Back link to `index.html#work` | `.cs-back` | 2 words |
| 3 | Eyebrow: context, domain, client | `.label` | ≤ 6 words |
| 4 | Title | `.cs-title` | the project name |
| 5 | One-line summary: what it is + who it's for | `.cs-summary` | ≤ 30 words |
| 6 | Meta: Role · Team · Timeline · Type | `.cs-meta` | ≤ 6 words per cell |
| 7 | Hero artefact: prototype **or** strongest image | `.cs-proto` / `.cs-hero` | 1 item |
| 8 | TL;DR strip: The problem · What I did · Outcome | `.cs-tldr` | ≤ 30 words per cell |
| 9 | Sections (below) | `.cs-section` | see below |
| 10 | Contact strip: Email · Résumé | `.cs-contact` | 1 line |
| 11 | Next project link | `.cs-next` | title + ≤ 12 words |
| 12 | Footer (same as `index.html`) | `.site-foot` | n/a |

**First screen rule.** At 1440×900 the first screen must show the eyebrow,
title, summary, the meta and the hero artefact (or the top of it).

- **Prototype hero:** `.cs-head-grid.has-proto`. Blocks 3 to 6 stack in the
  left column, with the meta as a 2×2 grid. The prototype sits in the right
  column. Both columns are top-aligned.
- **Image hero:** no `has-proto`. Blocks 3 to 6 run full width (meta as a
  4-up row), then the `.cs-hero` image full width directly below the meta.

On screens ≤ 820px everything stacks in source order.

## Sections

Each section is a `.cs-section`: a sticky label column (number + serif
heading) and a reading column. Section ids and heading wording are fixed, so
every case study reads the same way. You may italicise the last word of a
heading with `<em>`. Number sections `01`, `02`, … in the order they appear.

### Required

| Order | id | Heading | What goes in it | Budget |
|---|---|---|---|---|
| 1 | `#problem` | The problem | The situation and why it hurts, in the user's terms. Evidence only if it's sourced. Optional single pull quote (`.cs-quote`) stating the design question. | ≤ 120 words |
| 2 | `#role` | Role and constraints | What you owned, who else was involved, and the 2–4 constraints that shaped the design (`.cs-list`). | ≤ 120 words + list |
| 3 | `#decisions` | Key decisions | 2–4 decisions that changed the design. Each: a `.cs-h3` naming the decision, ≤ 80 words on why, then the figure(s) that prove it. Process steps that didn't change anything get cut. | ≤ 80 words per decision |
| last | `#outcome` | Outcome and next | Shipped results with numbers if they exist. If unshipped or unmeasured, say so plainly and name what you'd measure. What you'd change. Always the final section. | ≤ 150 words + list |

### Optional (use only when they carry weight)

Slot them in at the position shown. 6 sections maximum.

| Position | id | Heading | Use when |
|---|---|---|---|
| after `#role` | `#research` | What research showed | 3–4 findings as a `.cs-list`, each tied to a decision below. Findings that don't lead anywhere get cut. |
| before `#decisions` | `#flow` | The flow | The structure itself is the insight. One overview figure or a three-up gallery. |
| after `#decisions` | `#boundary` | Where I drew the line | Scope judgement is part of the story. A `.cs-split`: what you owned vs. what you left to others. Don't restate it elsewhere. |
| before `#outcome` | `#tools` | How I used AI | How you worked is part of the pitch. A short `.cs-list` + one sentence on where your own judgement went. |
| before `#outcome` | `#limits` | Honest limits | The project is a concept or prototype whose claims depend on what it doesn't cover (fixed scenario, untested models, unverified figures). A `.cs-list` of 3–5 limits, ≤ 25 words each. Keeps caveats out of the decisions and the outcome. Reference: `project-countersign.html`. |
| before `#outcome` (after `#tools`) | `#launch` | Launch and go-to-market | You ran the launch. ≤ 80 words on time to ship, channels and collateral; an optional `.cs-stats` row of 2–4 sourced reach numbers, each with its period; ≤ 1 figure (collateral or a post). Usage numbers belong in `#outcome`. Reference: `project-techix.html`. |

`.cs-stats` is a `<dl>` numbers row: each `<div>` holds `<dt>` label, `<dd>` figure, optional `<dd class="cs-stats-note">`. The label comes first in source for screen readers; the figure displays first.

Say each point once. If a constraint, a decision and a boundary all make the
same point, keep it in the one place it matters most.

**Total words:** ≤ 1,100 in `<main>` (labels and captions included), counted
with the command under "Checks".

## Compilation variant (several shipped projects on one page)

Use when one page covers 3+ related projects from the same employer or
client (e.g. Clear). Reference: `project-clear.html`.

- Top of page is unchanged: back link, eyebrow (start it with "Work
  compilation"), title = the company or product, summary, meta (Type says
  how many projects), image hero with a one-line caption naming the project
  it comes from (`.cs-hero.cs-figure`), and the TL;DR summed up across all
  the projects.
- Then an unnumbered `.cs-section#projects` headed "N live projects": ≤ 30
  words of context, then a `<nav>` with a `.cs-list` (number, linked project
  name, "Category. What it is", ≤ 8 words).
- Then one `.cs-section` per project, numbered to match the index, with an
  id slug, its name as the `.cs-h2`, and a fixed body: problem paragraph
  (≤ 35 words), then one figure if a real screenshot exists (no
  placeholders), then `.cs-h3` "What I did" + a 2–3 item `.cs-list` (≤ 20
  words each), then `.cs-h3` "Outcome" + ≤ 30 words.
- `#problem`, `#role`, `#decisions` and `#outcome` are replaced: the TL;DR
  and index intro carry the shared context, and each project's Outcome
  replaces the closing section. The 6-section cap doesn't apply; the word
  budget (≤ 1,100) and 4–10 figures still do.

## Images

- **Count:** 4 to 10 figures per page. Fewer, larger, better.
- **One idea per figure.** If two screenshots make the same point, keep the
  stronger one. Several scroll positions of one conversation count as one
  idea. A figure must show what its caption claims; if the right state
  doesn't exist as a screenshot, capture it from the prototype.
- **Captions say what to notice**, not what the image is:
  `<span class="n">04</span><b>Mid-check.</b> One step confirmed, the next
  still running.` A bold 1–3 word label, then ≤ 15 words.
- **Ratios:**
  - Desktop UI / mockups: 16:9 to 4:3, full reading-column width
    (`.cs-gallery.cols-1` or a bare `.cs-figure`).
  - Phone screens: `.cs-figure.is-phone` (tinted plate, bezel corners
    clipped, normalised to 9:19). A lone shot gets `.is-solo`. Two go in a
    `.cs-gallery.is-scroller`. Three go in `.cs-gallery.cols-3.is-scroller`,
    which drops the plate so each screen stays legible. On mobile all of
    these become a swipeable row.
  - Brand / identity: full width; let it breathe.
- **Files:** WebP, ≤ 2000px long edge, quality 80, in `assets/<slug>/`.
- **Markup:** real pixel `width`/`height` attributes (prevents layout shift),
  meaningful `alt`, `loading="lazy" decoding="async"`. The hero image or
  prototype poster gets `fetchpriority="high"` and no lazy loading.

## Social card

Every case study has its own `assets/<slug>/og.jpg`: 1200×630 JPEG, light
mode, title in the serif, one-line summary, and one or two hero screens.
It has to look designed, not like a cropped screenshot. Point `og:image` and
`twitter:image` at it with `og:image:width` 1200, `og:image:height` 630,
`og:image:type` image/jpeg and an `og:image:alt`.

## Prototype embeds

- **Poster first.** The frame (`.cs-proto-frame[data-proto-src]`) ships a
  poster image of the prototype's first screen. `site.js` swaps the live
  iframe in: on wide screens once the page is idle after load, and on
  screens ≤ 820px only when the visitor taps "Tap to try the prototype".
  The frame's size is fixed, so the swap never shifts layout. Never put a
  bare `<iframe>` in the first screen.
- **Size budget.** A prototype should be ≤ 500 KB and must not compile code
  in the browser. Poster-first keeps a heavier one from blocking first
  paint, but it still costs a mobile visitor who taps. Where's My Money?'s
  is 1.1 MB with an in-browser JSX compiler: re-bundle it before reusing
  that setup.
- The iframe renders at the app's native size (412×874 for phone
  prototypes) and is scaled with `--s` on `.cs-proto`. Never squeeze the
  iframe itself or the app grows internal scrollbars. Adjust the native size
  in `site.css` if a prototype isn't phone-sized.
- Wrap it in `.cs-proto` with `data-native-scroll`, so the smooth scroller
  leaves wheel events inside it alone.
- Always pair it with an **Open full screen ↗** link (`.cs-proto-cap`).
- Set `data-proto-title`; it becomes the iframe's `title`.
- Prototypes must be self-contained files in `assets/<slug>/`.
- In print, the poster stands in for the prototype.

## Film hero

Use when the flow is easier to watch than to read. Reference: `project-isomorph.html`.

- `.cs-hero > .cs-video[data-video][data-video-tall]` with a poster `<picture>`
  inside (16:9, 4:5 on phones). `site.js` adds the video and the pause button.
- Silent, ≤ 30 seconds, ≤ 3 MB per cut. Record the real prototype.
- Pair it with an **Open the prototype ↗** link in the caption.

## Digest

An optional one-minute version, `digest-<slug>.html`: same title block and
hero, a TL;DR, two figures and a short "What I did" list, ≤ 350 words. It ends
on a link to the full case study. The landing page links to the case study.

## Missing facts

Never invent a date, metric, quote, source or outcome. Mark the gap as
`<span class="todo" data-todo="Timeline TBC">–</span>`. Visitors see the
fallback text (an en dash, a vague-but-true phrase like "During college",
or nothing at all for an inline source note). Draft mode (localhost,
`file://` or `?draft` on any URL) shows the `data-todo` note in accent
colour with a dashed underline, so gaps are obvious on review. Print hides
them. A claim that needs a source keeps its sentence and gets an empty
`.todo` right after it, e.g.
`<span class="todo" data-todo="Source: where/how many reviews?"></span>`.
List every `.todo` in the PR or commit message.

## Contact strip

One line above the next-project link: a `Get in touch` label, the email
address as a `mailto:` link, and `Résumé PDF ↗` linking to the résumé
(the same URLs as `index.html`). A reader who's convinced shouldn't have to
scroll back up to act.

## Writing

- Plain and specific. First person. Short sentences.
- Name the decision, then the reason. Skip "I conducted extensive research".
- Describe what the user sees, in the product's own words. Don't use
  internal labels the UI never shows.
- No marketing filler, no stacked dashes, no "seamless", "robust",
  "delightful".
- Numbers as digits. Product names spelled the way the product spells them.

## Technical rules

- Load `site.css` + `site.js` + the three font preload links + the inline head
  script exactly as `index.html` does. Never load `shared.css`,
  `shared.js` or three.js on a flat page.
- No inline `style=""`. Stagger reveals with `data-reveal="1"`, `"2"`, …
- Type comes from the tokens (`--fs-*`, `.label`, `.cs-h2`, `.cs-h3`); no
  bare px font sizes.
- New case-study layout goes in the `── Case study ──` block of `site.css`,
  not in an inline `<style>`. Layout media queries are
  `@media screen and (max-width: 820px)` so print keeps the desktop grid.

- Wrap the next-project title in its own `<span>` inside `.cs-next-title`
  (`<span>Cadance <em>Run Club</em></span>`). The title is a space-between
  flex row, so unwrapped words and `<em>` spread across the line.

## Checks

```bash
# every unfilled fact
grep -n 'class="todo"' index.html project-*.html

# words in <main>, labels and captions included (budget: ≤ 1,100)
python3 -c "import re,sys,html;s=open(sys.argv[1],encoding='utf-8').read();m=s[s.index('<main'):s.index('</main>')];m=re.sub(r'<!--.*?-->|<(script|style)\b.*?</\1>','',m,flags=re.S);print(len(html.unescape(re.sub(r'<[^>]+>',' ',m)).split()))" project-<slug>.html
```

## Checklist before a case study ships

- [ ] First screen at 1440×900 shows eyebrow, title, summary, meta and the hero artefact.
- [ ] Meta has Role, Team, Timeline, Type (gaps marked `.todo`).
- [ ] TL;DR strip answers problem / what I did / outcome in ≤ 30 words each.
- [ ] Section ids, headings and order match the tables above; outcome is last.
- [ ] Every section is under budget; ≤ 1,100 words in `<main>`.
- [ ] Every decision has a figure that proves it, and each figure shows what its caption says.
- [ ] No near-duplicate images; no point made in more than one section.
- [ ] All images have real `width`/`height`, `alt`, lazy loading (hero/poster excepted).
- [ ] Prototype is poster-first, has the full-screen link, `data-native-scroll` and `data-proto-title`.
- [ ] `og.jpg` is 1200×630 and the meta tags point at it.
- [ ] Contact strip and next-project link are present.
- [ ] No invented facts or unsourced claims; every `.todo` listed for the user.
- [ ] No console errors (the PP font 404s are expected until the files land).
- [ ] No horizontal scroll at 320px and 390px; tested light and dark; print preview checked.
- [ ] Next-project link points at the next row in `index.html`'s work list.
