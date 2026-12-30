/**
 * The intro. One canvas, about three seconds, first visit only. Just the S.
 *
 *   1  the S is there from the first frame, navy on ivory
 *   2  it turns into a window on real work, over a few backgrounds
 *   3  we fly through it, and the home page is on the other side
 *
 * No skip button. A click, key or scroll still moves it on to the end, so nobody
 * who is already using the page is held up. `draw` is a pure function of time.
 */
import { S } from '../data/logo';
import { clamp, mix } from './state';

/* The backgrounds behind the photographs. Under three changes a second. */
const GROUNDS = ['--sky', '--sun', '--pink', '--haze', '--orange', '--leaf'];

const CUT = 420, STEP = 350, FADE = 150;
const FLY = CUT + STEP * GROUNDS.length;
const END = FLY + 850;

const out = (t: number) => 1 - (1 - t) ** 4;
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export function intro() {
  const root = document.documentElement;
  const done = () => root.classList.remove('intro');
  if (!root.classList.contains('intro')) return;
  const host = document.querySelector<HTMLElement>('[data-intro-photos]');
  if (!host) return done();
  try { sessionStorage.setItem('slabb-intro', '1'); } catch { /* private window */ }

  const css = getComputedStyle(root);
  const c = (n: string) => css.getPropertyValue(n).trim();
  const ink = c('--ink');
  const paper = c('--paper');
  const grounds = GROUNDS.map(c);
  const photos = (JSON.parse(host.dataset.introPhotos!) as string[]).map((src) => Object.assign(new Image(), { src }));

  const cv = document.createElement('canvas');
  cv.className = 'intro__stage';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  root.classList.add('intro-on');
  const g = cv.getContext('2d')!;
  let w = 0, h = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
  };
  size();
  addEventListener('resize', size);

  const sPath = new Path2D(S);
  function draw(t: number) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);

    const n = Math.floor((t - CUT) / STEP);
    const cut = clamp(n, 0, grounds.length - 1);
    let zoom = Math.min(w * 0.62, h * 0.56, 520) / 487;
    let cx = 252;
    let cy = 218;
    let spin = 0;
    if (t >= CUT && t < FLY) {
      const p = ((t - CUT) % STEP) / STEP;
      zoom *= 1 + 0.045 * (1 - out(p));
      spin = (cut % 2 ? 1 : -1) * 0.03 * (1 - out(p));
    }
    // Through the thick of the S. That point slides to the middle of the
    // window as it grows, so the edges leave on every side at once.
    const f = span(t, FLY, END);
    if (f > 0) {
      const e = f * f * f;
      zoom *= 1 + e * 60 * Math.max(1, Math.hypot(w, h) / 1400);
      const a = out(clamp(f * 1.5));
      cx = mix(cx, 120, a); cy = mix(cy, 345, a);
      spin = -0.5 * e;
    }
    const cam = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.translate(w / 2, h / 2);
      g.rotate(spin);
      g.scale(zoom, zoom);
      g.translate(-cx, -cy);
    };

    // Each background and photograph melts into the next.
    const melt = t < CUT ? 0 : cut === grounds.length - 1 && t >= FLY ? 1 : clamp(((t - CUT) - cut * STEP) / FADE);
    const before = cut ? grounds[cut - 1] : paper;
    g.fillStyle = t < CUT ? paper : before;
    g.fillRect(0, 0, w, h);
    if (melt > 0) { g.globalAlpha = melt; g.fillStyle = grounds[cut]; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    // The strip where the scrollbar will be takes the same colour.
    root.style.backgroundColor = t > FLY + 300 ? '' : melt > 0.5 ? grounds[cut] : before;

    g.fillStyle = ink;
    cam();
    if (t < CUT) { g.fill(sPath); return; }

    // The S is a hole in the slab. Behind it, first the work, then the page.
    g.globalCompositeOperation = 'destination-out';
    g.fill(sPath);
    g.globalCompositeOperation = 'source-over';
    const fade = 1 - span(t, FLY + 120, FLY + 520);
    if (fade > 0) {
      g.save();
      g.clip(sPath);
      g.globalAlpha = fade;
      const paint = (im: HTMLImageElement | null) => {
        if (!im || !im.complete || !im.naturalWidth) { g.fillStyle = ink; g.fill(sPath); return; }
        const k = Math.max(500 / im.naturalWidth, 440 / im.naturalHeight) * 1.12;
        const iw = im.naturalWidth * k, ih = im.naturalHeight * k;
        g.drawImage(im, 252 - iw / 2, 218 - ih / 2, iw, ih);
      };
      if (melt < 1) paint(cut ? photos[(cut - 1) % photos.length] : null);
      g.globalAlpha = fade * melt;
      paint(photos[cut % photos.length]);
      g.restore();
    }
  }

  let from = 0;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    done();
    root.classList.remove('intro-on');
    root.style.backgroundColor = '';
    removeEventListener('resize', size);
    ways.forEach((w) => removeEventListener(w, hurry));
    cv.remove();
  };
  // Skipping still flies through the S; it just leaves now.
  const hurry = () => {
    const t = performance.now() - from;
    if (t < FLY) from = performance.now() - FLY;
  };
  const ways = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;

  // For checking single frames in development: ?intro=1200
  const frozen = import.meta.env.DEV && Number(new URLSearchParams(location.search).get('intro'));
  if (frozen) {
    root.classList.toggle('intro', frozen < FLY);
    Promise.all(photos.map((p) => p.decode().catch(() => {}))).then(() => draw(frozen));
    return;
  }

  const loop = (now: number) => {
    if (over) return;
    const t = now - from;
    // The page's own entrance starts as the hole opens onto it.
    if (t > FLY + 250) done();
    if (t >= END) return finish();
    draw(Math.max(0, t));
    requestAnimationFrame(loop);
  };
  draw(0);
  // Give the photographs a moment, but never make anyone wait on them. In a
  // background tab, wait to be looked at.
  const looked = document.hidden
    ? new Promise((r) => document.addEventListener('visibilitychange', r, { once: true }))
    : Promise.resolve();
  looked.then(() => Promise.race([Promise.all(photos.map((p) => p.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 500))])).then(() => {
    from = performance.now();
    ways.forEach((w) => addEventListener(w, hurry, { passive: true }));
    requestAnimationFrame(loop);
  });
}
