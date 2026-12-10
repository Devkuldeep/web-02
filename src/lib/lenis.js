import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Smooth scroll driven by GSAP's ticker so Lenis and ScrollTrigger
 * share one clock. Returns the instance and a destroy function.
 */
export function initLenis() {
  const lenis = new Lenis({
    autoRaf: false,
    anchors: true, // in-page links (#top) scroll smoothly and stay keyboard-usable
  });

  lenis.on('scroll', ScrollTrigger.update);

  const raf = (time) => lenis.raf(time * 1000); // ticker is in seconds, Lenis wants ms
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy() {
      gsap.ticker.remove(raf);
      lenis.destroy();
    },
  };
}
