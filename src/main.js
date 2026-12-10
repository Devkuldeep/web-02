import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initLenis } from './lib/lenis.js';
import { initMedia } from './animations/media.js';
import { initFooter } from './animations/footer.js';

gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

// Motion only when the user hasn't asked for less of it. With reduced
// motion nothing runs, so the markup stays fully visible and native scroll applies.
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const { destroy } = initLenis();
  initMedia();
  initFooter();
  return destroy; // gsap.matchMedia reverts the tweens/ScrollTriggers itself
});

// Layout shifts once the webfont and images land; re-measure trigger positions.
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
