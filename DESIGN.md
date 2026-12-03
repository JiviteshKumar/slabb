# Slabb — design system

Everything here is implemented in `src/styles/tokens.css`. This file explains the
reasoning so the next person changing it knows what is deliberate.

## Colour

| Token | Light | Dark | Role |
|---|---|---|---|
| `--ink` | `#102A56` | — | The brand navy. Sampled from the logo supplied in the sitemap PDF, which confirmed the value taken from the deck. |
| `--paper` | `#F8F7F2` | — | The brand cream, from the deck. |
| `--marigold` | `#E2762F` | `#F0914A` | Accent. Taken from the Onam décor work — marigold garlands and brass — not picked at random. |
| `--marigold-deep` | `#B4531B` | `#F2A368` | The text-safe accent. Passes AA on cream; the bright one does not. |
| `--bg` / `--fg` | cream / navy | `#0B1E3F` / `#F1EEE6` | Page ground and type. |
| `--accent-on-inverse` | `#E2762F` | `#AD520E` | The accent **inside an ink band**. See below. |

### Why `--accent-on-inverse` exists

`.band--ink` flips with the theme: navy ground in light mode, cream ground in dark.
A single accent value cannot serve both. The bright marigold reads at 4.62:1 on navy
and 2.08:1 on cream — unreadable. Anything coloured by the accent *inside* an ink
band must use `--accent-on-inverse`, not `--accent`.

### Measured contrast

Every token pair was checked against each ground it is actually used on, in both
themes, with the audit in `scratchpad/audit.mjs`. All pass WCAG AA (4.5:1 for body
text, 3:1 for large).

| Pair | Ratio |
|---|---|
| `--fg-muted` `#536587` on surface-2 (worst case) | 4.63 |
| `--fg-faint` `#60718E` on paper | 4.61 |
| `--accent-text` `#AD501A` on surface | 4.60 |
| `--accent` on an ink band, light | 4.62 |
| `--accent-on-inverse` on a cream band, dark | 4.62 |

One caveat worth keeping: `--fg-faint` clears AA on paper and surface but reaches
only 3.90 on surface-2. The single place it appears on surface-2 is the card
fallback, which is large text. Don't use it for small text on that ground.

Dark mode is a real inversion, not a filter: navy becomes the ground and cream the
type, which is how the deck already uses the two colours on its ink slides.

**The accent appears once or twice per screen.** It marks the current nav item, the
one active filter, the live slots in the brief sentence, and focus rings. It is not
used for eyebrows, rules, borders or decoration. If you find yourself adding a third
marigold thing to a screen, one of them should be neutral.

## Type

| Role | Face | Why |
|---|---|---|
| Display | **Outfit** 500–600 | Geometric with rounded bowls and a double-storey `a` — the closest free match to the Slabb wordmark. |
| Body | **Inter** 400–500 | Neutral, legible at 14–16px. |
| Editorial | **Instrument Serif** italic | Pull quotes only. No competitor in this market uses a serif; it reads hospitality rather than ad agency. |

All three are self-hosted from `public/fonts` (latin + latin-ext, variable, 242 KB
total). Nothing loads from Google at runtime.

Headings sit at weight 600, never 800 or 900 — size carries the hierarchy.

### Wide-tracked uppercase has exactly two jobs

This treatment is the brand deck's own furniture (`SLABB.IN // BRAND DECK` … `SLIDE
03 // 40`), so it belongs on the site. It was over-applied in the first build — nav,
eyebrows, tags, counts, field labels and section rules all had it, which flattens its
meaning. It now appears in two places only:

1. **Section rules** — the thin line at the top of each band, label left, label right.
2. **Project category eyebrows** on work cards.

Nav links, form labels, tags and buttons are sentence case.

## Radius

Radius encodes what a thing *is*, rather than being one value everywhere.

| Token | Value | Used for |
|---|---|---|
| `--r-sm` | 3px | Static labels, tags, inputs |
| `--r-md` | 6px | Cards, image plates |
| `--r-lg` | 10px | Large surfaces, project hero images |
| `--r-pill` | 999px | **Interactive only** — buttons, filters, jump links |

A pill means you can click it. A rectangle means you can't. Tags were pills in the
first build, which made them look like filters.

## Motion

All of it lives in `src/styles/motion.css` and `src/scripts/motion.ts`.

**Three rules the implementation keeps to.**

1. **Nothing is hidden unless JavaScript is running.** An inline script in `<head>`
   adds `.js` to the root element before first paint, and every hiding rule is
   scoped to `.js`. With scripts blocked the page is complete and static, not blank.
   Verified: 20 animated elements, 0 hidden, no `.js` class.
2. **Anything on screen at load appears immediately.** The observer marks
   everything in the first viewport `is-instant` and skips its transition, so the
   first frame is never empty.
3. **`prefers-reduced-motion: reduce` turns all of it off** — reveals, the hero
   sequence, the marquee, the scroll bar, the page transitions and the card morph.

**What moves**

| Where | What happens |
|---|---|
| Page to page | Native cross-document view transitions. Clicking a work card morphs its photograph into the hero of the project page. |
| Headlines | Words rise out of a clip, 28ms apart. Split at build time by `SplitText.astro`, so the markup is real text with real spaces — screen readers and find-in-page read the line as written. |
| Hero, every page | A short stagger on the rest: rule, strapline, body, buttons. |
| Below the fold | Fade and rise with a 70ms stagger inside a group. Image plates wipe up from a `clip-path` instead of fading, which suits photography. |
| Section rules | The deck's hairline draws itself in from the left as its section arrives. |
| Hero and service images | Scroll-linked parallax drift via `animation-timeline: view()` — no scroll listener, runs on the compositor. Browsers without view timelines get a still image. |
| Work filters | FLIP — positions are measured before the change and each card is played from where it was to where it landed, so nothing jumps. |
| Work cards | A marigold "View" puck follows the pointer. Fine pointers only, so it never appears on touch. |
| Navigation | A marigold rule slides between items on hover and returns to the current page. Re-measured after webfonts land, since the links change width. |
| Project pages | Block numbers stick beside their block while it scrolls. A 2px scroll-progress bar across the top. |
| Industries | A marquee that reverses direction when you scroll up, paused on hover and on focus. |
| Cards | The title's underline grows from the left. Images scale 1.025. |
| Buttons | Hover is a surface step; press is a 0.985 scale down. |

**Deliberately not used:** `will-change` as a standing declaration. It would promote
every revealable element to its own compositor layer for the life of the page, which
on an image-heavy grid costs more than the transition it is meant to help.

**Everything above the fold is kept under half a second** on purpose. Every
millisecond the opening content spends hidden is a millisecond added to Largest
Contentful Paint. The longer, more expressive reveals are reserved for content below
the fold, where they are free.

Measured after the motion went in: the LCP element is unchanged on every page (the
hero paragraph on Home, the cover image on project pages — not the headline), LCP
2.2–3.1s, CLS 0, and the whole motion layer adds about 1 KiB. Verified with motion
explicitly enabled, because **headless Chrome defaults to
`prefers-reduced-motion: reduce`** and will otherwise tell you the animations are
fine when it never ran them.

No floating shapes, gradients, glows or blurred blobs. Nothing animates on an
infinite loop except the marquee, which stops on hover.

## Spacing

A 4px scale, `--s-1` through `--s-10`, plus `--band` for vertical section rhythm.
Side gutters are `max(20px, env(safe-area-inset-left))` so the layout clears a phone's
system bars. No arbitrary pixel values.

## Layout

- `--max: 1180px`, content measure capped at 68ch.
- Grids use `auto-fill` with `minmax`, so columns reflow instead of squashing.
- Every grid and flex child that holds text has `min-width: 0`.
- Verified: no horizontal overflow on any page at 390px.

## Accessibility

- Visible focus ring on every interactive element, 2px accent, 3px offset.
- Skip link to `#main`.
- `aria-current="page"` on the active nav item; `aria-pressed` on filters.
- Alt text on every image, describing what is in the photograph.
- `color-scheme` set in both themes so native controls and scrollbars follow.

## Credit

Three rules above — the two-job limit on wide-tracked uppercase, radius by size, and
hover-as-surface-step rather than a lift — came from reviewing the first build against
[unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, CC BY 4.0.
