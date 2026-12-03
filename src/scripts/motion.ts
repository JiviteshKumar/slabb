/**
 * Slabb motion.
 *
 * Three rules this file keeps to:
 *  1. Nothing is hidden unless JavaScript is running. The `js` class is set by an
 *     inline script in <head>, so a failed script leaves a complete page.
 *  2. Anything already on screen at load appears immediately, without a transition.
 *     The first frame is never blank.
 *  3. prefers-reduced-motion turns all of it off, including the marquee.
 */

const reduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------- reveals */

function reveals() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!items.length) return;

  if (reduced() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  // Anything in the first viewport lands instantly — no fade on the first frame.
  const fold = window.innerHeight * 1.05;
  const deferred: HTMLElement[] = [];
  items.forEach((el) => {
    if (el.getBoundingClientRect().top < fold) {
      el.classList.add('is-instant', 'is-in');
    } else {
      deferred.push(el);
    }
  });
  if (!deferred.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const group = el.closest<HTMLElement>('[data-reveal-group]');
        if (group) {
          const sibs = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
          el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 7) * 70}ms`);
        }
        el.classList.add('is-in');
        io.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  deferred.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------- filter reordering */

/**
 * FLIP: measure where the cards are, let the filter change the DOM, then play
 * each card from where it was to where it landed.
 */
export function animateGrid(grid: HTMLElement, mutate: () => void) {
  const cells = Array.from(grid.children) as HTMLElement[];

  if (reduced()) {
    mutate();
    return;
  }

  const first = new Map<HTMLElement, DOMRect>();
  cells.forEach((c) => {
    if (!c.hidden) first.set(c, c.getBoundingClientRect());
  });

  mutate();

  cells.forEach((c) => {
    if (c.hidden) return;
    const last = c.getBoundingClientRect();
    const prev = first.get(c);

    if (!prev) {
      // entering
      c.animate(
        [
          { opacity: 0, transform: 'translateY(12px) scale(.985)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 320, easing: 'cubic-bezier(.2,0,.2,1)', fill: 'both' },
      );
      return;
    }

    const dx = prev.left - last.left;
    const dy = prev.top - last.top;
    if (!dx && !dy) return;
    c.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2,0,.2,1)' },
    );
  });
}

/* --------------------------------------------------------- scroll progress */

function progress() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  if (!bar) return;
  if (reduced()) {
    bar.remove();
    return;
  }
  let ticking = false;
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    bar.style.transform = `scaleX(${p})`;
    ticking = false;
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

/* ------------------------------------------------------------------ marquee */

function marquee() {
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((m) => {
    if (m.dataset.cloned) return;
    const track = m.firstElementChild as HTMLElement | null;
    if (!track) return;
    // One clone so the loop has something to run into.
    const copy = track.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-hidden', 'true');
    m.appendChild(copy);
    m.dataset.cloned = 'true';
  });
}

/* --------------------------------------------------------- cover morph ---- */

/**
 * Native cross-document view transitions need the shared element to carry the
 * same name on both pages, and a name may appear only once per document. So the
 * name is applied to the card the visitor actually clicked, a moment before the
 * browser leaves, and cleared on the way back.
 */
function coverMorph() {
  const clear = () =>
    document
      .querySelectorAll<HTMLElement>('[data-morphing]')
      .forEach((el) => {
        el.style.viewTransitionName = '';
        el.removeAttribute('data-morphing');
      });

  document.querySelectorAll<HTMLAnchorElement>('.card__link').forEach((a) => {
    a.addEventListener('click', () => {
      if (reduced()) return;
      clear();
      const img = a.querySelector<HTMLElement>('.card__plate img');
      if (!img) return;
      img.style.viewTransitionName = 'cover';
      img.setAttribute('data-morphing', '');
    });
  });

  // Coming back via the bfcache must not leave a stale name behind.
  window.addEventListener('pageshow', clear);
  window.addEventListener('pagehide', clear);
}

/* --------------------------------------------------------------------- init */

export function initMotion() {
  reveals();
  progress();
  marquee();
  coverMorph();
}

document.addEventListener('astro:page-load', initMotion);
if (document.readyState !== 'loading') initMotion();
else document.addEventListener('DOMContentLoaded', initMotion);
