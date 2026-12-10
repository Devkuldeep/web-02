import { gsap } from 'gsap';

/** Image band above the footer: slow parallax while it crosses the viewport. */
export function initMedia() {
  const section = document.querySelector('[data-media]');
  if (!section) return;
  const image = section.querySelector('[data-media-image]');

  gsap.fromTo(
    image,
    { yPercent: -8 },
    {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  );
}
