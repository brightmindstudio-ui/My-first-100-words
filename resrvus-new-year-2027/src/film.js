// The heroes are 46 tiles in the shape language of the logo. They write 2026, rebuild the 6 into a 7,
// become the 31 days of January, fill with bookings, and finally close into the logo.
window.init = async format => {
  const L = CONFIG.formats[format], E = CONFIG.events, C = CONFIG.colors, T = CONFIG.copy, stage = document.getElementById('stage'), W = L.width, H = L.height;
  stage.style.width = W + 'px'; stage.style.height = H + 'px';
  let sd = 11; const rnd = () => { let z = sd = sd + 0x6D2B79F5 | 0; z = Math.imul(z ^ z >>> 15, z | 1); z ^= z + Math.imul(z ^ z >>> 7, z | 61); return ((z ^ z >>> 14) >>> 0) / 4294967296; }; // fixed seed
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), WHITE = [255, 255, 255], GREEN = rgb(C.green), mixc = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));

  // ---- backdrop: light page, night, blue plate ----
  const g1 = el(stage, 'glow', '', 'width:760px;height:640px;background:#2f8dff'), g2 = el(stage, 'glow', '', `width:640px;height:560px;background:${C.green}`);
  const night = el(stage, '', '', `width:${W}px;height:${H}px;background:radial-gradient(circle at 50% 52%,#173059,${C.night} 62%)`);
  const stars = Array.from({ length: 46 }, () => { const s = 4 + rnd() * 9; return { d: el(night, '', '', `width:${s}px;height:${s}px;border-radius:${s * .28}px;background:#9fc4f5`), x: rnd() * W, y: rnd() * H, p: rnd() * 6, v: 1.5 + rnd() * 2 }; });
  const plate = el(stage, '', '', `background:${C.blue}`), K = L.card;

  // ---- tile layouts ----
  const G = { 2: ['111', '001', '111', '100', '111'], 0: ['111', '101', '101', '101', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '001', '001'] };
  const R = { 2: { '02': 1, '20': 0, '22': 2 }, 0: { '00': 0, '02': 1, '40': 3, '42': 2 }, 6: { '00': 0, '22': 1, '40': 3, '42': 2 }, 7: { '02': 1 } }; // tile -> corner drawn as a quarter circle
  const S = L.tile, st = S + L.gap, dw = 3 * st - L.gap, dh = 5 * st - L.gap, per = 4 / L.rows, tw = per * dw + (per - 1) * L.dgap, thh = L.rows * dh + (L.rows - 1) * L.dgap;
  const digit = (n, i) => { const ox = W / 2 - tw / 2 + (i % per) * (dw + L.dgap), oy = L.cy - thh / 2 + Math.floor(i / per) * (dh + L.dgap), out = [];
    G[n].forEach((row, r) => [...row].forEach((v, c) => { if (v === '1') { const k = R[n]['' + r + c], rad = [0, 0, 0, 0].map(() => S * .2); if (k !== undefined) rad[k] = S * .92; out.push({ x: ox + c * st, y: oy + r * st, w: S, h: S, rad, r, c, g: (n === 6 && r === 2 && c === 2) || (n === 7 && r === 0 && c === 2) }); } })); return out; };
  const six = digit(6, 3), seven = digit(7, 3), sc = { x: six[0].x + dw / 2, y: six[0].y + dh / 2 };
  const tiles = [...digit(2, 0), ...digit(0, 1), ...digit(2, 2)].map(a => ({ a, b: a })), used = new Set();
  const sixT = six.map(a => ({ a, b: null, six: true }));
  const link = (t, s) => { t.b = s; used.add(s); }; link(sixT.find(t => t.a.g), seven.find(s => s.g));
  seven.filter(s => !used.has(s)).forEach(s => { const free = sixT.filter(t => !t.b).sort((p, q) => Math.hypot(p.a.x - s.x, p.a.y - s.y) - Math.hypot(q.a.x - s.x, q.a.y - s.y)); link(free[0], s); });
  tiles.push(...sixT);
  // month: 1 January 2027 is a Friday, weeks start on Monday
  const pad = 34, cg = 11, cw = (K.w - 2 * pad - 6 * cg) / 7, ctop = K.y + K.head + K.week, ch = (K.y + K.h - pad - ctop - 4 * cg) / 5;
  const days = Array.from({ length: 31 }, (_, i) => { const k = i + 4; return { i, x: K.x + pad + (k % 7) * (cw + cg), y: ctop + Math.floor(k / 7) * (ch + cg), w: cw, h: ch }; });
  const live = tiles.filter(t => t.b), greenT = live.find(t => t.b.g); greenT.day = days[0];
  const pool = live.filter(t => t !== greenT); days.slice(1).forEach(d => { pool.sort((p, q) => Math.hypot(p.b.x - d.x, (p.b.y - d.y) * .7) - Math.hypot(q.b.x - d.x, (q.b.y - d.y) * .7)); pool.shift().day = d; });
  // logo pieces, measured on the supplied PNG
  const LS = L.logo.size / .804, lx = W / 2 - LS / 2, ly = L.logo.cy - LS / 2, pc = .2035 * LS, P = [[.2855, .2855], [.512, .2855], [.2855, .512], [.512, .512]].map(([x, y], i) => ({ x: lx + x * LS, y: ly + y * LS, w: pc, h: pc, rad: i === 1 ? [.19, .5, .5, .19].map(v => v * pc) : i === 3 ? [.19, .95, .19, .19].map(v => v * pc) : [.19, .19, .19, .19].map(v => v * pc) }));
  const plateL = { x: W / 2 - L.logo.size / 2, y: L.logo.cy - L.logo.size / 2, w: L.logo.size, h: L.logo.size, r: L.logo.size * .235 };

  const conf = (n, cx, cy, at, cols, pow) => Array.from({ length: n }, () => { const s = 10 + rnd() * 20, a = -Math.PI / 2 + (rnd() - .5) * 5.4, v = pow * (.35 + rnd() * .75), q = Math.floor(rnd() * 4), d = el(stage, 't', '', `width:${s}px;height:${s}px;background:${cols[Math.floor(rnd() * cols.length)]};border-radius:${[0, 1, 2, 3].map(k => (k === q ? .95 : .22) * s + 'px').join(' ')}`); return { d, cx, cy, at, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .2, sp: (rnd() - .5) * 700, life: 1.7 + rnd() * .8 }; });
  const logoConf = conf(70, W / 2, L.logo.cy, E.logo - .05, [C.blue, C.green, '#8cc0f7', '#2f8dff'], 1150);
  const s7 = { x: seven[0].x + dw / 2, y: seven[0].y + dh / 2 };

  const spark = conf(90, s7.x, s7.y, E.seven - .03, [C.green, '#5aa6f2', '#8cc0f7', C.green], 1350);

  // month header sits on the plate
  const head = el(stage, '', `<div style="font-size:50px;font-weight:600;letter-spacing:-.03em;color:#fff;line-height:1.1">${T.month}</div><div style="font-size:27px;color:#bcd9f7;font-weight:500;margin-top:4px"></div>`), total = head.children[1];
  const wk = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((n, i) => el(stage, '', n, `width:${cw}px;text-align:center;font-size:23px;font-weight:500;color:#a9cdf3`));
  tiles.forEach((t, i) => { t.i = i; t.d = el(stage, 't'); t.ang = Math.atan2(t.a.y + S / 2 - sc.y, t.a.x + S / 2 - sc.x) + (rnd() - .5) * .5; t.dist = S * (2.6 + rnd() * 2.3); t.spin = (rnd() - .5) * 420; t.dl = rnd();
    if (t.day) { t.n = el(t.d, '', `<div style="font-size:38px;font-weight:700;line-height:1">${t.day.i + 1}</div><div style="font-size:20px;font-weight:500;margin-top:7px">${CONFIG.counts[t.day.i]} appt</div>`, `width:${cw}px;text-align:center;top:${ch / 2 - 33}px`); } });
  const toast = el(stage, '', `<div style="display:flex;align-items:center;gap:16px;height:100%;padding:0 20px"><span style="width:56px;height:56px;border-radius:18px;background:#2f8dff;display:flex;align-items:center;justify-content:center"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M10 20a2.200 2.200 0 0 0 4 0"/></svg></span><div><div style="font-size:27px;font-weight:600;line-height:1.25">${T.toast[0]}</div><div style="font-size:22px;color:#b9bec8">${T.toast[1]}</div></div></div>`, `background:${C.graphite};color:#fff;border-radius:26px;width:370px;height:96px;box-shadow:0 18px 44px rgba(0,20,50,.35)`);
  const logo = el(stage, '', `<img src="../assets/resrvus-logo.png" style="width:100%;height:100%;display:block">`);

  const caps = [[T.last, .45, E.midnight - .1, L.cap1, '#fff'], [T.hello, E.seven + .02, E.month - .12, L.cap1, '#fff'], [T.full, E.month + .5, E.merge - .1, L.cap2, C.graphite], [T.happy, E.logo + .12, 99, { y: L.logo.cy + L.logo.size / 2 + 122, size: L.happy }, C.graphite], [T.brand, E.logo + .5, 99, { y: L.logo.cy + L.logo.size / 2 + 236, size: 54 }, C.blue]]
    .map(([s, a, b, p, c]) => { const d = el(stage, 'cap', s.split(' ').map(w => `<span>${w} </span>`).join(''), `font-size:${p.size}px;color:${c}`); d.lastChild.textContent = d.lastChild.textContent.trim(); return { d, a, b, p, w: [...d.children] }; });
  // clock: 23:59 rolls to 00:00
  const ck = el(stage, '', '', `width:${W}px;height:${L.clock.size * 1.2}px`), cs = L.clock.size, cell = cs * .68, dig = ['2', '3', ':', '5', '9'].map((n, i) => { const x = W / 2 + (i - 2.5) * cell + (i < 2 ? cell * .18 : i > 2 ? -cell * .18 : 0), box = el(ck, '', '', `left:${x}px;width:${cell}px;height:${cs * 1.2}px;overflow:hidden;text-align:center;font-size:${cs}px;font-weight:600;line-height:${cs * 1.2}px;color:#fff`); return { box, o: el(box, '', n, `width:${cell}px`), n: el(box, '', n === ':' ? ':' : '0', `width:${cell}px`), colon: n === ':' }; });

  window.renderFrame = t => {
    const M = E.midnight, toCard = seg(t, E.month, E.month + .75, Ease.page), toLogo = seg(t, E.merge, E.logo + .05, Ease.page);
    put(g1, { x: W * .45 + 40 * Math.sin(t), y: H * .5, o: .2 }); put(g2, { x: -240, y: H * .12 + 40 * Math.cos(t), o: .17 });
    put(night, { o: t < M + .62 ? 1 : 0 }); stars.forEach(s => put(s.d, { x: s.x, y: s.y - t * 9, o: .12 + .3 * (.5 + .5 * Math.sin(t * s.v + s.p)) }));
    let r = mix({ x: -4, y: -4, w: W + 8, h: H + 8, r: 0 }, { x: K.x, y: K.y, w: K.w, h: K.h, r: 46 }, toCard); r = mix(r, plateL, toLogo); const bump = 1 + .05 * pulse(t, E.logo, E.logo + .1, E.logo + .1, E.logo + .5);
    put(plate, { x: r.x - r.w * (bump - 1) / 2, y: r.y - r.h * (bump - 1) / 2, w: r.w * bump, h: r.h * bump, r: r.r, o: t >= M ? 1 : 0 });
    plate.style.boxShadow = toCard > 0 ? `0 40px 90px rgba(1,60,130,${.3 * toCard})` : 'none'; plate.style.clipPath = t < M + .62 ? `circle(${seg(t, M, M + .58, Ease.io) * Math.hypot(W, H)}px at ${sc.x}px ${sc.y}px)` : 'none';
    // tiles
    const nFill = k => E.fill + k * .058;
    tiles.forEach(q => {
      const a = q.a, inT = .08 + (a.x - (W / 2 - tw / 2)) / tw * .35 + a.r * .03, ip = seg(t, inT, inT + .7, Ease.spring); let x = a.x, y = a.y + (1 - clamp(ip)) * 60, w = a.w, h = a.h, rad = a.rad, rot = 0, s = ip, o = clamp(ip * 2), alpha = 1, col = a.g ? GREEN : WHITE;
      if (t >= M) {
        if (q.six) {
          const e = seg(t, M, M + .42, Ease.out), sw = .9 * seg(t, M, E.seven, Ease.io), D = q.dist * (1 + (q.b ? 0 : 1.9)), px = a.x + (Math.cos(q.ang + sw) * D + (q.b ? (W / 2 - sc.x) * .42 : 0)) * e, py = a.y + (Math.sin(q.ang + sw) * D) * e;
          if (q.b) { const b = seg(t, M + .5 + q.dl * .1, E.seven - .1 + q.dl * .1, Ease.page); x = lerp(px, q.b.x, b); y = lerp(py, q.b.y, b); rot = q.spin * e * (1 - b); rad = a.rad.map((v, k) => lerp(v, q.b.rad[k], b)); }
          else { x = px; y = py; rot = q.spin * 1.6 * e; s = 1 - .8 * seg(t, M + .3, E.seven); o = 1 - seg(t, M + .45, E.seven - .05); }
        } else y -= S * .42 * pulse(t, M + (sc.x - a.x) / W * .25, M + .14 + (sc.x - a.x) / W * .25, M + .14 + (sc.x - a.x) / W * .25, M + .5 + (sc.x - a.x) / W * .25, Ease.out, Ease.io);
        const wv = 4 + (a.x - (W / 2 - tw / 2)) / tw * .45; y -= S * .34 * pulse(t, wv, wv + .13, wv + .13, wv + .46, Ease.out, Ease.io); const hop = Math.hypot(x - s7.x, y - s7.y) / 1400; y -= S * .3 * pulse(t, E.seven + hop, E.seven + .12 + hop, E.seven + .12 + hop, E.seven + .5 + hop, Ease.out, Ease.io);
      }
      let num = 0, nc = '#fff';
      if (t >= E.month && q.b) {
        const d = q.day; if (!d) { const g = seg(t, E.month, E.month + .35); s = 1 - g; o = 1 - g; }
        else {
          const p = seg(t, E.month + .02 + d.i * .006, E.month + .66 + d.i * .006, Ease.page), f = seg(t, nFill(d.i), nFill(d.i) + .14), pop = pulse(t, nFill(d.i), nFill(d.i) + .09, nFill(d.i) + .09, nFill(d.i) + .34);
          x = lerp(x, d.x, p); y = lerp(y, d.y, p) - Math.sin(p * Math.PI) * 40; w = lerp(w, d.w, p); h = lerp(h, d.h, p); rad = rad.map(v => lerp(v, 24, p)); rot = Math.sin(p * Math.PI) * (q.spin > 0 ? 14 : -14); alpha = lerp(1, .15 + .85 * f, seg(t, E.month + .3, E.month + .66)); s = 1 + .09 * pop; num = seg(t, E.month + .6, E.month + .85); nc = f > .5 ? (d.i ? C.blue : '#0b3a24') : '#fff'; q.n.children[1].style.opacity = f;
          if (t >= E.merge) { const k = d.i === 0 ? 3 : [0, 1, 2][((d.x + d.w / 2 > W / 2 ? 1 : 0) + (d.y > K.y + K.h * .62 ? 2 : 0)) % 3], Q = P[k], m = seg(t, E.merge + .04 * q.dl, E.logo - .06 + .04 * q.dl, Ease.page); x = lerp(x, Q.x, m); y = lerp(y, Q.y, m); w = lerp(w, Q.w, m); h = lerp(h, Q.h, m); rad = rad.map((v, j) => lerp(v, Q.rad[j], m)); rot = Math.sin(m * Math.PI) * (q.spin > 0 ? 20 : -20); num *= 1 - seg(t, E.merge, E.merge + .18); }
        }
      }
      if (t > E.logo + .3) o = 0;
      put(q.d, { x, y, w, h, o: clamp(o) }); q.d.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${Math.max(0, s).toFixed(4)})`; q.d.style.borderRadius = rad.map(v => v.toFixed(1) + 'px').join(' '); q.d.style.background = `rgba(${col.map(Math.round).join()},${alpha})`;
      if (q.n) { q.n.style.opacity = num; q.n.style.color = nc; }
    });
    // header, toast
    const hi = seg(t, E.month + .55, E.month + .95, Ease.out) * (1 - seg(t, E.merge, E.merge + .18)); put(head, { x: K.x + pad + 6, y: K.y + 30 + 20 * (1 - hi), o: hi }); let n = 0; CONFIG.counts.forEach((c, i) => { if (t >= nFill(i) + .05) n += c; }); total.textContent = `${n} appointments`;
    wk.forEach((d, i) => put(d, { x: K.x + pad + i * (cw + cg), y: K.y + K.head, o: hi })); const ti = seg(t, E.fill + .02, E.fill + .42, Ease.out) * (1 - seg(t, E.merge - .15, E.merge + .05)); put(toast, { x: K.x + K.w - 370 - 30, y: K.y + 24 - 50 * (1 - ti), o: ti });
    for (const c of [...spark, ...logoConf]) { const u = t - c.at, k = 1.9, f = (1 - Math.exp(-k * u)) / k; if (u < 0 || u > c.life) { put(c.d, { o: 0 }); continue; } put(c.d, { x: c.cx + c.vx * f, y: c.cy + c.vy * f + 250 * u * u, o: 1 - seg(u, c.life - .5, c.life) }); c.d.style.transform += ` rotate(${c.sp * f}deg)`; }
    const li = seg(t, E.logo + .05, E.logo + .2), ls = LS * bump; put(logo, { x: W / 2 - ls / 2, y: L.logo.cy - ls / 2, w: ls, h: ls, o: li });
    caps.forEach(({ d, a, b, p, w }) => { const out = seg(t, b, b + .2); put(d, { y: p.y - p.size / 2 - 20 * out, o: t < a || out >= 1 ? 0 : 1 - out }); w.forEach((s, i) => { const q = seg(t, a + i * .07, a + i * .07 + .5, Ease.out); s.style.opacity = q; s.style.transform = `translateY(${(1 - q) * 34}px)`; }); });
    const ci = seg(t, .15, .6, Ease.out) * (1 - seg(t, E.seven - .25, E.seven)); put(ck, { y: L.clock.y - cs * .6, o: ci }); dig.forEach((d, i) => { const p = d.colon ? 0 : seg(t, M - .06 + (4 - i) * .03, M + .2 + (4 - i) * .03, Ease.page), hh = cs * 1.2; put(d.o, { y: -hh * p, o: d.colon ? (t < M && (t * 2) % 1 > .5 ? .25 : 1) : 1 }); put(d.n, { y: hh * (1 - p), o: d.colon ? 0 : 1 }); });
  };
  await Promise.all([500, 600, 700].map(w => document.fonts.load(`${w} 20px Lexend`))); await Promise.all([...document.images].map(i => i.decode())); renderFrame(0);
};
