import { gsap } from 'gsap';

/** Footer reveal: content blocks fade up in order, then the skyline rises. */
export function initFooter02() {
  const footer = document.querySelector('[data-footer="02"]');
  if (!footer) return;

  const blocks = footer.querySelectorAll('[data-reveal]');
  const skyline = footer.querySelector('[data-skyline]');

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    scrollTrigger: { trigger: footer, start: 'top 85%', once: true },
  });

  tl.from(blocks, { y: 24, opacity: 0, duration: 1, stagger: 0.07 }).from(
    skyline,
    { yPercent: 100, duration: 1.6 },
    0.2,
  );
}
