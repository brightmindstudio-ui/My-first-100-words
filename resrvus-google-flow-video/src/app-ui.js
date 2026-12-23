// Everything shown inside the browser. Service rows and the appointment are single objects that
// travel from scene to scene, so each screen grows out of the one before it.
function makeUI(stage, br, L, E) {
  const { view, CH } = br, C = CONFIG.colors, B = CONFIG.business, S = CONFIG.services, K = CONFIG.booking, W = L.browser.w, H = L.browser.h - CH, tall = L.height > 1200;
  const PW = L.phone.w, dy = (H - 736) / 2, out = [], on = f => out.push(f);
  const page = (bg = C.page) => el(view, '', '', `background:${bg};width:${W}px;height:${H}px;overflow:hidden`);

  // ---------- 1. search (an original, generic page) ----------
  const s1 = page('#fff'), f0 = { x: 130, y: H / 2 - 50, w: 700, h: 88 }, f1 = { x: 60, y: 44, w: 840, h: 76 };
  const field = el(s1, 'r', '', 'border-radius:44px;border:2px solid #dfe3e9;background:#fff;padding:0 28px;gap:18px;font-size:33px;color:#1b1d21;box-shadow:0 8px 30px rgba(27,40,66,.07)');
  field.innerHTML = ICON(I.search, 32, 2.2, '#80858f') + '<span></span><i style="width:3px;height:38px;background:#1c6dc0;margin-left:-12px"></i>';
  const q = field.children[1], caret = field.children[2], Q = CONFIG.copy.query, t0 = E.search + .16, t1 = E.click - .72;
  const res = { x: 44, y: 156, w: 872, h: 208 };
  const result = el(s1, '', `<div class="r" style="gap:14px;font-size:23px;color:#4b5058"><img src="../${CONFIG.logo}" style="width:50px;height:50px;margin:-4px">resrvus.com</div>
    <div style="font-size:35px;font-weight:600;color:#1c6dc0;margin-top:14px;letter-spacing:-.02em">${CONFIG.copy.resultTitle}</div>
    <div style="font-size:24px;color:#5c626c;margin-top:12px">Online booking for salons, restaurants, hotels and riads.</div>`, `padding:24px 26px;border-radius:26px;width:${res.w}px;height:${res.h}px`);
  const bars = Array.from({ length: tall ? 3 : 2 }, (_, i) => el(s1, '', ['26%:22', '74%:28', '58%:20'].map(b => `<div style="width:${b.split(':')[0]};height:${b.split(':')[1]}px;border-radius:9px;background:#edeff3;margin-bottom:16px"></div>`).join(''), 'width:820px'));
  const mock = el(s1, '', 'Illustrative search page', 'font-size:19px;color:#8d939d');
  on(t => {
    const o = t < E.click + .5 ? 1 : 0, m = seg(t, t1 + .02, t1 + .4, Ease.page), z = seg(t, E.click + .02, E.click + .5, Ease.page), sc = 1 + .55 * z, cx = res.x + res.w / 2, cy = res.y + res.h / 2;
    put(s1, { x: cx * (1 - sc), y: cy * (1 - sc), s: sc, o });
    const fi = seg(t, E.search - .1, E.search + .35, Ease.out), f = mix(f0, f1, m), g = 60 * (1 - fi); put(field, { ...f, x: f.x + g, w: f.w - 2 * g, o: fi });
    q.textContent = Q.slice(0, Math.round(Q.length * clamp((t - t0) / (t1 - t0)))); caret.style.opacity = t < t1 + .1 ? 1 : 0;
    const r = seg(t, t1 + .16, t1 + .55, Ease.out), hov = seg(t, E.click - .22, E.click - .05); put(result, { x: res.x, y: res.y + 36 * (1 - r), o: r }); result.style.background = `rgba(28,109,192,${.07 * hov})`;
    bars.forEach((b, i) => { const p = seg(t, t1 + .22 + i * .05, t1 + .6 + i * .05, Ease.out); put(b, { x: 70, y: res.y + res.h + 34 + i * 146 + 36 * (1 - p), o: p }); });
    put(mock, { x: 70, y: H - 42, o: seg(t, t1 + .2, t1 + .5) });
  });

  // ---------- 2. onboarding: grows out of the search result ----------
  const s2 = page(), in2 = el(s2, '', '', `width:${W}px;height:${H}px`), line = el(view, '', '', `height:5px;background:${C.blue}`);
  const brand = el(in2, 'r', `<img src="../${CONFIG.logo}" style="width:62px;height:62px;margin:-6px"><b style="font-weight:600">Resrvus</b>`, 'gap:16px;font-size:32px');
  const h2 = el(in2, '', 'What kind of business do you run?', 'font-size:42px;font-weight:600;letter-spacing:-.025em;width:960px;text-align:center');
  const types = [['Salon', I.scissors], ['Restaurant', I.plate], ['Hotel', I.bed]], sel = Math.max(0, types.findIndex(a => a[0] === CONFIG.businessType));
  const tw = 264, th = tall ? 330 : 290, tx = i => 60 + i * 288, ty = 268 + dy;
  const tiles = types.map(([n, ic]) => el(in2, 'card', `<div class="a c ic" style="width:96px;height:96px;border-radius:28px;left:${(tw - 96) / 2}px;top:${th / 2 - 90}px">${ICON(ic, 50, 1.8)}</div><div class="a" style="width:${tw}px;text-align:center;top:${th / 2 + 34}px;font-size:32px;font-weight:600">${n}</div>`));
  on(t => {
    const a = E.click + .02, z = seg(t, a, a + .5, Ease.page), e = seg(t, E.select + .12, E.select + .55, Ease.page), o = t > a && t < E.select + .6 ? 1 : 0;
    const R = mix(res, { x: 0, y: 0, w: W, h: H }, z); put(s2, { ...R, o: o * seg(t, a, a + .12), r: lerp(26, 0, z) }); const k = lerp(.9, 1, z); put(in2, { x: (R.w - W * k) / 2, y: (R.h - H * k) / 2, s: k });
    line.style.width = W * seg(t, a + .2, a + .75, Ease.io) + 'px'; put(line, { o: t > a + .2 ? 1 - seg(t, a + .75, a + .95) : 0 });
    const ap = (i) => seg(t, a + .16 + i * .06, a + .66 + i * .06, Ease.out), f = 1 - seg(t, E.select + .05, E.select + .25);
    put(brand, { x: 384, y: 62 + dy + 24 * (1 - ap(0)), o: ap(0) * f }); put(h2, { y: 164 + dy + 24 * (1 - ap(1)), o: ap(1) * f });
    tiles.forEach((d, i) => {
      const p = ap(2 + i), me = i === sel, c = me ? seg(t, E.select, E.select + .16) : 0, r = me ? mix({ x: tx(i), y: ty, w: tw, h: th }, { x: 0, y: 0, w: W, h: H }, e) : { x: tx(i), y: ty, w: tw, h: th };
      const s = me ? lerp(press(t, E.select), 1, e) : 1; put(d, { ...r, x: r.x + r.w * (1 - s) / 2, y: r.y + r.h * (1 - s) / 2 + 40 * (1 - p), s, o: p * (me ? 1 : lerp(1, .25, 1 - f) * (1 - seg(t, E.select + .15, E.select + .35))), r: lerp(30, 0, me ? e : 0) });
      d.style.zIndex = me ? 2 : 1; d.style.background = e > 0 && me ? C.page : '#fff'; d.style.boxShadow = `0 2px 14px rgba(23,52,95,.07),0 0 0 ${3 * c}px ${C.blue}`;
      const ic = d.children[0]; ic.style.background = c > .5 ? C.blue : C.skySoft; ic.style.color = c > .5 ? '#fff' : C.blue; [...d.children].forEach(n => { n.style.opacity = me ? 1 - seg(t, E.select + .1, E.select + .26) : 1; });
    });
  });

  // ---------- 3. upload zone -> 4. extraction panel ----------
  const s3 = page(), up = E.select + .3, open = [E.drop + .42, E.scan - .02];
  const bar3 = el(s3, 'r', `<img src="../${CONFIG.logo}" style="width:66px;height:66px;margin:-6px"><div><div style="font-size:33px;font-weight:600;line-height:1.15">${B.name}</div><div class="mut" style="font-size:22px">${B.address}</div></div>`, 'gap:20px');
  const zone = { x: 60, y: 160, w: 840, h: H - 212 }, panel = { x: 28, y: 28, w: W - 56, h: H - 56 };
  const dz = el(s3, ''), dash = el(dz, '', '<svg width="100%" height="100%"><rect x="2" y="2" rx="30" fill="none" stroke="#1c6dc0" stroke-width="3" stroke-dasharray="14 12"/></svg>', 'width:100%;height:100%'), dr = dash.querySelector('rect');
  const dzT = el(dz, '', `<div class="c" style="margin:0 auto 26px;width:104px;height:104px;border-radius:32px;background:${C.skySoft};color:${C.blue}">${ICON(I.up, 54, 1.9)}</div><div style="font-size:36px;font-weight:600">Drop your menu or price list</div><div class="mut" style="font-size:25px;margin-top:10px">PDF or scanned image</div>`, 'width:100%;text-align:center');
  // the price list: one sheet of paper from desktop to extraction panel
  const PA = { w: 500, h: 560 }, ps = (H - 56 - 44) / PA.h > 1.34 ? 1.34 : (H - 56 - 44) / PA.h, docR = { x: (W - PA.w * ps) / 2, y: (H - PA.h * ps) / 2, s: ps }, rowY = i => 176 + i * 112;
  const layer = el(stage, '', '', `width:${L.width}px;height:${L.height}px`); // desktop level, above the window
  const paper = el(layer, '', `<div class="a" style="left:40px;top:40px;font-size:40px;font-weight:700;letter-spacing:-.02em;color:#1b1d21">Price list</div><div class="a" style="left:40px;top:98px;font-size:21px;color:#7a808a">${B.name}</div><div class="a" style="left:40px;top:146px;width:420px;height:2px;background:#e4e6ea"></div>`, `width:${PA.w}px;height:${PA.h}px;background:#fff;border-radius:16px`);
  const tag = el(paper, 'c', 'PDF', `left:auto;right:36px;top:44px;width:84px;height:44px;border-radius:12px;background:${C.coral};color:#fff;font-size:24px;font-weight:700`);
  const pl = S.map((s, i) => el(paper, '', ['name', 'duration', 'price'].map((k, j) => `<span class="a" style="${j === 2 ? 'left:auto;right:40px' : 'left:40px'};top:${j === 1 ? 50 : 2}px;font-size:${j === 1 ? 23 : 31}px;font-weight:${j === 1 ? 400 : 600};color:${j === 1 ? '#6a707a' : '#1b1d21'};padding:3px 8px;margin:0 -8px;border-radius:9px">${s[k]}</span>`).join(''), `top:${rowY(i)}px;width:500px`));
  const beam = el(layer, '', '', `height:150px;background:linear-gradient(to bottom,rgba(47,141,255,0),rgba(47,141,255,.26));border-bottom:4px solid ${C.electric};box-shadow:0 10px 34px rgba(47,141,255,.55)`);
  const desk = { x: L.browser.x + W - 150, y: L.browser.y + L.browser.h - 70, s: .4 }, hold = { x: L.browser.x + W / 2 - 100, y: L.browser.y + CH + zone.y + zone.h / 2 - 112, s: .4 };
  const grab = E.drop - .78, toC = r => ({ x: L.browser.x + r.x, y: L.browser.y + CH + r.y, s: r.s });
  const paperAt = t => { const p = seg(t, grab + .06, E.drop - .06, Ease.io), a = mix(desk, hold, p); a.y -= Math.sin(p * Math.PI) * 60; return mix(a, toC(docR), seg(t, open[0], open[1], Ease.page)); };
  const scan = [E.scan + .06, E.rows - .12], sy = t => lerp(110, PA.h + 6, seg(t, scan[0], scan[1], Ease.io));
  on(t => {
    const o = t >= E.select + .3 && t < E.publish + .3 ? 1 : 0, i = seg(t, up, up + .45, Ease.out), op = seg(t, open[0], open[1], Ease.page), done = seg(t, E.rows, E.rows + .16, Ease.soft);
    put(s3, { o: o * seg(t, up - .02, up + .15) }); put(bar3, { x: 60, y: 48 + 24 * (1 - i), o: i * (1 - seg(t, open[0], open[0] + .2)) });
    const hv = seg(t, E.drop - .32, E.drop - .08) * (1 - seg(t, E.drop + .1, E.drop + .3)), sn = pulse(t, E.drop, E.drop + .08, E.drop + .08, E.drop + .4), g = 10 * hv - 12 * sn, Z = mix({ x: zone.x - g, y: zone.y - g + 24 * (1 - i), w: zone.w + 2 * g, h: zone.h + 2 * g }, panel, op);
    put(dz, { ...Z, o: i, r: 30 }); dz.style.background = done > 0 ? `rgb(${lerp(27, 255, done)},${lerp(29, 255, done)},${lerp(33, 255, done)})` : `rgb(${[255, 255, 255].map((v, k) => lerp(lerp(v, [224, 241, 255][k], Math.max(hv, sn)), [27, 29, 33][k], op)).join()})`;
    dz.style.boxShadow = done > 0 ? `0 2px 14px rgba(23,52,95,${.08 * done})` : 'none';
    dr.setAttribute('width', Z.w - 4); dr.setAttribute('height', Z.h - 4); put(dash, { o: 1 - op });
    put(dzT, { y: Z.h / 2 - 135, o: 1 - seg(t, E.drop - .42, E.drop - .2) });
    const P = paperAt(t), pi = seg(t, up + .1, up + .5, Ease.out), lift = pulse(t, grab, grab + .15, E.drop - .08, E.drop + .04), pk = 1 + .05 * lift - .05 * sn;
    put(paper, { x: P.x + PA.w * P.s * (1 - pk) / 2, y: P.y + 90 * (1 - pi), s: P.s * pk, o: t > up && t < E.rows + .4 ? pi * (1 - seg(t, E.rows + .1, E.rows + .28)) : 0 });
    // once the rows lift off, the sheet drops behind them
    const back = t >= E.rows, host = back ? s3 : layer; if (paper.parentNode !== host) host.appendChild(paper); if (back) paper.style.transform = `translate(${docR.x}px,${docR.y}px) scale(${docR.s})`;
    paper.style.boxShadow = `0 ${20 + 40 * lift}px ${60 + 60 * lift}px rgba(27,40,66,${.2 + .1 * lift})`;
    const Y = sy(t); pl.forEach((d, i) => { [...d.children].forEach((s, j) => { const hit = clamp((Y - rowY(i) - [22, 58, 22][j]) / 22) * (t > scan[0] ? 1 : 0); s.style.background = `rgba(47,141,255,${.17 * hit})`; s.style.boxShadow = `inset 0 0 0 2.5px rgba(47,141,255,${.75 * hit})`; }); d.style.visibility = t >= E.rows ? 'hidden' : 'inherit'; });
    const D = toC(docR), bh = Math.min(150, Y * ps); beam.style.height = bh + 'px'; put(beam, { x: D.x - 26, y: D.y + Y * ps - bh, w: PA.w * ps + 52, o: pulse(t, scan[0], scan[0] + .12, scan[1] - .04, scan[1] + .1) });
  });

  // structured table chrome
  const tb = { x: 64, w: W - 128, y: tall ? 300 : 210, h: tall ? 118 : 96 }, th0 = el(s3, '', `<div style="font-size:38px;font-weight:600;letter-spacing:-.02em">Your services</div><div class="mut" style="font-size:24px;margin-top:6px">Check the details, then publish.</div>`);
  const hd = ['Service', 'Duration', 'Price'].map((x, j) => el(s3, 'mut', x, `font-size:22px;font-weight:500;${j === 2 ? 'width:200px;text-align:right' : ''}`));
  const pub = el(s3, 'btn c', 'Review and publish', 'font-size:29px'), pubR = { x: W - 64 - 350, y: tb.y + 3 * (tb.h + 14) + 34, w: 350, h: 82 };
  on(t => { const f = 1 - seg(t, E.publish + .08, E.publish + .26), a = i => seg(t, E.rows + .2 + i * .05, E.rows + .6 + i * .05, Ease.out) * f;
    put(th0, { x: 64, y: tb.y - 146, o: a(0) }); hd.forEach((d, j) => put(d, { x: [tb.x + 28, tb.x + 420, tb.x + tb.w - 228][j], y: tb.y - 38, o: a(1) }));
    const s = press(t, E.publish); put(pub, { x: pubR.x + 175 * (1 - s), y: pubR.y + 41 * (1 - s) + 24 * (1 - a(3)), w: pubR.w, h: pubR.h, s, o: a(3) }); });

  // ---------- 5. public booking page (wide), then 6. the same page on a phone ----------
  const s5 = page(), pubO = [E.publish + .06, E.publish + .5], ph = t => seg(t, E.link + .02, E.link + .52, Ease.page);
  const vh = Math.min(L.phone.h - CH, L.height - L.phone.y - CH), hcA = { x: 40, y: 36, w: 540, h: tall ? 210 : 164 }, hcB = { x: 24, y: 18, w: PW - 48, h: tall ? 210 : 158 };
  const hc = el(s5, '', `<div class="a" style="right:-60px;left:auto;top:-90px;width:210px;height:210px;border-radius:50%;background:#c4efdd"></div><div class="a" style="left:0;bottom:0;top:auto;width:130px;height:96px;border-radius:0 60px 0 0;background:#cee3f6"></div>`, 'overflow:hidden;background:linear-gradient(125deg,#dff1fe,#eef5fe 55%,#e6f8f0)');
  const hcT = el(hc, '', `<div class="c" style="margin:0 auto 8px;width:54px;height:54px;border-radius:50%;background:#1b1d21;color:#fff;font-size:22px;font-weight:600">SD</div><div style="font-size:35px;font-weight:600;letter-spacing:-.02em;line-height:1.15">${B.name}</div><div class="mut" style="font-size:21px;margin-top:2px">${B.address}</div>`, 'width:100%;text-align:center');
  const PR = tall ? 104 : 80, pg = tall ? 14 : 12, ay = hcA.y + hcA.h + 18, slotY = ay + 3 * (PR + pg) + 8;
  const times5 = ['10:00', '10:30', '11:45'].map(x => el(s5, 'c', x, `width:168px;height:${tall ? 80 : 66}px;border-radius:18px;border:2px solid #c5d9ee;background:#fff;color:${C.blue};font-size:27px;font-weight:600`));
  const book5 = el(s5, 'btn c', 'Book', `font-size:30px;width:540px;height:${tall ? 92 : 76}px`);
  const side = el(s5, 'card', `<div class="r" style="gap:12px;font-size:27px;font-weight:600;margin-bottom:18px;color:${C.ink}"><span style="color:${C.blue}">${ICON(I.link, 28)}</span>Your booking link</div><img src="../${CONFIG.screenshots.qr}" style="width:252px;height:252px;display:block;margin:0 auto;image-rendering:pixelated">
    <div class="c" style="margin-top:22px;height:58px;border-radius:16px;background:${C.skySoft};color:${C.blue};font-size:18.500px;font-weight:500">${B.url}</div>`, 'width:320px;height:434px;padding:26px 24px');
  const share = el(s5, 'btn c', 'Share', 'font-size:29px;width:320px;height:80px');
  on(t => {
    const i = k => seg(t, pubO[0] + .1 + k * .05, pubO[1] + .12 + k * .05, Ease.out), z = ph(t), f = 1 - seg(t, E.link + .02, E.link + .2), o = t > pubO[0] && t < E.land + .1 ? 1 : 0, fd = 1 - seg(t, E.confirm + .24, E.land - .36);
    put(s5, { o: o * seg(t, pubO[0], pubO[0] + .2) }); const r = mix(hcA, hcB, z); put(hc, { ...r, y: r.y - 30 * (1 - i(0)), o: i(0) * fd, r: 30 }); put(hcT, { y: (r.h - 134) / 2 });
    times5.forEach((d, k) => put(d, { x: 40 + k * 186, y: slotY + 24 * (1 - i(2 + k)), o: i(2 + k) * f })); put(book5, { x: 40, y: slotY + (tall ? 100 : 82) + 24 * (1 - i(4)), o: i(4) * f });
    const sy5 = hcA.y + (tall ? 90 : 0); put(side, { x: 604, y: sy5 + 50 * (1 - i(2)), o: i(2) * f }); const s = press(t, E.share); put(share, { x: 604 + 160 * (1 - s), y: sy5 + 454 + 40 * (1 - s) + 50 * (1 - i(3)), s, o: i(3) * f });
  });

  // phone steps
  const p0 = E.link + .3, px = 24, pw = PW - 48, top = hcB.y + hcB.h, prog = [0, 1, 2].map(() => el(s5, '', '', `height:8px;border-radius:4px;background:${C.blue}`)), y0 = top + 40, RH = tall ? 88 : 78, stepY = k => y0 + k * (RH + 12);
  const s = E.service, chips = [['Tue', '22'], ['Wed', '23'], ['Thu', '24'], ['Fri', '25']], slots = ['10:00', '10:30', '11:45', '12:30', '16:00', '17:15'], tpick = slots.indexOf(K.time), cw = (pw - 48 - 36) / 4, sw = (pw - 48 - 28) / 3;
  const cal = el(s5, 'card'), calT = el(cal, 'r', `<span class="c" style="width:52px;height:52px;border-radius:50%;background:${C.skySoft};color:${C.blue}">${ICON(I.cal, 28)}</span>Choose a time`, 'gap:16px;font-size:29px;font-weight:600'), CH2 = 92, SH = 68;
  const chipE = chips.map(([a, b]) => el(cal, '', `<div style="font-size:21px;margin-top:13px">${a}</div><div style="font-size:32px;font-weight:700;line-height:1.1">${b}</div>`, `width:${cw}px;height:${CH2}px;border-radius:20px;text-align:center`)), slotE = slots.map(x => el(cal, 'c', x, `width:${sw}px;height:${SH}px;border-radius:18px;font-size:26px;font-weight:600`));
  const dayT = s + .24, rowT = el(s5, 'card r', `<span class="c" style="width:52px;height:52px;border-radius:50%;background:${C.greenSoft};color:${C.green}">${ICON(I.check, 30, 2.4)}</span>${K.day} at ${K.time}`, 'gap:20px;padding:0 20px;font-size:29px;font-weight:600');
  const det = el(s5, 'card'), fh = tall ? 72 : 62, detH = tall ? 330 : 286, inputs = [[I.user, K.name, 'Name'], [I.phone, K.phone, 'Phone'], [I.chat, K.message, 'Message']].map(([ic, v, n]) => { const d = el(det, 'r', `<span style="color:${C.blue}">${ICON(ic, 27)}</span><span></span>`, `gap:16px;padding:0 20px;font-size:26px;border:2px solid #c5d9ee;border-radius:18px;height:${fh}px;width:${pw - 48}px`); return { d, v, n, s: d.children[1] }; });
  on(t => {
    const o = t > p0 && t < E.land + .1 ? 1 : 0, fd = 1 - seg(t, E.confirm + .24, E.land - .36), inn = seg(t, p0, p0 + .3, Ease.out);
    prog.forEach((d, k) => { const w = (pw - 24) / 3, on1 = k === 0 ? 1 : seg(t, [0, s, E.slot][k] + .08, [0, s, E.slot][k] + .35); put(d, { x: px + k * (w + 12), y: top + 18, w, o: o * inn * fd }); d.style.background = `linear-gradient(90deg,${C.blue} ${on1 * 100}%,#d9e4f0 ${on1 * 100}%)`; });
    const ci = seg(t, s + .06, s + .38, Ease.out), co = seg(t, E.slot + .1, E.slot + .42, Ease.page), full = 84 + CH2 + 18 + 2 * SH + 14 + 26;
    put(cal, { x: px, y: stepY(1) + 50 * (1 - ci), w: pw, h: lerp(full, RH, co), o: o * ci * (1 - seg(t, E.slot + .1, E.slot + .2)) }); cal.style.overflow = 'hidden'; put(calT, { x: 24, y: 18 });
    const dp = seg(t, dayT, dayT + .12); chipE.forEach((d, k) => { const a = k === 0 ? 1 - dp : k === 1 ? dp : 0, z = k === 1 ? press(t, dayT) : 1; put(d, { x: 24 + k * (cw + 12) + cw * (1 - z) / 2, y: 84 + CH2 * (1 - z) / 2, s: z }); d.style.background = a > .5 ? C.blue : '#f0f4f9'; d.style.color = a > .5 ? '#fff' : C.ink; });
    slotE.forEach((d, k) => { const me = k === tpick, a = me ? seg(t, E.slot, E.slot + .1) : 0, z = me ? press(t, E.slot) : 1; put(d, { x: 24 + (k % 3) * (sw + 14) + sw * (1 - z) / 2, y: 84 + CH2 + 18 + Math.floor(k / 3) * (SH + 14) + SH * (1 - z) / 2, s: z }); d.style.background = a > .5 ? C.blue : C.skySoft; d.style.color = a > .5 ? '#fff' : C.blue; });
    put(rowT, { x: px, y: stepY(1), w: pw, h: RH, o: o * seg(t, E.slot + .12, E.slot + .24) * fd });
    const di = seg(t, E.slot + .16, E.slot + .48, Ease.out); put(det, { x: px, y: stepY(2) + 60 * (1 - di), w: pw, h: detH, o: o * di * fd });
    const T0 = E.slot + .26, T1 = E.confirm - .16; inputs.forEach((n, k) => { put(n.d, { x: 24, y: 24 + k * ((detH - 48 - fh) / 2) }); const a = T0 + (T1 - T0) * k / 3, p = clamp((t - a) / ((T1 - T0) / 3)); n.s.textContent = p > 0 ? n.v.slice(0, Math.ceil(n.v.length * p)) : n.n; n.s.style.color = p > 0 ? C.ink : '#9aa7b8'; });
  });

  // ---------- 7. owner dashboard ----------
  const s7 = page(), d0 = E.land - .32, HB = 104, head = el(s7, 'r', `<img src="../${CONFIG.logo}" style="width:70px;height:70px;margin:-6px"><span>${B.name}</span>`, `width:${W}px;height:${HB}px;padding:0 40px;gap:20px;font-size:32px;font-weight:600;background:#fff;border-bottom:2px solid ${C.line}`);
  const bell = el(s7, '', ICON(I.bell, 44, 1.8, C.ink)), badge = el(s7, 'c', '', 'width:36px;height:36px;border-radius:18px;background:#d1303f;color:#fff;font-size:21px;font-weight:700'), ttl = el(s7, '', `<div style="font-size:44px;font-weight:600;letter-spacing:-.025em;line-height:1.1">${K.day}</div><div class="mut" style="font-size:26px;margin-top:4px"></div>`), cnt = ttl.children[1];
  const AH = tall ? 118 : 98, AG = 14, ax = 170, aw = W - ax - 40, a0 = 250, rows7 = CONFIG.agenda, idx = rows7.filter(r => r.time < K.time).length;
  const appt = (n, sv, st) => `<div class="a" style="left:0;top:0;width:8px;height:100%;background:${st ? C.electric : '#b9cfe6'}"></div><div class="a" style="left:34px;top:50%;transform:translateY(-50%)"><div style="font-size:30px;font-weight:600;line-height:1.2">${n}</div><div class="mut" style="font-size:24px">${sv}</div></div><div class="a r" style="left:auto;right:24px;top:50%;transform:translateY(-50%);gap:8px;height:46px;padding:0 18px;border-radius:23px;background:${C.greenSoft};color:${C.green};font-size:22px;font-weight:600">${ICON(I.check, 22, 2.6)}Confirmed</div>`;
  const ag = rows7.map(r => ({ c: el(s7, 'card', appt(r.name, r.service), 'overflow:hidden'), t: el(s7, '', r.time, 'font-size:29px;font-weight:600') })), newT = el(s7, '', K.time, `font-size:29px;font-weight:700;color:${C.blue}`);
  on(t => {
    const o = t > d0 && t < E.logo + .1 ? 1 : 0, i = seg(t, d0, d0 + .25), l = seg(t, E.land - .12, E.land + .18, Ease.page); put(s7, { o: o * i }); put(head, {});
    const ring = Math.sin((t - E.land) * 34) * Math.exp(-Math.max(0, t - E.land) * 6) * (t > E.land ? 11 : 0); put(bell, { x: W - 104, y: 30 }); bell.style.transformOrigin = '22px 4px'; bell.style.transform += ` rotate(${ring}deg)`;
    const z = 1 + .35 * pulse(t, E.land, E.land + .1, E.land + .12, E.land + .4); put(badge, { x: W - 78 - 18 * (z - 1), y: 18 - 18 * (z - 1), s: z }); badge.textContent = t >= E.land + .03 ? 4 : 3;
    put(ttl, { x: 40, y: 130 }); cnt.textContent = `${CONFIG.agendaCount + (t >= E.land + .03 ? 1 : 0)} appointments`;
    ag.forEach((r, k) => { const y = a0 + (k + (k >= idx ? l : 0)) * (AH + AG); put(r.c, { x: ax, y, w: aw, h: AH }); put(r.t, { x: 40, y: y + AH / 2 - 18 }); });
    put(newT, { x: 40 - 20 * (1 - l), y: a0 + idx * (AH + AG) + AH / 2 - 18, o: l });
  });

  // ---------- travelling objects ----------
  const hero = S.map(v => { const d = el(view, '', '', 'border-radius:22px;background:#fff'); return { d, n: el(d, '', v.name, 'font-size:30px;font-weight:600;line-height:1'), u: el(d, 'mut', v.duration, 'font-size:30px;line-height:1'), p: el(d, '', v.price, 'font-size:30px;font-weight:600;line-height:1'), k: el(d, 'c', ICON(I.check, 30, 2.4), `width:52px;height:52px;border-radius:50%;background:${C.greenSoft};color:${C.green}`), pw: 0 }; });
  on(t => S.forEach((_, i) => {
    const h = hero[i]; if (!h.pw) h.pw = h.p.offsetWidth; const st = i * .035;
    // n* name, u* duration (with its own scale), e = right inset of the price
    const doc = { x: docR.x, y: docR.y + rowY(i) * ps, w: PA.w * ps, h: 90 * ps, nx: 40 * ps, ny: 9 * ps, ns: 31 / 30 * ps, ux: 40 * ps, uy: 56 * ps, us: 23 / 30 * ps, e: 40 * ps, bg: 0 };
    const tab = { x: tb.x, y: tb.y + i * (tb.h + 14), w: tb.w, h: tb.h, nx: 28, ny: tb.h / 2 - 16, ns: 1.07, ux: 420, uy: tb.h / 2 - 14, us: .93, e: 28, bg: 1 };
    const web = { x: 40, y: ay + i * (PR + pg), w: 540, h: PR, nx: 26, ny: PR / 2 - 27, ns: .97, ux: 26, uy: PR / 2 + 9, us: .72, e: 26, bg: 1 };
    const mob = { x: px, y: stepY(i), w: pw, h: RH, nx: 26, ny: RH / 2 - 27, ns: .97, ux: 26, uy: RH / 2 + 9, us: .72, e: 26, bg: 1 };
    const pick = i === K.service, go = pick ? seg(t, s + .08, s + .36, Ease.page) : 0, sel1 = { ...mob, y: stepY(0), nx: 92, ny: RH / 2 - 15, ux: 92, e: 26 };
    let R = mix(doc, tab, seg(t, E.rows + .02 + st, E.rows + .5 + st, Ease.page)); R = mix(R, web, seg(t, E.publish + .08 + st, E.publish + .56 + st, Ease.page)); R = mix(R, mob, ph(t)); R = mix(R, sel1, go);
    const o = t >= E.rows && t < E.land ? (pick ? 1 - seg(t, E.confirm + .24, E.land - .36) : 1 - seg(t, s + .02, s + .12)) : 0, z = pick ? press(t, s) : 1;
    put(h.d, { x: R.x + R.w * (1 - z) / 2, y: R.y + R.h * (1 - z) / 2, w: R.w, h: R.h, s: z, o }); h.d.style.background = `rgba(255,255,255,${R.bg})`; h.d.style.boxShadow = `0 2px 14px rgba(23,52,95,${.09 * R.bg}),0 0 0 ${pick ? 3 * pulse(t, s, s + .08, s + .2, s + .4) : 1.5 * R.bg}px ${pick && t > s - .01 ? C.blue : 'rgba(23,52,95,.05)'}`;
    put(h.n, { x: R.nx, y: R.ny, s: R.ns }); put(h.u, { x: R.ux, y: R.uy, s: R.us, o: 1 - go }); put(h.p, { x: R.w - R.e - h.pw * R.ns, y: lerp(R.ny, R.h / 2 - 15, seg(t, E.publish, E.publish + .5)), s: R.ns }); put(h.k, { x: 20, y: R.h / 2 - 26, o: go });
  }));

  // confirm button -> confirmed -> the appointment in the agenda
  const bR = { x: px, y: stepY(2) + detH + 16, w: pw, h: tall ? 92 : 80 }, job = el(view, '', '', 'overflow:hidden;box-shadow:0 14px 40px rgba(28,109,192,.24)'), j1 = el(job, 'c', 'Confirm booking', 'width:100%;height:100%;color:#fff;font-size:30px;font-weight:600'), j2 = el(job, 'c', ICON(I.check, 34, 2.6) + '<span>Booking confirmed</span>', 'width:100%;height:100%;color:#fff;font-size:30px;font-weight:600;gap:14px'), j3 = el(job, '', appt(K.name, S[K.service].name, 1), 'width:100%;height:100%');
  on(t => {
    const i = seg(t, E.slot + .22, E.slot + .52, Ease.out), c = seg(t, E.confirm + .03, E.confirm + .15), m = seg(t, E.land - .38, E.land + .06, Ease.page), f = seg(t, E.land - .28, E.land - .06), z = press(t, E.confirm) + .03 * pulse(t, E.land, E.land + .1, E.land + .1, E.land + .45);
    const R = mix({ ...bR, y: bR.y + 50 * (1 - i) }, { x: ax, y: a0 + idx * (AH + AG), w: aw, h: AH }, m); put(job, { ...R, x: R.x + R.w * (1 - z) / 2, y: R.y + R.h * (1 - z) / 2, s: z, o: t > p0 && t < E.logo + .15 ? i : 0, r: 22 });
    const bl = [28, 109, 192], gr = [20, 128, 74]; job.style.background = `rgb(${bl.map((v, k) => lerp(lerp(v, gr[k], c), [255, 255, 255][k], f)).join()})`; job.style.boxShadow = `0 14px 40px rgba(28,109,192,${.2 + .14 * f}),0 0 0 ${3 * f}px ${C.electric}`;
    put(j1, { o: 1 - c }); put(j2, { o: c * (1 - f) }); put(j3, { o: f });
  });
  const toast = el(view, 'r', `<span class="c" style="width:58px;height:58px;border-radius:18px;background:${C.electric}">${ICON(I.bell, 32, 2, '#fff')}</span><div><div style="font-size:26px;font-weight:600;line-height:1.25">New booking</div><div style="font-size:21px;color:#b9bec8">${S[K.service].name} · ${K.day.toLowerCase()} at ${K.time}</div></div>`, `background:${C.graphite};color:#fff;border-radius:26px;width:420px;height:98px;padding:0 20px;gap:18px;box-shadow:0 18px 44px rgba(27,29,33,.28)`);
  on(t => { const p = seg(t, E.land + .04, E.land + .42, Ease.out); put(toast, { x: W - 460, y: 122 - 60 * (1 - p), o: t < E.logo + .1 ? p : 0 }); });

  // share sheet, then the link itself flies into the customer's address bar
  const veil = el(view, '', '', `width:${W}px;height:${H}px;background:${C.graphite}`), sheetH = 372, sheet = el(view, '', `<div style="font-size:34px;font-weight:600;text-align:center;margin-top:34px;color:#fff">Share your link</div>`, `width:680px;height:${sheetH + 60}px;background:${C.graphite};border-radius:38px 38px 0 0`);
  const dst = [['Instagram', I.photo], ['WhatsApp', I.chat], ['QR code', I.qr]].map(([n, ic], k) => el(sheet, '', `<div class="c" style="width:120px;height:120px;border-radius:36px;background:${C.graphite2};color:#fff;margin:0 auto 14px">${ICON(ic, 56, 1.7)}</div><div style="font-size:26px;font-weight:500;color:#e9ebef">${n}</div>`, `width:200px;text-align:center;left:${40 + k * 200}px;top:112px`));
  const pill = el(stage, 'c', ICON(I.link, 30, 2.2) + `<span>${B.url}</span>`, `gap:14px;border-radius:40px;background:${C.blue};color:#fff;font-size:30px;font-weight:600;width:560px;height:80px;box-shadow:0 18px 50px rgba(28,109,192,.4)`), dc = k => ({ x: L.browser.x + 140 + 40 + k * 200 + 100, y: L.browser.y + L.browser.h - sheetH + 172 });
  on(t => {
    const i = seg(t, E.share + .04, E.share + .42, Ease.out) * (1 - seg(t, E.link + .03, E.link + .2)); put(veil, { o: t > E.share && t < E.link + .4 ? .28 * i : 0 }); put(sheet, { x: 140, y: H - sheetH * i, o: t > E.share && t < E.link + .2 ? 1 : 0 });
    dst.forEach((d, k) => { const z = k === 1 ? press(t, E.link) : 1, hv = k === 1 ? seg(t, E.link - .2, E.link - .04) : 0; put(d, { x: 100 * (1 - z), y: 60 * (1 - z), s: z }); d.children[0].style.background = hv > .5 ? C.blue : C.graphite2; });
    const a = seg(t, E.link + .02, E.link + .2, Ease.out), b = seg(t, E.link + .16, E.link + .56, Ease.page), P = mix({ x: dc(1).x, y: dc(1).y, s: .3 }, { x: 540, y: L.browser.y + L.browser.h * .42, s: 1.12 }, a), Q1 = mix(P, { x: 540, y: L.phone.y + 32, s: .68 }, b);
    put(pill, { x: Q1.x - 280 * Q1.s, y: Q1.y - 40 * Q1.s, s: Q1.s, o: t > E.link ? a * (1 - seg(t, E.link + .5, E.link + .62)) : 0 });
  });

  // ---------- pointer ----------
  const cur = el(stage, '', `<svg width="54" height="64" viewBox="0 0 27 32" style="filter:drop-shadow(0 5px 8px rgba(27,29,33,.3))"><path d="M3 2v22.500l6-5.300 3.700 8.800 4.300-1.800-3.700-8.700h8.200z" fill="${C.graphite}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`), dot = el(stage, '', '', 'width:64px;height:64px;border-radius:50%;background:rgba(27,29,33,.2);border:3px solid rgba(27,29,33,.4)');
  const V = (x, y) => [L.browser.x + x, L.browser.y + CH + y], M = (x, y) => [L.phone.x + x, L.phone.y + CH + y], g0 = [desk.x + 100, desk.y + 40], g1 = [hold.x + 100, hold.y + 40];
  const keys = [[E.click - .62, V(W * .82, H * .95)], [E.click - .1, V(470, 262)], [E.click + .45, V(470, 262)], [E.select - .7, V(480, H * .9)], [E.select - .1, V(tx(sel) + tw * .62, ty + th * .66)], [E.select + .4, V(tx(sel) + tw * .62, ty + th * .66)], [grab - .06, g0], [E.drop - .06, g1], [E.drop + .3, g1], [E.rows + .1, V(W * .7, H * .95)], [E.publish - .4, V(W * .7, H * .95)], [E.publish - .08, V(pubR.x + 210, pubR.y + 48)], [E.publish + .35, V(pubR.x + 210, pubR.y + 48)], [E.share - .08, V(790, hcA.y + (tall ? 90 : 0) + 500)], [E.share + .2, V(790, hcA.y + (tall ? 90 : 0) + 500)], [E.link - .08, [dc(1).x + 10, dc(1).y + 14]]];
  const taps = [[E.service, M(PW * .6, stepY(0) + RH / 2)], [dayT, M(px + 24 + 1.5 * cw + 12, stepY(1) + 84 + CH2 / 2)], [E.slot, M(px + 24 + (tpick % 3 + .5) * (sw + 14), stepY(1) + 84 + CH2 + 18 + SH / 2)], [E.confirm, M(PW / 2, bR.y + bR.h / 2)]];
  on(t => {
    const p = track(t, keys), arc = t > grab && t < E.drop ? -Math.sin(seg(t, grab + .06, E.drop - .06, Ease.io) * Math.PI) * 60 : 0, pp = t > grab && t < E.drop - .05 ? paperAt(t) : null, hid = seg(t, E.drop + .15, E.drop + .35) * (1 - seg(t, E.publish - .5, E.publish - .35));
    const cl = [E.click, E.select, E.publish, E.share, E.link].reduce((a, k) => a * (1 - 3 * (1 - press(t, k))), 1), z = cl * (pp ? .92 : 1);
    put(cur, { x: pp ? pp.x + 100 : p[0], y: pp ? pp.y + 40 : p[1], s: z, o: seg(t, E.click - .62, E.click - .45) * (1 - hid) * (1 - seg(t, E.link + .05, E.link + .18)) });
    let o = 0, q1 = taps[0][1], sc = 1; for (const [k, xy] of taps) if (t > k - .16 && t < k + .24) { q1 = xy; o = pulse(t, k - .14, k - .02, k + .05, k + .22); sc = 1.25 - .35 * seg(t, k - .14, k) + .5 * seg(t, k, k + .24, Ease.out); }
    put(dot, { x: q1[0] - 32 * sc, y: q1[1] - 32 * sc, s: sc, o });
  });
  return t => out.forEach(f => f(t));
}
