/**
 * Slabb motion: everything that moves with the scroll, and the set-up
 * for what answers the cursor or a finger (react.ts).
 *
 *  - Nothing is hidden unless JavaScript is running.
 *  - It always runs, on every device. There is no switch.
 *  - Layout is read first and written after, once a frame, and only for things
 *    that are on screen.
 */
import { clamp, mix, pointer, wake } from './state';
import { react } from './react';
import { intro } from './intro';
import { glide } from './glide';
import { S, L, A, B1, B2 } from '../data/logo';

const all = <T extends Element = HTMLElement>(q: string, from: ParentNode = document) => Array.from(from.querySelectorAll<T>(q));

/* ------------------------------------------------------------- headlines */

/** Wraps each word (and, in headings, each letter) in a span. Everything is
    measured before anything is changed, so the page is laid out twice, not
    once per heading. */
function split(list: { el: HTMLElement; letters: boolean }[]) {
  const range = document.createRange();
  const jobs = list.map(({ el, letters }) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walk.nextNode()) {
      const t = walk.currentNode as Text;
      if (t.data.trim() && !t.parentElement!.closest('.sr-only, .w')) texts.push(t);
    }
    // Splitting drops kerning, which shows at this size. Note where every
    // letter sat so the gaps can be put back.
    const size = letters ? texts.map((t) => parseFloat(getComputedStyle(t.parentElement!).fontSize)) : [];
    const before = letters
      ? texts.map((t) => Array.from(t.data, (_, i) => { range.setStart(t, i); range.setEnd(t, i + 1); return range.getBoundingClientRect().left; }))
      : [];
    return { el, letters, texts, size, before };
  });

  const made: { el: HTMLElement; gap: number; size: number }[] = [];
  jobs.forEach(({ el, letters, texts, size, before }) => {
    // A screen reader gets the sentence, not the pieces.
    if (letters && !el.querySelector('.sr-only')) (el.querySelector('a') ?? el).setAttribute('aria-label', el.textContent!.replace(/\s+/g, ' ').trim());
    texts.forEach((t, n) => {
      const frag = document.createDocumentFragment();
      let at = 0;
      for (const part of t.data.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(' '); at += part.length; continue; }
        const w = document.createElement('span');
        w.className = 'w';
        if (letters) {
          let prev: HTMLElement | null = null;
          Array.from(part).forEach((ch, i) => {
            const c = document.createElement('span');
            c.className = 'c';
            c.textContent = ch;
            w.append(c);
            if (prev) made.push({ el: c, gap: before[n][at + i] - before[n][at + i - 1], size: size[n] });
            prev = c;
          });
        } else w.textContent = part;
        frag.append(w);
        at += part.length;
      }
      t.replaceWith(frag);
    });
    el.dataset.touch = letters ? 'c' : 'w';
    all('.w', el).forEach((w, i) => w.style.setProperty('--n', String(i)));
    all('.c', el).forEach((c, i) => c.style.setProperty('--c', String(i)));
  });
  const now = made.map((m) => m.el.offsetLeft - (m.el.previousElementSibling as HTMLElement).offsetLeft);
  made.forEach((m, i) => {
    const d = (m.gap - now[i]) / m.size;
    if (Math.abs(d) > 0.002 && Math.abs(d) < 0.3) m.el.style.marginLeft = `${d.toFixed(4)}em`;
  });
}

function headlines() {
  const giant = all('main h1, .closing--huge h2');
  const rest = all('main h2:not(.closing--huge h2)');
  const small = all('main h3');
  const text = all('main p, .foot__brand p').filter((p) => !p.closest('form') && !p.querySelector('a, button'));
  split([
    ...giant.map((el) => ({ el, letters: true })),
    ...rest.map((el) => ({ el, letters: true })),
    ...small.map((el) => ({ el, letters: true })),
    ...text.map((el) => ({ el, letters: false })),
  ]);
  giant.forEach((h) => h.classList.add('rise'));
  rest.forEach((h) => h.classList.add('rise', 'rise--words'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  [...giant, ...rest].forEach((h) => io.observe(h));
}

/* --------------------------------------------------------------- reveals */

function reveals() {
  // Every item in a [data-pop] row comes in on its own.
  all('[data-pop]').forEach((row) => {
    row.dataset.revealGroup = '';
    Array.from(row.children).forEach((c) => ((c as HTMLElement).dataset.reveal = ''));
  });
  const items = all('[data-reveal]');
  if (!('IntersectionObserver' in window)) return items.forEach((el) => el.classList.add('is-in'));
  const io = new IntersectionObserver((es) => {
    const group = new Map<Element | null, number>();
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      const g = el.closest('[data-reveal-group]');
      const n = g ? (group.get(g) ?? 0) : 0;
      group.set(g, n + 1);
      el.style.setProperty('--d', `${n * 90}ms`);
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  items.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------ footer logo */

/** A soft pool of photograph moving through the navy letters. Left alone it
    glides across now and then; near the cursor it comes to it and stays. */
function pool() {
  const el = document.querySelector<HTMLElement>('[data-pool]');
  if (!el) return;
  const work = JSON.parse(el.dataset.pool!) as { src: string; x: number; y: number; zoom: number }[];
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  const g = cv.getContext('2d')!;
  const W = 1362, H = 420, X = 8, Y = 9, R = 285; // in the logo's own units
  const word = new Path2D();
  [S, L, A, B1, B2].forEach((d) => word.addPath(new Path2D(d), new DOMMatrix([1, 0, 0, 1, -X, -Y])));
  let pics: HTMLImageElement[] = [];
  let k = 1;
  const size = () => {
    k = (el.offsetWidth / W) * Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  };

  let seen = false, ready = false, n = 0;
  let x = -R, y = H / 2, r = 0, vx = 0, vy = 0;
  let t0 = 0;           // when the current glide began
  let held = false;     // the cursor has it
  const PASS = 4200, REST = 1300;

  const frame = (dt: number, now: number) => {
    if (!seen || !ready) return false;
    const b = el.getBoundingClientRect();
    const px = ((pointer.x - b.left) / b.width) * W, py = ((pointer.y - b.top) / b.height) * H;
    const near = pointer.on && px > -160 && px < W + 160 && py > -170 && py < H + 170;
    if (near && !held) { held = true; if (r < 8) { x = px; y = py; vx = vy = 0; n += 1; } }
    if (!near && held) { held = false; t0 = 0; }

    let gx = x, gy = y, gr = 0, pull = 60;
    if (held) { gx = px; gy = clamp(py, 40, H - 40); gr = R; }
    else if (t0) {
      const t = (now - t0) / PASS;
      if (t >= 1 + REST / PASS) { t0 = now; n += 1; x = -R * 1.2; vx = 0; }
      else {
        const e = clamp(t);
        const s = e * e * e * (e * (e * 6 - 15) + 10); // starts and stops without a jolt
        gx = mix(-R * 1.2, W + R * 1.2, s); gy = H / 2 + Math.sin(e * 6.3) * 70; gr = R; pull = 400;
      }
    } else if (r < 4) { t0 = now + 500; x = -R * 1.2; y = H / 2; vx = vy = 0; }

    const h = dt / 3, damp = 2 * Math.sqrt(pull);
    for (let i = 0; i < 3; i++) {
      vx += ((gx - x) * pull - vx * damp) * h; x += vx * h;
      vy += ((gy - y) * pull - vy * damp) * h; y += vy * h;
    }
    r = mix(r, gr, 1 - Math.exp(-(gr ? 5 : 4) * dt));

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    const im = pics[n % pics.length];
    if (r < 3 || x < -r * 1.3 || x > W + r * 1.3 || !im.complete || !im.naturalWidth) return true;
    g.save();
    g.scale(k, k);
    g.clip(word, 'evenodd');
    // The edge of the pool breathes, and it draws out along the way it moves.
    const go = Math.min(0.3, Math.hypot(vx, vy) / 6000), dir = Math.atan2(vy, vx), s = now / 1000;
    g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const q = r * (1 + 0.075 * Math.sin(a * 3 + s * 1.1) + 0.06 * Math.sin(a * 2 - s * 0.8)) * (1 + go * Math.cos(2 * (a - dir)));
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.clip();
    // The photograph slides a little against the pool, like something behind glass.
    const c = work[n % work.length];
    const w = W * c.zoom, ih = (w * im.naturalHeight) / im.naturalWidth;
    g.drawImage(im, clamp(W / 2 - w * c.x - (x / W - 0.5) * W * 0.05, W - w, 0), clamp(H / 2 - ih * c.y, H - ih, 0), w, ih);
    g.restore();
    return true;
  };

  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (!seen) return;
    if (!pics.length) {
      pics = work.map((p) => Object.assign(new Image(), { src: p.src }));
      size();
      addEventListener('resize', size, { passive: true });
      el.append(cv);
      setTimeout(() => { ready = true; wake(frame); }, 1500); // once the letters are up
    }
    wake(frame);
  }).observe(el);
}

/* ---------------------------------------------------------------- scroll */

function scrolling() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const panels = all('.panel');
  const loops = all('.loop__track').map((t) => t.getAnimations()[0]).filter(Boolean);
  let y = scrollY;
  let speed = 0;
  const frame = (dt: number) => {
    const now = scrollY;
    const v = Math.abs(now - y) / Math.max(dt, 0.008) / 1000;
    y = now;
    speed = mix(speed, clamp(v, 0, 4), 1 - Math.exp(-(v > speed ? 10 : 2.6) * dt));
    const h = document.documentElement.scrollHeight - innerHeight;
    bar!.style.transform = `scaleX(${h > 0 ? clamp(now / h) : 0})`;
    // Rows of names pick up speed with the page, then settle.
    loops.forEach((a) => (a.playbackRate = 1 + speed * 0.7));
    // A covered panel sinks back a little under the one sliding over it.
    if (panels.length) {
      const tops = panels.map((p) => p.getBoundingClientRect().top);
      panels.forEach((p, i) => {
        const cover = i < panels.length - 1 ? clamp(1 - (tops[i + 1] - tops[i]) / p.offsetHeight) : 0;
        const inn = p.firstElementChild as HTMLElement;
        inn.style.transform = cover > 0.05 ? `scale(${(1 - (cover - 0.05) * 0.1).toFixed(4)}) rotate(${(-cover * 1.6).toFixed(2)}deg)` : '';
      });
    }
    return speed > 0.01;
  };
  addEventListener('scroll', () => wake(frame), { passive: true });
  wake(frame);
}

/* ------------------------------------------------------------- page change */

/** The clicked project photograph becomes the next page's hero. */
function coverMorph() {
  const clear = () => all('[data-morphing]').forEach((el) => { el.style.viewTransitionName = ''; el.removeAttribute('data-morphing'); });
  all<HTMLAnchorElement>('.card__link, a.shot').forEach((a) => a.addEventListener('click', () => {
    clear();
    const img = a.querySelector<HTMLElement>('img');
    if (!img) return;
    img.style.viewTransitionName = 'cover';
    img.dataset.morphing = '';
  }));
  addEventListener('pageshow', clear);
  addEventListener('pagehide', clear);
}

/* ------------------------------------------------------------------ init */

function start() {
  // Pointer first, so everything else reads this frame's position.
  let t = 0;
  let rest = 0;
  const at = (e: { clientX: number; clientY: number }, finger: boolean) => {
    const now = performance.now();
    const dt = Math.max(8, now - t) / 1000;
    if (pointer.on) { pointer.vx = (e.clientX - pointer.x) / dt; pointer.vy = (e.clientY - pointer.y) / dt; }
    pointer.x = e.clientX; pointer.y = e.clientY; t = now;
    pointer.on = true; pointer.finger = finger;
    clearTimeout(rest);
    rest = window.setTimeout(() => { pointer.vx = pointer.vy = 0; }, 60);
  };
  const gone = () => { pointer.on = false; pointer.vx = pointer.vy = 0; };
  const first = { passive: true, capture: true };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') at(e, false); }, first);
  document.documentElement.addEventListener('mouseleave', gone);
  // Touch events keep coming while the page scrolls under the finger. Pointer
  // events stop there.
  (['touchstart', 'touchmove'] as const).forEach((n) => addEventListener(n, (e) => at(e.touches[0], true), first));
  (['touchend', 'touchcancel'] as const).forEach((n) => addEventListener(n, gone, first));

  intro();
  reveals();
  glide();
  pool();
  scrolling();
  coverMorph();
  // Letters are measured, so the typeface has to be in first.
  (document.fonts?.ready ?? Promise.resolve()).then(() => { headlines(); react(); });
}
start();
