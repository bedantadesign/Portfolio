# Bedanta Mandal — Portfolio

Product and brand design portfolio. One résumé-paced landing page (profile, experience, selected work, contact, photo) plus one case study per project, all in a flat, type-led design.

## Stack

- Plain HTML + CSS + vanilla JS. No build step, no frameworks, no client-side dependencies.
- `site.css` holds the design system; `site.js` holds the runtime (theme, smooth wheel scrolling, scroll reveals, project previews, copy-to-clipboard, poster-first prototype embeds).
- Fonts: PP Editorial New + PP Neue Montreal (Pangram Pangram, personal-use licence), self-hosted from `assets/fonts/`. No third-party font requests.
- Hosted on Vercel: every branch gets a preview, `main` is production.

## Pages

| Page | What it is |
|---|---|
| `index.html` | Landing page |
| `project-clear.html` | Clear: product design work compilation |
| `project-wheres-my-money.html` | Where's My Money?: agentic dispute flow for Jupiter, with a live prototype |
| `project-medlock.html` | Medlock+: physiotherapy clinic software |
| `project-debunked.html` | DeBunKeD: misinformation research |
| `project-cadance.html` | Cadance Run Club: brand identity |
| `project-nofence.html` | Trust the line: virtual pasture concept for Nofence, with a prototype |
| `project-isomorph.html` | What changed?: approval screen concept for Isomorph, with a film and a prototype. One-minute version: `digest-isomorph.html` |
| `project-techix.html` | Techix Academy: redesign and relaunch of an AI voice mock-interview product, in 9 days |

New case studies follow `CASE_STUDY_FORMAT.md`; start from `case-study-template.html`.

## Running locally

```bash
python3 -m http.server 8099
# open http://localhost:8099
```

Localhost turns on draft mode, which marks unfilled facts in blue. Add `?draft` to any deployed URL to see the same.
