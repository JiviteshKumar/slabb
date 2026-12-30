/**
 * Turns the steps of a mouse wheel into one continuous glide. A notch normally
 * jumps the page about 100px in a single frame, and on computers with system
 * animations off the browser never softens it, so everything tied to the
 * scroll moves in jerks.
 *
 * Only a real mouse wheel is touched. Trackpads, touch, keys, the scrollbar
 * and zooming keep the browser's own behaviour, and take over at once.
 */
import { clamp, mouse, wake } from './state';

export function glide() {
  if (!mouse) return;
  const root = document.documentElement;
  let on = false;
  let pos = 0;
  let to = 0;

  const frame = (dt: number) => {
    if (!on) return false;
    pos += (to - pos) * (1 - Math.exp(-8.5 * dt));
    if (Math.abs(to - pos) < 0.5) { pos = to; on = false; }
    window.scrollTo({ top: pos, behavior: 'instant' });
    return on;
  };

  /** Something under the cursor that still has room to scroll by itself. */
  const inner = (el: Element | null, dy: number) => {
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  };

  addEventListener('wheel', (e) => {
    // A mouse wheel reports whole notches of 120. A trackpad does not.
    const notch = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
    const wheel = !!notch && notch % 120 === 0;
    if (!wheel || e.ctrlKey || e.shiftKey || e.defaultPrevented || root.classList.contains('intro-on') || inner(e.target as Element, e.deltaY)) { on = false; return; }
    e.preventDefault();
    if (!on) { on = true; pos = to = scrollY; }
    const page = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1;
    to = clamp(to + e.deltaY * page, 0, root.scrollHeight - innerHeight);
    wake(frame);
  }, { passive: false });

  // Anything else that moves the page wins.
  const stop = () => { on = false; };
  addEventListener('pointerdown', stop, { passive: true });
  addEventListener('keydown', stop);
  addEventListener('scroll', () => { if (on && Math.abs(scrollY - pos) > 4) stop(); }, { passive: true });
}
