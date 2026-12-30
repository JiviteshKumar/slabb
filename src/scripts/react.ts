/**
 * Everything that answers the cursor, or a finger on a touch screen.
 *
 *  - Words. In headings each letter, in paragraphs each word, is pushed aside,
 *    lifts and warms to blue as the cursor comes close, and springs back. A
 *    quick sweep carries them further than a slow one.
 *  - Pictures tilt towards the cursor and their photograph slides behind the
 *    frame. Logos swell, links and buttons pull.
 *
 * Only `transform` and `color` are written, so nothing is laid out again, and
 * only blocks the cursor is near are measured.
 */
import { clamp, mix, pointer, wake } from './state';

const all = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q));

/* ----------------------------------------------------------------- words */

type Bit = { el: HTMLElement; turn: Element | null; x: number; y: number; r: number; s: number; vx: number; vy: number; heat: number; ink: number };
type Block = { el: HTMLElement; bits: Bit[]; size: number; title: boolean; seen: boolean; live: boolean };

const STIFF = 190, DAMP = 15; // a little overshoot on the way back

function words() {
  const blocks: Block[] = all('[data-touch]').map((el) => ({
    el,
    bits: Array.from(el.querySelectorAll<HTMLElement>(el.dataset.touch === 'c' ? '.c' : '.w'))
      .map((b) => ({ el: b, turn: b.closest('.word'), x: 0, y: 0, r: 0, s: 0, vx: 0, vy: 0, heat: 0, ink: 0 })),
    size: 16, title: el.dataset.touch === 'c', seen: false, live: false,
  }));
  const by = new Map(blocks.map((b) => [b.el as Element, b]));
  const io = new IntersectionObserver((es) => es.forEach((e) => { by.get(e.target)!.seen = e.isIntersecting; }), { rootMargin: '60px' });
  blocks.forEach((b) => io.observe(b.el));
  const measure = () => {
    const sizes = blocks.map((b) => parseFloat(getComputedStyle(b.bits[0]?.el ?? b.el).fontSize));
    blocks.forEach((b, i) => (b.size = sizes[i]));
  };
  measure();
  addEventListener('resize', measure, { passive: true });

  // The word on Home has just changed: stay awake while the new one rolls in.
  let until = 0;
  document.addEventListener('slabb:turn', () => { until = performance.now() + 1400; });

  return (dt: number, now: number) => {
    // Read first.
    const near = blocks.filter((b) => {
      if (!b.seen && !b.live) return false;
      if (b.live) return true;
      if (!pointer.on) return false;
      const r = b.el.getBoundingClientRect();
      const m = b.title ? clamp(b.size * 1.9, 90, 360) : 120;
      return pointer.x > r.left - m && pointer.x < r.right + m && pointer.y > r.top - m && pointer.y < r.bottom + m;
    });
    const at = near.map((b) => b.bits.map((t) => {
      const r = t.el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - t.x, y: r.top + r.height / 2 - t.y };
    }));
    // Then write.
    const h = dt / 2;
    const sweep = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 1600);
    let busy = false;
    near.forEach((b, n) => {
      const reach = b.title ? clamp(b.size * 1.75, 80, 340) : 105;
      const push = b.title ? clamp(b.size * 0.215, 7, 38) : 6;
      const lift = b.title ? clamp(b.size * 0.06, 2, 12) : 2.5;
      const turn = b.title ? 9 : 0;
      const grow = b.title ? 0.1 : 0.07;
      b.live = false;
      b.bits.forEach((t, i) => {
        const dx = at[n][i].x - pointer.x, dy = at[n][i].y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        // Words waiting for their turn feel nothing.
        const off = !pointer.on || (t.turn && !t.turn.classList.contains('is-on'));
        let f = off ? 0 : clamp(1 - d / reach);
        f = f * f * (3 - 2 * f);
        // Right under the cursor there is no side to be pushed to, so it only lifts.
        const side = f * Math.min(1, d / (b.size * 0.45));
        const gx = (dx / d) * side * push;
        const gy = (dy / d) * side * push * 0.8 - f * lift;
        if (f > 0.02 && sweep > 0.05) {
          const kick = f * push * 22 * dt * sweep;
          t.vx += clamp(pointer.vx / 1600, -1, 1) * kick * 4;
          t.vy += clamp(pointer.vy / 1600, -1, 1) * kick * 3;
        }
        for (let k = 0; k < 2; k++) {
          t.vx += ((gx - t.x) * STIFF - t.vx * DAMP) * h; t.x += t.vx * h;
          t.vy += ((gy - t.y) * STIFF - t.vy * DAMP) * h; t.y += t.vy * h;
        }
        t.r = mix(t.r, (dx / reach) * side * turn, 1 - Math.exp(-11 * dt));
        t.s = mix(t.s, f * grow, 1 - Math.exp(-11 * dt));
        t.heat = mix(t.heat, f, 1 - Math.exp(-(f > t.heat ? 16 : 4.5) * dt));

        const st = t.el.style;
        const move = Math.abs(t.x) + Math.abs(t.y) + Math.abs(t.r) + t.s * 40 + (Math.abs(t.vx) + Math.abs(t.vy)) * 0.03;
        if (move < 0.05 && f === 0 && t.heat < 0.01) {
          if (st.transform) { st.transform = ''; st.color = ''; }
          Object.assign(t, { x: 0, y: 0, r: 0, s: 0, vx: 0, vy: 0, heat: 0, ink: 0 });
          return;
        }
        b.live = true;
        if (f === 0 || Math.abs(gx - t.x) + Math.abs(gy - t.y) > 0.04 || Math.abs(t.vx) + Math.abs(t.vy) > 0.5 || Math.abs(t.heat - f) > 0.01) busy = true;
        st.transform = `translate(${t.x.toFixed(2)}px, ${t.y.toFixed(2)}px) rotate(${t.r.toFixed(2)}deg) scale(${(1 + t.s).toFixed(3)})`;
        const ink = Math.round(Math.min(1, t.heat * 1.35) * 25) * 4;
        if (ink !== t.ink) { t.ink = ink; st.color = ink ? `color-mix(in srgb, var(--near) ${ink}%, currentColor)` : ''; }
      });
    });
    return busy || now < until;
  };
}

/* ---------------------------------------------- pictures, logos, buttons */

type Kind = 'drift' | 'slide' | 'tilt' | 'logo' | 'pull' | 'link';
type Thing = { el: HTMLElement; box: HTMLElement; kind: Kind; x: number; y: number; z: number; seen: boolean };

function things() {
  const kinds: [string, Kind][] = [
    ['.face > img', 'drift'],
    ['[data-lean] > img, .pane > img', 'slide'],
    ['.shot[data-lean], .card__plate, .s[data-lean], .reel', 'tilt'],
    ['.clients li img', 'logo'],
    ['.btn--big, .nav__cta, .nav__logo, .wa, .reel button', 'pull'],
    ['.nav__links a, .foot li a', 'link'],
  ];
  const list: Thing[] = kinds.flatMap(([q, kind]) => all(q).map((el) => ({ el, box: kind === 'slide' ? el.parentElement! : el, kind, x: 0, y: 0, z: 0, seen: false })));
  const by = new Map(list.map((t) => [t.el as Element, t]));
  const io = new IntersectionObserver((es) => es.forEach((e) => { by.get(e.target)!.seen = e.isIntersecting; }), { rootMargin: '80px' });
  list.forEach((t) => io.observe(t.el));

  let moved = false;
  return (dt: number) => {
    // Scrolling with nothing on the page costs nothing.
    if (!pointer.on && !moved) return false;
    const live = list.filter((t) => t.seen);
    const at = live.map((t) => {
      const b = t.box.getBoundingClientRect();
      const own = t.kind === 'pull' || t.kind === 'link';
      return { x: b.left + b.width / 2 - (own ? t.x : 0), y: b.top + b.height / 2 - (own ? t.y : 0), w: b.width, h: b.height };
    });
    let busy = false;
    moved = false;
    live.forEach((t, i) => {
      const b = at[i];
      const dx = pointer.x - b.x, dy = pointer.y - b.y;
      const inside = pointer.on && Math.abs(dx) < b.w / 2 && Math.abs(dy) < b.h / 2;
      let gx = 0, gy = 0, gz = 0, speed = 8;
      if (t.kind === 'drift' && pointer.on) {
        gx = (pointer.x / innerWidth - 0.5) * -20; gy = (pointer.y / innerHeight - 0.5) * -20; gz = 1; speed = 5;
      } else if (t.kind === 'slide' && inside) {
        gx = (-dx / b.w) * 13; gy = (-dy / b.h) * 13; gz = 1; speed = 6;
      } else if (t.kind === 'tilt' && inside) {
        // Bigger pictures turn less, so the edges travel about the same.
        const most = clamp(3600 / b.w, 3.5, 11);
        gx = (dx / b.w) * 2 * most; gy = (-dy / b.h) * 2 * most; gz = 1; speed = 7;
      } else if (t.kind === 'logo' && pointer.on) {
        const f = clamp(1 - Math.hypot(dx, dy) / 170);
        gz = f * f * (3 - 2 * f); gy = -7 * gz; speed = 10;
      } else if ((t.kind === 'pull' || t.kind === 'link') && pointer.on && !pointer.finger) {
        // Only the one under the cursor, and by a few pixels, so neighbours never meet.
        if (Math.abs(dx) < b.w / 2 && Math.abs(dy) < b.h / 2) {
          const most = t.kind === 'pull' ? 4 : 2;
          gx = (dx / b.w) * 2 * most; gy = (dy / b.h) * 2 * most; gz = 1;
        }
        speed = 10;
      }
      const k = 1 - Math.exp(-speed * dt);
      t.x = mix(t.x, gx, k); t.y = mix(t.y, gy, k); t.z = mix(t.z, gz, k);
      if (Math.abs(t.x - gx) + Math.abs(t.y - gy) + Math.abs(t.z - gz) > 0.02) busy = true;
      const s = t.el.style;
      if (Math.abs(t.x) + Math.abs(t.y) + t.z < 0.02) { if (s.transform) s.transform = ''; return; }
      moved = true;
      const X = t.x.toFixed(2), Y = t.y.toFixed(2);
      s.transform =
        t.kind === 'slide' ? `translate(${X}%, ${Y}%) scale(${(1 + t.z * 0.14).toFixed(3)})`
        : t.kind === 'drift' ? `translate(${X}%, ${Y}%) scale(${(1 + t.z * 0.22).toFixed(3)})`
        : t.kind === 'tilt' ? `perspective(1000px) rotateX(${Y}deg) rotateY(${X}deg) scale(${(1 + t.z * 0.015).toFixed(4)})`
        : t.kind === 'logo' ? `translateY(${Y}px) scale(${(1 + t.z * 0.24).toFixed(3)})`
        : `translate(${X}px, ${Y}px)`;
    });
    return busy;
  };
}

export function react() {
  const jobs = [words(), things()];
  const go = () => jobs.forEach(wake);
  addEventListener('pointermove', go, { passive: true });
  (['touchstart', 'touchmove', 'touchend', 'touchcancel', 'scroll'] as const).forEach((n) => addEventListener(n, go, { passive: true }));
  document.addEventListener('slabb:turn', go);
  document.documentElement.addEventListener('mouseleave', go);
  // Loops carry logos under a cursor that is standing still.
  go();
}
