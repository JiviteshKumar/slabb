# SLABB design system (Phase 1)

Implemented in `src/styles/tokens.css`. The brief is `SLABB-PHASE-1-CHANGES.md`, one
folder up.

## Colour

One light theme. The brief asks for a soft ivory beige ground and a navy logo, so there
is no dark variant and the logo is never recoloured.

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F5EEE1` | Ivory ground |
| `--surface-2` | `#E7DCC7` | Quiet bands |
| `--ink` | `#102A56` | Type, logo, buttons |
| `--page` = `--sky` | `#AECAF5` | The secondary colour, on every page |
| `--haze` | `#DDE7F6` | A paler step of it, for quiet sections |
| `--orange` `--pink` `--sun` `--leaf` | | Intro backgrounds; sun and leaf on the Home tiles |

Light blue goes with the navy and fills the highlighted phrase in the title, the closing
band and one or two sections a page. The other colours are for a moment, not for bands.

## Type

Outfit 600 for headings, Inter for body, both self-hosted. Every page opens on one giant
title (`--fs-giant`) with nothing above it, then one bold line (`.open__intro`). One
phrase in each title sits on a block of light blue (`.hl`). Small uppercase labels
are gone by request; don't bring them back.

On Our Work the service headings are uppercase and always the largest thing in the
section. Client names stay small.

## The S

The S of the logo is the one graphic device: a window for photographs (`ShapeS`, which
changes picture while it is on screen when given several) and the intro. The logo itself
is always navy and never recoloured. No letters cropped into shapes or filled with
pictures elsewhere, no coloured cut-outs behind things: Rachita found them childish.

## Motion

- **Intro** (`scripts/intro.ts`): home page, once per visit, about three seconds. The S is
  there from the first frame, turns into a window onto real projects over six backgrounds,
  and we fly through it into the page. There is no skip button; a click, key or scroll moves it on. In development,
  `/?intro=1200` freezes it at 1200 ms.
- **Cursor**: the visitor's own. No custom cursor, and nothing pops up behind it.
- **Footer logo** (`FooterLogo.astro`, `pool()` in `scripts/motion.ts`): the letters rise in
  solid navy, then a soft pool of project photograph glides through them, and follows the
  cursor when it is near. Between glides the logo is plain navy.
- **Boxes** (`components/Wall.astro`): full-height photographs with the words set into navy
  at the foot. The picture under the cursor comes slowly forward and the others step back. On
  About they have no photograph: ivory, with the navy rising through light blue.
- **Films** (`components/Reel.astro`): silent, looping, loaded and played only on screen, with
  a pause button. Files are in `public/videos`, 720 px wide, no sound.
- **Glide** (`scripts/glide.ts`): mouse wheel steps become one continuous movement. Trackpad,
  touch, keys and the scrollbar are left to the browser.
- **Pointer** (`scripts/react.ts`): letters in headings and words in paragraphs are pushed
  aside, lift and turn blue (`--near`) near the cursor, then spring back. Photographs tilt
  towards it, logos swell, buttons and links pull. Hero tiles turn over from the side it came
  in. A finger does the same on a touch screen, while it is down.
- **Scroll**: headings and rows arrive in turn, panels sink under the next one,
  name rows speed up a little with the page.
- The rotating word on Home turns every 2.3s with half the tiles. It stops when off screen. The logo strip runs two ways and pauses on hover.
- Scripts write `transform`; stylesheets use `translate`, `rotate` and `scale`.
  Keep it that way so the two add up instead of fighting.
- It always runs, on every device. There is no switch, and the system's reduced-motion
  setting is not followed (client's decision, 30 December 2026).
- Without JavaScript every page is complete and static.
- The logo geometry all of this draws from is in `src/data/logo.ts`.

## Shape

Pill means you can click it. Boxes, panels and the Home tiles are square and run edge
to edge; photographs have a small radius.
