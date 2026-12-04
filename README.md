# slabb.in

The Slabb website. Astro, static output, no runtime JavaScript framework.

**Live:** https://jiviteshkumar.github.io/slabb/ — pushing to `main` deploys it.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/
npm run preview  # serve dist/
```

## Where things live

| Path | What |
|---|---|
| `src/data/site.ts` | Contact details, nav, the six services, portfolio categories, process, industries. Single source of truth — change it here and every page follows. |
| `src/content/projects/*.md` | One file per project, with its images beside it. |
| `src/content.config.ts` | The project schema. |
| `src/styles/tokens.css` | Colour, type, spacing and radius tokens, light and dark. |
| `src/styles/fonts.css` | Self-hosted `@font-face` rules. Regenerate only if the font set changes. |
| `src/layouts/Base.astro` | `<head>`, SEO, Open Graph, JSON-LD, skip link, nav, footer. |
| `src/components/` | Logo, Nav, Footer, ProjectCard. |
| `public/` | Logo, favicons, OG card, fonts, robots.txt. |

## Adding a project

Create `src/content/projects/my-project.md`, drop its images in the same folder, and
that is the whole job — the work grid, the category filters, the home page's featured
row, the service pages' "relevant work" links and "more projects" all read from it.

```yaml
---
title: "The poetic line"            # card and page title
summary: "Décor and content for X"  # the plain descriptor under it
client: "Client name"
categories: ["Décor & Spaces"]      # must match src/data/site.ts categories
services: ["Styling", "Execution"]
cover: "./my-cover.jpg"
coverAlt: "What is actually in the photograph"
gallery:
  - src: "./second.jpg"
    alt: "…"
depth: "full"      # 'full' = five-block case study, 'short' = image-led
featured: true     # appears on the home page
order: 1           # lower sorts first
draft: false       # true keeps it out of the build entirely
---

## The Concept
…

## What We Did
…
```

`categories` is validated against the list in `src/data/site.ts`. A typo fails the
build rather than silently dropping the project out of a filter.

## Deploying

Live on GitHub Pages; pushing to `main` builds and publishes. Netlify is set up
too, for when slabb.in is ready. Both are env-driven:

| | `SITE_URL` | `BASE_PATH` | `PUBLIC_FORMS` |
|---|---|---|---|
| GitHub Pages | `https://jiviteshkumar.github.io` | `/slabb` | unset — form falls back to email |
| slabb.in | `https://slabb.in` | `/` | `netlify` |

Full steps in [DEPLOY.md](DEPLOY.md). `netlify.toml` is committed.

1. Push this folder to a Git repository.
2. Netlify → Add new site → Import an existing project → pick the repo.
3. Build command `npm run build`, publish directory `dist`. Netlify reads these from
   `netlify.toml`, so the defaults should already be right.
4. Domain settings → add `slabb.in` → follow the DNS instructions.

The contact form posts to **Netlify Forms** (`data-netlify="true"` on the form in
`src/pages/contact.astro`). Submissions appear under Forms in the Netlify dashboard;
add a notification there to forward them to `connect@slabb.in`. A honeypot field is
already wired. The form only works once the site is on Netlify — anywhere else it
needs a different endpoint, and the "Copy it instead" button is the fallback either way.

Cloudflare Pages works too, but the form would need Formspree or Web3Forms instead.

## Share cards

Every page has its own 1200×630 Open Graph image in `public/images/og/`. Project
cards pair the project's own photograph with its title set in Outfit; the five core
pages are type-only. They are generated, not hand-made — the scripts are
`ogcards.py` and `ogpages.py`. Rerun them after adding a project, or the new page
falls back to the home card.

## Analytics

Off by default. To turn on Plausible, set one environment variable in Netlify:

```
PUBLIC_PLAUSIBLE_DOMAIN=slabb.in
```

The script only renders when that variable is present, so no tracking runs until
someone decides it should. Plausible needs no cookie banner, which keeps the consent
popup off the site. Swap in Cloudflare Web Analytics by editing the one block at the
bottom of `src/layouts/Base.astro`.

## Measured

Lighthouse, mobile profile, against the local preview server (which serves
**uncompressed** — Netlify adds brotli, so production will be faster):

| Page | Perf | A11y | Best practices | SEO | CLS |
|---|---|---|---|---|---|
| Home | 95 | 100 | 100 | 100 | 0 |
| Our work | 94 | 100 | 100 | 100 | 0 |
| A project page | 96 | 100 | 100 | 100 | 0 |
| Contact | 99 | 100 | 100 | 100 | 0 |

The home page's HTML is 40.2 KB raw and 8.4 KB gzipped, so the real first paint
beats the numbers above.

Also verified, in both light and dark, on all eight routes: no console errors, no
failed image loads, no horizontal overflow at 390px, no heading-level skips, no
unlabelled controls, no duplicate IDs, and AA contrast throughout.

## Browser support

Built and checked in Chromium. Three modern CSS features are load-bearing, all of
them Baseline and supported in current Chrome, Edge, Firefox and Safari:
`color-mix()` (button hover), CSS multi-column with `break-inside` (project
galleries) and `text-wrap: balance` (headings, which degrade to normal wrapping if
unsupported). **Firefox and Safari have not been opened against this build** — worth
ten minutes on a real device before launch.

## Still to do

- Phase 4: expand the five full case studies, add real galleries. Search the content
  files for `Phase 4:` comments.
- Three projects are `draft: true` because the only assets are third-party Instagram
  screenshots. They stay out of the build until real artwork exists.
- `src/pages/about.astro` — the four beliefs are assembled from lines in the brand
  deck. Confirm or replace them.
- Replace `public/images/slabb-wordmark*.png` if a vector original turns up. The
  current files were extracted from a raster in the sitemap PDF.

## Credits

Design direction follows `DESIGN.md`. The slop review that shaped three of its rules
is [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, CC BY 4.0.
