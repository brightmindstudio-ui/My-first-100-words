// Everything below is timed in steps; CONFIG.map ties the steps to the beats of the song.
window.init = async format => {
  const { width: W, height: H } = CONFIG.formats[format], tall = H > W, C = CONFIG.colors, stage = document.getElementById('stage'), CX = W / 2, CY = H / 2, BEAT = 60 / CONFIG.bpm;
  stage.style.width = W + 'px'; stage.style.height = H + 'px';
  await Promise.all([600, 800].map(w => document.fonts.load(`${w} 100px Lexend`)));
  let sd = 21; const rnd = () => { let z = sd = sd + 0x6D2B79F5 | 0; z = Math.imul(z ^ z >>> 15, z | 1); z ^= z + Math.imul(z ^ z >>> 7, z | 61); return ((z ^ z >>> 14) >>> 0) / 4294967296; };
  const cam = el(stage, '', '', `width:${W}px;height:${H}px;transform-origin:50% 50%`), fx = [], scenes = [];
  const scene = (a, z, bg, f) => { const d = el(cam, '', '', `left:-60px;top:-60px;width:${W + 120}px;height:${H + 120}px;background:${bg};overflow:hidden`), i = el(d, '', '', `left:60px;top:60px;width:${W}px;height:${H}px`); scenes.push({ a, z, d, i, f: f(i, d) }); };
  const tf = (d, x, y, s = 1, r = 0, o = 1, extra = '') => { d.style.visibility = o <= .003 ? 'hidden' : 'visible'; d.style.opacity = clamp(o); d.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) ${extra} rotate(${r.toFixed(3)}deg) scale(${Math.max(.0001, s).toFixed(5)})`; };
  const snap = (b, a, d = .32) => seg(b, a, a + d, Ease.out), hit = (b, a, k = 7) => b < a ? 0 : Math.exp(-(b - a) * k);
  // a word, fitted to a width, positioned by its centre
  const word = (p, s, size, color, max = 960) => { const d = el(p, 'w', s, `font-size:${size}px;color:${color}`), k = Math.min(1, max / d.offsetWidth); if (k < 1) d.style.fontSize = size * k + 'px'; const w = d.offsetWidth, h = d.offsetHeight; return { d, w, h, at: (x, y, sc, r, o, ex) => tf(d, x - w / 2, y - h / 2, sc, r, o, ex) }; };
  const confetti = (p, n, x, y, cols, pow) => { const L = Array.from({ length: n }, () => { const s = 14 + rnd() * 30, a = rnd() * 6.283, v = pow * (.3 + rnd()), q = Math.floor(rnd() * 4); return { s, d: el(p, '', '', `width:${s}px;height:${s}px;transform-origin:50% 50%;background:${cols[Math.floor(rnd() * cols.length)]};border-radius:${[0, 1, 2, 3].map(k => (k === q ? .95 : .2) * s + 'px').join(' ')}`), vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * .25, sp: (rnd() - .5) * 900 }; }); return (b, at, life = 3) => L.forEach(c => { const u = b - at, f = (1 - Math.exp(-2.4 * u)) / 2.4; tf(c.d, x + c.vx * f - c.s / 2, y + c.vy * f + 190 * u * u - c.s / 2, 1, c.sp * f, u < 0 ? 0 : 1 - seg(u, life - .8, life)); }); };

  // ---- digits made of logo pieces ----
  const G = { 2: ['111', '001', '111', '100', '111'], 0: ['111', '101', '101', '101', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '001', '001'] }, R = { 2: { '02': 1, '20': 0, '22': 2 }, 0: { '00': 0, '02': 1, '40': 3, '42': 2 }, 6: { '00': 0, '22': 1, '40': 3, '42': 2 }, 7: { '02': 1 } };
  const per = tall ? 2 : 4, TS = tall ? 126 : 60, GP = tall ? 13 : 8, DG = tall ? 84 : 42, st = TS + GP, dw = 3 * st - GP, dh = 5 * st - GP, tw = per * dw + (per - 1) * DG, thh = 4 / per * dh + (4 / per - 1) * DG;
  const year = (p, str) => { const box = el(p, '', '', `width:${tw}px;height:${thh}px;transform-origin:50% 50%`), T = []; [...str].forEach((n, i) => G[n].forEach((row, r) => [...row].forEach((v, c) => { if (v === '0') return; const k = R[n]['' + r + c], q = [0, 1, 2, 3].map(j => (j === k ? .92 : .2) * TS + 'px').join(' '), g = (n === '7' && r === 0 && c === 2) || (n === '6' && r === 2 && c === 2); T.push({ d: el(box, '', '', `width:${TS}px;height:${TS}px;border-radius:${q};transform-origin:50% 50%`), x: (i % per) * (dw + DG) + c * st, y: Math.floor(i / per) * (dh + DG) + r * st, i, r, c, g, n: rnd(), m: rnd() }); }))); return { box, T }; };
  const zero = { x: (1 % per) * (dw + DG) + dw / 2, y: dh / 2 }; // middle of the 0

  // ===== 0–2  the eyes =====
  scene(0, 2, C.black, p => {
    const glow = el(p, '', '', `width:1500px;height:1500px;border-radius:50%;background:radial-gradient(circle,rgba(1,92,187,.75),rgba(1,92,187,0) 62%)`), im = el(p, '', `<img src="../assets/robot.png" style="width:1230px;height:1279px;display:block">`), lid = el(p, '', '', `background:${C.black};width:${W}px;height:${H}px`), lid2 = el(p, '', '', `background:${C.black};width:${W}px;height:${H}px`);
    const shots = [{ x: 662, y: 428, s: tall ? 2.35 : 2.2, r: 12 }, { x: 625, y: 400, s: 1.32, r: 5 }, { x: 625, y: 640, s: tall ? .92 : .8, r: 0 }];
    return b => { const c = b < 1 ? shots[0] : b < 1.5 ? mix(shots[0], shots[1], snap(b, 1, .28)) : mix(shots[1], shots[2], snap(b, 1.5, .3)), s = c.s * (1 + .05 * b), a = c.r * Math.PI / 180;
      tf(im, CX - s * (c.x * Math.cos(a) - c.y * Math.sin(a)), CY - s * (c.x * Math.sin(a) + c.y * Math.cos(a)), s, c.r); tf(glow, CX - 750, CY - 750, 1 + .3 * hit(b, 1.5), 0, .25 + .5 * snap(b, 1, .3));
      const open = seg(b, .04, .42, Ease.out) * (1 - .97 * pulse(b, .58, .66, .68, .8)); tf(lid, 0, -H * (.5 + .5 * open), 1); tf(lid2, 0, H * (.5 + .5 * open), 1); };
  });

  // ===== 2–4  2026 -> 2027 =====
  scene(2, 4, C.black, (p, root) => {
    const A = year(p, '2026'), B = year(p, '2027');
    return b => { const inv = b >= 2.5 && b < 3, blue = b >= 3; root.style.background = blue ? C.blue : inv ? C.light : C.black;
      const z = seg(b, 3.55, 4, x => x * x * x), s = (1 + .9 * (1 - snap(b, 2, .3))) * (1 + .05 * (b - 2)) * (1 + .12 * hit(b, 2.5, 9) + .16 * hit(b, 3, 7)) * (1 + 15 * z), ox = lerp(tw / 2, zero.x, seg(b, 3.5, 3.72)), oy = lerp(thh / 2, zero.y, seg(b, 3.5, 3.72));
      [A, B].forEach((Y, k) => { tf(Y.box, CX - tw / 2 + (tw / 2 - ox) * s, CY - thh / 2 + (thh / 2 - oy) * s, s, 0, (k === 1) === blue ? 1 : 0); Y.T.forEach(t => { let x = t.x, y = t.y, r = 0, sc = 1; if (!k) { const e = (1 - snap(b, 2 + t.n * .1, .3)) * 900; y += (t.m > .5 ? 1 : -1) * e; r = e * .2; if (t.i === 3 && b > 2.7) { const q = seg(b, 2.7, 3, x => x * x); x += (t.n - .5) * 700 * q; y += (t.m - .5) * 700 * q; r = 300 * q * (t.n - .5); } }
          else if (t.i === 3) { const q = 1 - snap(b, 3, .34); x += (t.n - .5) * 1100 * q; y += (t.m - .5) * 1100 * q; r = 340 * q * (t.n - .5); } tf(t.d, x, y, sc, r); t.d.style.background = t.g ? C.green : inv ? C.ink : '#fff'; }); }); };
  });

  // ===== 4–8  less / more =====
  const pair = (a, one, two, bg, fg, kind) => scene(a, a + 1, bg, p => {
    const size = tall ? 330 : 290, less = one === 'Less', echo = less ? [] : [-3, -2, -1, 1, 2, 3].map(k => ({ k, w: word(p, two, size, fg, 890) })), w1 = word(p, one, size, fg), w2 = word(p, two, size, fg, 890), gap = (w1.h + w2.h) * .46, bar = less ? el(p, '', '', `width:${w2.w + 60}px;height:${w2.h * .11}px;border-radius:40px;background:${kind ? C.blue : C.green}`) : null;
    return b => { const u = b - a, e1 = 1 - snap(u, 0, .3), e2 = 1 - snap(u, .5, .28), drift = less ? 1 - .05 * u : 1 + .09 * u, y1 = CY - gap * .5, y2 = CY + gap * .5;
      w1.at(CX + (kind ? 0 : -1300 * e1), y1 - (kind ? 1300 * e1 : 0), drift * (1 + .1 * hit(u, .5, 9)), less ? -8 * e1 : 0); w2.at(CX + (kind ? 0 : 1300 * e2), y2 + (kind ? 1100 * e2 : 0), drift * (1 + (less ? 0 : .5 * e2)), less ? 8 * e2 : 0, u < .5 ? 0 : 1);
      if (bar) { const q = snap(u, .6, .2); tf(bar, CX - w2.w / 2 - 30, y2 - w2.h * .01, 1, -3, q > 0 ? 1 : 0); bar.style.width = (w2.w + 60) * q + 'px'; }
      echo.forEach(({ k, w }) => { const q = snap(u, .62 + Math.abs(k) * .04, .3); w.at(CX, (k < 0 ? lerp(y2, y1 - (w1.h - w2.h) * .4, q) : y2) + k * w2.h * .9 * q, drift, 0, u < .6 ? 0 : .2 / Math.abs(k) + .04); }); };
  });
  pair(4, 'Less', 'calls.', C.blue, '#fff', 0); pair(5, 'Less', 'paper.', C.light, C.ink, 1); pair(6, 'More', 'bookings.', C.black, '#fff', 0); pair(7, 'More', 'time.', C.green, C.ink, 1);

  // ===== 8–12  the real app =====
  const shot = (a, label, img, tx, ty, bg, fg, dir) => scene(a, a + 1, bg, p => {
    const pw = tall ? 640 : 560, sc = (pw - 28) / 780, phh = 1688 * sc + 28, w = word(p, label, tall ? 300 : 230, fg, 900), wy = tall ? 330 : 165, rig = el(p, '', '', `width:${W}px;height:${H}px;perspective:1900px;transform-style:preserve-3d`), ph = el(rig, 'ph', `<img src="../assets/screens/${img}.png">`, `width:${pw}px;height:${phh}px;transform-origin:50% 50%`), ring = el(ph, '', '', `width:170px;height:170px;border-radius:50%;border:12px solid ${C.green};left:${14 + tx * sc - 85}px;top:${14 + ty * sc - 85}px;transform-origin:50% 50%`);
    const bh = tall ? 480 : 265, band = el(p, '', '', `left:-60px;top:-60px;width:${W + 120}px;height:${bh + 100}px;z-index:2;background:linear-gradient(${bg} ${bh + 50}px,transparent)`);
    const fy0 = phh / 2 - (14 + ty * sc), top = tall ? 520 : 300;
    return b => { const u = b - a, e = 1 - snap(u, 0, .42), z = snap(u, .5, .3), s = lerp(1, tall ? 1.75 : 1.6, z) * (1 + .05 * u), x = 0, y = lerp(top + phh / 2 - CY, fy0 * s + (tall ? 190 : 150), z);
      w.at(CX - dir * 1200 * (1 - snap(u, 0, .26)), wy, 1 + .05 * u + .1 * hit(u, .5, 9), 0); w.d.style.zIndex = 3;
      ph.style.transform = `translate3d(${(CX - pw / 2 + x + dir * 1100 * e).toFixed(1)}px,${(CY - phh / 2 + y + 240 * e).toFixed(1)}px,0) rotateY(${(-dir * (75 * e + 16 * (1 - z))).toFixed(2)}deg) rotateX(${(10 * (1 - z)).toFixed(2)}deg) rotateZ(${(dir * (18 * e + 4 * (1 - z))).toFixed(2)}deg) scale(${s.toFixed(4)})`;
      const q = clamp((u - .56) / .34); tf(ring, 0, 0, .35 + 1.1 * Ease.out(q), 0, u < .56 ? 0 : 1 - q); };
  });
  shot(8, 'Share.', 'booking-link', 526, 955, C.light, C.ink, 1); shot(9, 'Book.', 'booking-page', 390, 606, C.blue, '#fff', -1); shot(10, 'Confirm.', 'calendar', 195, 1098, C.black, '#fff', 1); shot(11, 'Relax.', 'today', 390, 940, C.green, C.ink, -1);

  // ===== 12–15  one day -> the whole year =====
  const cv = (p, k = 1) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'a'; p.appendChild(c); return c.getContext('2d'); };
  scene(12, 15, C.blue, p => {
    const g = cv(p), cols = tall ? 3 : 4, MW = 7 * 10 + 9, MH = 6 * 10 + (tall ? 16 : 9), days = []; for (let m = 0; m < 12; m++) { const first = (new Date(Date.UTC(2027, m, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(2027, m + 1, 0)).getUTCDate(); for (let d = 0; d < n; d++) { const k = first + d; days.push({ x: (m % cols) * MW + (k % 7) * 10, y: Math.floor(m / cols) * MH + Math.floor(k / 7) * 10, m, d, j: days.length }); } }
    const one = days[0], yw = cols * MW - 9, yh = 12 / cols * MH - (MH - 60), cy = tall ? CY + 130 : CY + 90, views = [{ x: one.x + 4.6, y: one.y + 4.6, z: 62 }, { x: 35, y: 25, z: tall ? 13.2 : 12.4 }, { x: yw / 2, y: yh / 2, z: Math.min(980 / yw, (tall ? 1330 : 790) / yh) }];
    const cap = [['1 day.', 12], ['31 days.', 13], ['365 days.', 14]].map(([s, a]) => ({ a, w: word(p, s, tall ? 210 : 165, '#fff') }));
    return b => { const s1 = snap(b, 13, .45), s2 = snap(b, 14, .5), lz = v => Math.log(v.z), zz = Math.exp(lerp(lerp(lz(views[0]), lz(views[1]), s1), lz(views[2]), s2)) * (1 - .03 * (b - 12)) * (1 + .5 * (1 - snap(b, 12, .3)));
      // pan follows the zoom so the centre stays steady while pulling out
      const pan = (A, B, q, k) => { const zA = A.z, zB = B.z, zn = Math.exp(lerp(Math.log(zA), Math.log(zB), q)); return lerp(A[k], B[k], (1 / zn - 1 / zA) / (1 / zB - 1 / zA)); }, X = b < 14 ? pan(views[0], views[1], s1, 'x') : pan(views[1], views[2], s2, 'x'), Y = b < 14 ? pan(views[0], views[1], s1, 'y') : pan(views[1], views[2], s2, 'y');
      g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const d of days) { const px = CX + (d.x - X) * zz, py = cy + (d.y - Y) * zz, sz = 9.2 * zz; if (px > W || py > H || px + sz < 0 || py + sz < 0) continue; const on = d.j === 0 ? 1 : d.m === 0 ? seg(b, 13.3 + d.d * .018, 13.4 + d.d * .018) : seg(b, 14.25 + d.j * .0016, 14.35 + d.j * .0016); g.fillStyle = d.j === 0 ? C.green : `rgba(255,255,255,${.16 + .84 * on})`; g.beginPath(); g.roundRect(px, py, sz, sz, sz * .22); g.fill(); if (sz > 46) { g.fillStyle = d.j === 0 ? '#0b3a24' : on > .5 ? C.blue : '#fff'; g.font = `800 ${sz * .42}px Lexend`; g.fillText(d.d + 1, px + sz / 2, py + sz * .53); } }
      cap.forEach(({ a, w }) => w.at(CX, tall ? 300 : 110, 1 + .35 * (1 - snap(b, a, .24)) + .04 * (b - a), 0, b >= a && b < a + 1 ? 1 : 0)); };
  });
  const flash = (a, z, one, two, bg, fg, deco) => scene(a, z, bg, p => { const x = deco && deco(p), w1 = word(p, one, tall ? 300 : 260, fg), w2 = two ? word(p, two, tall ? 300 : 260, fg) : null; return b => { const e = 1 - snap(b, a, .2); if (x) x(b - a); w1.at(CX, CY - (w2 ? w1.h * .46 : 0), 1 + .6 * e + .08 * (b - a)); if (w2) w2.at(CX, CY + w1.h * .46, 1 + .6 * e + .08 * (b - a)); }; });
  flash(15, 15.5, 'Open', 'day', C.light, C.ink, p => { const s = el(p, '', '', `width:760px;height:760px;border-radius:50%;background:#ffd35c`); return u => tf(s, CX - 380, CY - 380 - (tall ? 60 : 0), .9 + .5 * u, 0, .9); });
  flash(15.5, 16, '& all', 'night.', C.black, '#fff', p => { const s = el(p, '', '', `width:760px;height:760px;border-radius:50%;box-shadow:inset -120px -60px 0 0 ${C.blue}`); return u => tf(s, CX - 380, CY - 380 - (tall ? 60 : 0), .9 + .5 * u, -20, .9); });

  // ===== 16–18  the smoke clears =====
  const puffs = (p, n) => Array.from({ length: n }, (_, i) => ({ d: el(p, '', `<img src="../assets/smoke${i % 3}.png" style="width:768px;height:768px;display:block">`, 'transform-origin:50% 50%;filter:brightness(.62)'), a: i * 2.4, r: 60 + rnd() * 560, s: 1.5 + rnd() * 1.5, v: .6 + rnd() * .8, q: (rnd() - .5) * 90, o: .42 + rnd() * .3, rot: rnd() * 360 }));
  scene(16, 18, C.black, p => {
    const glow = el(p, '', '', `width:1700px;height:1700px;border-radius:50%;background:radial-gradient(circle,rgba(1,110,225,.95),rgba(1,92,187,0) 64%)`), im = el(p, '', `<img src="../assets/robot.png" style="width:1230px;height:1279px;display:block">`, 'transform-origin:50% 50%'), P = puffs(p, 24);
    return b => { const u = b - 16, c = seg(u, .3, 1.25, Ease.io), s = (tall ? .8 : .72) * (1 + .1 * u + .09 * hit(u, 1, 6)); tf(glow, CX - 850, CY - 850, 1 + .25 * hit(u, 1, 5), 0, .5 + .5 * c); tf(im, CX - 615 + 10, CY - 640 + 20 - 24 * hit(u, 1, 5), s, 3 * Math.sin(u * 3) + 5 * hit(u, 1.5, 6), 1); im.style.filter = `brightness(${lerp(.7, 1.05, c).toFixed(3)})`;
      P.forEach(f => { const R0 = f.r * (1 + .25 * u) + c * 1500 * f.v; tf(f.d, CX - 384 + Math.cos(f.a) * R0, CY - 384 + Math.sin(f.a) * R0 * (tall ? 1.35 : 1), f.s * (1.05 + .2 * u + .6 * c), f.rot + f.q * u, f.o * seg(u, -.05, .08) * (1 - .95 * seg(u, .5, 1.3))); }); };
  });

  // ===== 18–20  2027 =====
  scene(18, 19, C.blue, (p, root) => { const burst = confetti(p, 110, CX, CY, [C.green, C.sky, '#fff'], 1500), Y = year(p, '2027');
    return b => { const u = b - 18, inv = u >= .5; root.style.background = inv ? C.green : C.blue; burst(b, 18, 1.6); const s = 1 + 1.6 * (1 - snap(u, 0, .26)) + .05 * u + .12 * hit(u, .5, 9); tf(Y.box, CX - tw / 2, CY - thh / 2, s, 0); Y.T.forEach(t => { tf(t.d, t.x, t.y - 46 * pulse(u, .5 + t.i * .05, .58 + t.i * .05, .58 + t.i * .05, .85 + t.i * .05, Ease.out, Ease.io), 1, 0); t.d.style.background = inv ? (t.g ? C.blue : C.ink) : t.g ? C.green : '#fff'; }); }; });
  flash(19, 19.5, 'Happy', '', C.light, C.ink); flash(19.5, 20, 'New', 'Year.', C.black, '#fff');

  // ===== 20–24  logo =====
  scene(20, 99, C.light, p => {
    const g1 = el(p, '', '', `width:1200px;height:1200px;border-radius:50%;background:radial-gradient(circle,rgba(47,141,255,.3),rgba(47,141,255,0) 65%)`), ring = [0, 1, 2].map(() => el(p, '', '', `width:400px;height:400px;border-radius:94px;border:10px solid ${C.blue};transform-origin:50% 50%`)), burst = confetti(p, 120, CX, CY - 150, [C.blue, C.green, C.sky, '#2f8dff'], 1500), LS = (tall ? 430 : 350) / .804, ly = tall ? CY - 190 : CY - 165, logo = el(p, '', `<img src="../assets/resrvus-logo.png" style="width:100%;height:100%;display:block">`, `width:${LS}px;height:${LS}px;transform-origin:50% 50%;filter:drop-shadow(0 34px 50px rgba(1,60,130,.3))`), nm = word(p, 'Resrvus.', tall ? 190 : 165, C.ink), hp = word(p, 'Happy 2027', tall ? 66 : 58, C.blue), pill = el(p, '', 'resrvus.com', `font-size:${tall ? 50 : 42}px;font-weight:600;color:#fff;background:${C.ink};border-radius:60px;padding:${tall ? '24px 52px' : '18px 42px'};transform-origin:50% 50%`), pw = pill.offsetWidth, ph = pill.offsetHeight, ny = ly + LS * .402 + (tall ? 150 : 115);
    hp.d.style.letterSpacing = '-.03em';
    return b => { const u = b - 20, bump = .045 * (hit(b, 21, 6) + hit(b, 22, 6) + hit(b, 23, 6)); tf(g1, CX - 600, ly - 600, 1 + .25 * bump * 10, 0); burst(b, 20, 3.4); ring.forEach((d, i) => { const q = clamp((u - .02 - i * .12) / .9); tf(d, CX - 200, ly - 200, 1 + 2.6 * Ease.out(q), 0, q <= 0 ? 0 : .5 * (1 - q)); });
      tf(logo, CX - LS / 2, ly - LS / 2, 1 + 3.4 * (1 - snap(u, -.02, .24)) + .06 * hit(u, .2, 6) + bump, 14 * (1 - snap(u, 0, .34))); const q = snap(u, .5, .32); nm.at(CX, ny + 140 * (1 - q), 1 + bump * .5, 0, q); const r = snap(u, 1, .34); hp.at(CX, ny + (tall ? 138 : 116), .6 + .4 * r, 0, r); const s = seg(u, 1.5, 2.1, Ease.spring); tf(pill, CX - pw / 2, ny + (tall ? 250 : 205) - ph / 2, s, 0, u > 1.5 ? 1 : 0); };
  });

  // camera: a push on every beat, a kick on the big ones
  const big = [1.5, 2, 3, 4, 8, 12, 14, 16, 18, 20], white = el(stage, '', '', `width:${W}px;height:${H}px;background:#fff`);
  window.renderFrame = t => { const sb = Math.max(0, (t - CONFIG.offset) / BEAT + 1e-6), b = CONFIG.toStep(sb); scenes.forEach(s => { const on = b >= s.a && b < s.z; s.d.style.display = on ? 'block' : 'none'; if (on) s.f(b); });
    const k = big.reduce((a, x) => a + hit(b, x, 9), 0), e = b < 20 ? hit(sb % 1, 0, 6) * .022 : 0; tf(cam, 26 * k * Math.sin(b * 61), 22 * k * Math.cos(b * 53), 1 + e + .03 * k, .7 * k * Math.sin(b * 47));
    white.style.opacity = Math.min(.75, [3, 18, 20].reduce((a, x) => a + .75 * hit(b, x, 16), 0)); };
  await Promise.all([...document.images].map(i => i.decode())); renderFrame(0);
};
