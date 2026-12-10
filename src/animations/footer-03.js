import { gsap } from 'gsap';
import { maskLines } from '../lib/split.js';

/** Office section: title lines rise from masks, prints slide up from the edge. */
export function initOffice03() {
  const section = document.querySelector('[data-office="03"]');
  if (!section) return;

  const { inners } = maskLines(section.querySelectorAll('[data-line]'));
  const prints = section.querySelectorAll('[data-print]');

  gsap
    .timeline({
      defaults: { ease: 'expo.out' },
      scrollTrigger: { trigger: section, start: 'top 70%', once: true },
    })
    .from(inners, { yPercent: 110, duration: 1.1, stagger: 0.08 })
    .from(section.querySelector('[data-lede]'), { opacity: 0, y: 16, duration: 1 }, 0.15)
    // Only the inner frame is animated; the figure keeps its CSS tuck and hover.
    .from(prints, { yPercent: 70, duration: 1.3, stagger: 0.07 }, 0.2);
}

/** Footer navigation: columns fade up in order. */
export function initFooter03() {
  const footer = document.querySelector('[data-footer="03"]');
  if (!footer) return;

  gsap.from(footer.querySelectorAll('[data-reveal]'), {
    opacity: 0,
    y: 20,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.07,
    scrollTrigger: { trigger: footer, start: 'top 90%', once: true },
  });
}
