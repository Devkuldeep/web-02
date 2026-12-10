import { gsap } from 'gsap';
import { maskLines } from '../lib/split.js';

/** Footer reveal: wordmark letters rise in, then columns and legal line. */
export function initFooter() {
  const footer = document.querySelector('[data-footer]');
  if (!footer) return;

  const letters = footer.querySelectorAll('[data-letter]');
  const badge = footer.querySelector('[data-badge]');
  const columns = footer.querySelectorAll('[data-column]');
  const legal = footer.querySelectorAll('[data-legal]');

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    scrollTrigger: {
      trigger: footer,
      start: 'top 75%',
      once: true,
    },
  });

  tl.from(letters, {
    yPercent: 60,
    opacity: 0,
    duration: 1.2,
    stagger: 0.05,
  }).from(
    badge,
    { scale: 0, rotate: -90, duration: 0.9 },
    0.3,
  );

  columns.forEach((column, i) => {
    const { inners } = maskLines(column.querySelectorAll('[data-line]'));
    tl.from(
      inners,
      { yPercent: 110, duration: 0.9, stagger: 0.05 },
      0.35 + i * 0.08,
    );
  });

  tl.from(legal, { opacity: 0, duration: 0.8, ease: 'power2.out' }, 0.9);
}
