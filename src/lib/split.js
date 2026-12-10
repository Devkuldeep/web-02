/**
 * Wraps the content of each single-line element in a clipping mask so it
 * can slide in from below: <a>TEXT</a> -> <a><span.mask><span>TEXT</span></span></a>
 * Returns the inner spans (the things to animate) and a revert function.
 */
export function maskLines(targets) {
  const elements = [...targets];
  const inners = elements.map((el) => {
    const mask = document.createElement('span');
    const inner = document.createElement('span');
    mask.className = 'mask';
    inner.append(...el.childNodes);
    mask.append(inner);
    el.append(mask);
    return inner;
  });

  return {
    inners,
    revert() {
      elements.forEach((el, i) => {
        el.replaceChildren(...inners[i].childNodes);
      });
    },
  };
}
