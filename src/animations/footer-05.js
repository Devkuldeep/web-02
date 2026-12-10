import { gsap } from 'gsap';

/** Shapes and pill links drop into the band from above and settle with a bounce. */
export function initFooter05() {
  const band = document.querySelector('[data-footer="05"] [data-shapes]');
  if (!band) return;

  const pieces = gsap.utils.toArray('[data-drop]', band);

  gsap.from(gsap.utils.shuffle(pieces), {
    y: () => -band.offsetHeight * 1.3,
    rotation: () => gsap.utils.random(-50, 50),
    duration: 1.5,
    ease: 'bounce.out',
    stagger: 0.09,
    scrollTrigger: { trigger: band, start: 'top 75%', once: true },
  });
}
