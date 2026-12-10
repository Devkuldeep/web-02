import { gsap } from 'gsap';
import { maskLines } from './split.js';

/**
 * Motion kit: scroll reveals and parallax driven by data attributes, so a
 * section needs no JavaScript of its own for the common cases.
 *
 *   data-reveal            fade up (default preset "up")
 *   data-reveal="fade"     opacity only
 *   data-reveal="mask"     single line of text slides up out of a clipping mask
 *   data-reveal="rise"     slides up by its own height (art pinned to an edge;
 *                          the parent must clip)
 *   data-reveal="scale"    settles from a slightly larger scale (images)
 *   data-delay="0.2"       extra delay in seconds
 *
 *   data-reveal-group      on a parent: its [data-reveal] descendants play as
 *                          one staggered sequence when the group scrolls in
 *   data-stagger="0.07"    gap between items of a group, in seconds
 *   data-start="top 85%"   ScrollTrigger start, on a group or a lone item
 *
 *   data-parallax="8"      drifts by ±8% of its own height while its parent
 *                          crosses the viewport (the parent must clip)
 *
 * Do not nest groups. Elements that use the CSS `translate`/`rotate`/`scale`
 * properties must not be revealed directly (GSAP overrides them): put the
 * attribute on a child or a wrapper instead.
 */
const PRESETS = {
  up: { from: { y: 24, opacity: 0 }, duration: 1 },
  fade: { from: { opacity: 0 }, duration: 0.8, ease: 'power2.out' },
  mask: { from: { yPercent: 110 }, duration: 1.1, mask: true },
  rise: { from: { yPercent: 100 }, duration: 1.5 },
  scale: { from: { scale: 1.12, opacity: 0 }, duration: 1.4 },
};

function sequence(items, trigger, stagger) {
  const timeline = gsap.timeline({
    defaults: { ease: 'expo.out' },
    scrollTrigger: { trigger, start: trigger.dataset.start || 'top 85%', once: true },
  });

  items.forEach((item, index) => {
    const preset = PRESETS[item.dataset.reveal] ?? PRESETS.up;
    const target = preset.mask ? maskLines([item]).inners : item;
    const vars = { ...preset.from, duration: preset.duration };
    if (preset.ease) vars.ease = preset.ease;
    timeline.from(target, vars, index * stagger + Number(item.dataset.delay || 0));
  });
}

export function initMotion(root = document) {
  const grouped = new Set();

  root.querySelectorAll('[data-reveal-group]').forEach((group) => {
    const items = [...group.querySelectorAll('[data-reveal]')];
    items.forEach((item) => grouped.add(item));
    sequence(items, group, Number(group.dataset.stagger || 0.07));
  });

  root.querySelectorAll('[data-reveal]').forEach((item) => {
    if (!grouped.has(item)) sequence([item], item, 0);
  });

  root.querySelectorAll('[data-parallax]').forEach((item) => {
    const amount = Number(item.dataset.parallax) || 8;
    gsap.fromTo(
      item,
      { yPercent: -amount },
      {
        yPercent: amount,
        ease: 'none',
        scrollTrigger: { trigger: item.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}
