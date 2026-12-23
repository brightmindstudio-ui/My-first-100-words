// The browser window: the one object that never leaves the film.
const ICON = (p, s = 26, w = 2, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  plate: '<path d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 12.500V21M20 21V3c-3 1-4.500 4-4.500 8v3H20"/>', bed: '<path d="M3 19v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 16h18M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"/>',
  up: '<path d="M12 16V5M7 9.500 12 4.500l5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', bell: '<path d="M18 9a6 6 0 0 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M10 20a2.200 2.200 0 0 0 4 0"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h3v3M20 14v6h-6"/>',
  photo: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m4 16 4.500-4.500L13 16l2-2 5 5"/><path d="M15 8h.01"/>', chat: '<path d="M20 5H4v11h5l3 4 3-4h5zM8 9h8M8 12h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>', phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
};
function makeBrowser(stage, L, E) {
  const CH = CONFIG.chromeHeight, sh = el(stage, ''), win = el(stage, 'win'), view = el(win, '', '', 'overflow:hidden'), chrome = el(win, 'chrome');
  const dots = [0, 1, 2].map(i => el(chrome, 'dot', '', '')), url = el(chrome, 'url c'), lock = ICON(I.lock, 18, 2.2, '#80858f');
  const flood = el(win, '', '', `background:${CONFIG.colors.logoBlue}`);
  const icon = L.logo.size, logoR = { x: 540 - icon / 2, y: L.logo.cy - icon / 2, w: icon, h: icon, r: icon * .235 };
  const base = { ...L.browser, r: 26 }, phone = { ...L.phone, r: 48 };
  let lastUrl;
  const rect = t => {
    let R = mix(base, phone, seg(t, E.link + .02, E.link + .52, Ease.page)); R = mix(R, base, seg(t, E.land - .42, E.land + .02, Ease.page));
    R = mix(R, logoR, seg(t, E.logo - .2, E.logo + .26, Ease.page));
    const i = seg(t, -.25, .5, Ease.out); R.y += (1 - i) * 90; return R;
  };
  function update(t) {
    const R = rect(t), g = seg(t, E.logo - .2, E.logo + .1, Ease.soft), inn = seg(t, -.12, .25), gone = t > E.logo + .3 ? 0 : 1;
    put(win, { ...R, o: inn * gone * .9995 }); win.style.background = t > E.click + .3 ? CONFIG.colors.page : '#fff';
    put(sh, { ...R, o: inn }); sh.style.boxShadow = `0 ${lerp(44, 30, g)}px 90px rgba(27,40,66,${lerp(.17, .22, g)}),0 10px 26px rgba(27,40,66,.07),0 0 0 1px rgba(27,29,33,${.07 * (1 - g)})`;
    put(chrome, { w: R.w, h: CH }); put(view, { y: CH, w: R.w, h: R.h - CH });
    const ph = seg(t, E.link + .1, E.link + .45) * (1 - seg(t, E.land - .4, E.land - .05));
    dots.forEach((d, i) => put(d, { x: 26 + i * 24, y: 25, o: 1 - ph }));
    const uw = lerp(500, 440, ph); put(url, { x: (R.w - uw) / 2, y: 12, w: uw });
    const u = t < E.click + .2 ? 'Search' : t < E.publish + .15 ? 'resrvus.com' : t < E.land - .2 ? CONFIG.business.url : 'resrvus.com';
    if (u !== lastUrl) { url.innerHTML = (u === 'Search' ? ICON(I.search, 18, 2.4, '#80858f') : lock) + `<span>${u}</span>`; lastUrl = u; }
    put(flood, { w: 1200, h: 1500, o: g });
  }
  return { view, win, rect, update, CH };
}
