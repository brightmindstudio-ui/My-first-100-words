// Headlines: one short line at a time above the browser, revealed word by word.
function makeCaptions(stage, L, E) {
  const c = CONFIG.copy, list = [
    [c.find, E.search + .05, E.click + .12], [c.setup, E.click + .42, E.select + .3], [c.drop, E.select + .52, E.drop + .62],
    [c.ai, E.scan + .02, E.publish - .1], [c.live, E.publish + .22, E.link], [c.link, E.link + .3, E.land - .42], [c.built, E.land - .26, E.logo - .06],
  ].map(([text, a, b]) => { const d = el(stage, 'cap', text.split(' ').map(w => `<span>${w} </span>`).join(''), `font-size:${L.caption.size}px`); return { d, a, b, w: [...d.children] }; });
  return t => list.forEach(({ d, a, b, w }) => {
    const out = seg(t, b - .02, b + .2, Ease.soft); put(d, { y: L.caption.y - L.caption.size / 2 - 22 * out, o: t < a || out >= 1 ? 0 : 1 - out });
    w.forEach((s, i) => { const p = seg(t, a + i * .055, a + i * .055 + .5, Ease.out); s.style.opacity = p; s.style.transform = `translateY(${(1 - p) * 30}px)`; });
  });
}
