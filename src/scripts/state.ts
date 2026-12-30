export const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** The cursor, or a finger while it is down. Off screen until it moves. */
export const pointer = { x: -999, y: -999, vx: 0, vy: 0, on: false, finger: false };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** One animation loop for the page. A job returns false once it has settled. */
type Job = (dt: number, now: number) => boolean | void;
const jobs = new Set<Job>();
let raf = 0;
let last = 0;
function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  for (const j of [...jobs]) if (j(dt, now) === false) jobs.delete(j);
  raf = jobs.size ? requestAnimationFrame(tick) : 0;
}
export function wake(j: Job) {
  jobs.add(j);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}
