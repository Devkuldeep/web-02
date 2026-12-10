import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initLenis } from './lib/lenis.js';
import { initMotion } from './lib/motion.js';

gsap.registerPlugin(ScrollTrigger);

// Optional per-section modules: every file in src/animations/ is picked up
// automatically (most sections only need the data attributes of lib/motion.js). Each exports
// one or more init* functions that return early when their section is absent.
const modules = import.meta.glob('./animations/*.js', { eager: true });
const inits = Object.values(modules).flatMap((module) =>
  Object.entries(module)
    .filter(([name, value]) => name.startsWith('init') && typeof value === 'function')
    .map(([, value]) => value),
);

const mm = gsap.matchMedia();

// Motion only when the user hasn't asked for less of it. With reduced
// motion nothing runs, so the markup stays fully visible and native scroll applies.
mm.add('(prefers-reduced-motion: no-preference)', () => {
  const { destroy } = initLenis();
  initMotion();
  inits.forEach((init) => init());
  return destroy; // gsap.matchMedia reverts the tweens/ScrollTriggers itself
});

// Layout shifts once the webfont and images land; re-measure trigger positions.
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
  // Hover transitions switch on two frames after load (see styles.css).
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.add('is-ready')),
  );
});
