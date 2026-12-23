// Puts the pieces together and exposes window.renderFrame(t).
window.init = async (format, E) => {
  const L = CONFIG.formats[format], C = CONFIG.colors, stage = document.getElementById('stage');
  stage.style.width = L.width + 'px'; stage.style.height = L.height + 'px';
  const g1 = el(stage, 'glow', '', `width:760px;height:620px;background:${C.electric}`), g2 = el(stage, 'glow', '', `width:620px;height:520px;background:${C.coral}`);
  const caps = makeCaptions(stage, L, E), br = makeBrowser(stage, L, E), ui = makeUI(stage, br, L, E);
  const logo = el(stage, '', `<img src="../${CONFIG.logo}" style="width:100%;height:100%;display:block">`), word = el(stage, 'cap', CONFIG.copy.wordmark, 'font-size:118px;letter-spacing:-.045em');
  const ls = L.logo.size / CONFIG.logoIconFraction;
  window.renderFrame = t => {
    const pr = Math.sin(t * .42), fin = seg(t, E.logo - .1, E.logo + .5), H = L.height;
    put(g1, { x: 430 + 70 * pr, y: H * .52 - 60 * pr + fin * -120, o: .2 + .06 * pulse(t, E.scan, E.scan + .4, E.rows, E.rows + .5) });
    put(g2, { x: -230 - 50 * pr + fin * 120, y: H * .22 + 70 * pr, o: .15 });
    caps(t); br.update(t); ui(t);
    const li = seg(t, E.logo + .1, E.logo + .24), pop = 1 + .05 * pulse(t, E.logo + .05, E.logo + .2, E.logo + .2, E.logo + .7), s = ls * pop;
    put(logo, { x: 540 - s / 2, y: L.logo.cy - s / 2, w: s, h: s, o: li });
    const wp = seg(t, E.logo + .16, E.logo + .62, Ease.out); put(word, { y: L.logo.cy + L.logo.size / 2 + 62 + (1 - wp) * 46, o: wp });
  };
  await document.fonts.ready; await Promise.all(CONFIG.font.weights.map(w => document.fonts.load(`${w} 20px Lexend`)));
  await Promise.all([...document.images].map(i => i.decode())); renderFrame(0);
};
