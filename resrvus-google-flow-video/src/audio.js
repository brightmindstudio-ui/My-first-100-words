// Writes an original 15 s track (128 BPM, 8 bars) and a separate stem of interface sounds. No samples used.
const fs = require('fs'), path = require('path');
const C = require('../config.js'), ROOT = path.join(__dirname, '..');
const SR = 48000, N = SR * C.duration, B = 60 / 128, TAU = Math.PI * 2;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const music = bus(), send = bus(), sfx = bus(), duck = new Float32Array(N).fill(1);
const hz = m => 440 * 2 ** ((m - 69) / 12);
function add(b, t, len, pan, f) {
  const s = Math.round(t * SR), l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < len * SR && s + i < N; i++) if (s + i >= 0) { const v = f(i / SR, i); b[0][s + i] += v * l; b[1][s + i] += v * r; }
}
const edge = (x, len, a = .004, d = .02) => Math.min(1, x / a) * Math.min(1, (len - x) / d);
function kick(t, g = .85) {
  let ph = 0; add(music, t, .34, 0, x => { ph += (46 + 130 * Math.exp(-x * 38)) / SR; return g * 1.35 * Math.sin(TAU * ph) * Math.exp(-x * 11) * edge(x, .34, .001); });
  const s = Math.round(t * SR); for (let i = 0; i < .3 * SR && s + i < N; i++) duck[s + i] = Math.min(duck[s + i], .35 + .65 * (i / (.3 * SR)));
}
function noise(b, t, len, g, dec, lp, hp, pan = 0) {
  let a = 0, c = 0; add(b, t, len, pan, x => { const n = rnd(); a += lp * (n - a); c += hp * (a - c); return g * (a - c) * Math.exp(-x * dec) * edge(x, len, .001); });
}
const clap = (t, g = .5) => [0, .011, .022].forEach((d, i) => noise(music, t + d, .2, g * (i === 2 ? 1 : .5), i === 2 ? 20 : 90, .5, .12, .1));
const hat = (t, g) => noise(music, t, .06, g, 70, .95, .6, .25);
function bass(t, m, len, g = .34) { const f = hz(m); add(music, t, len, 0, x => g * duck[Math.min(N - 1, Math.round((t + x) * SR))] * Math.tanh(1.8 * Math.sin(TAU * f * x) + .4 * Math.sin(2 * TAU * f * x)) * edge(x, len, .006, .04)); }
function pluck(t, m, g = .16, pan = 0, dec = 7, wet = .5) {
  const f = hz(m), fn = x => g * (Math.sin(TAU * f * x + 1.6 * Math.exp(-x * 16) * Math.sin(TAU * 2 * f * x)) + .22 * Math.sin(TAU * 3 * f * x) * Math.exp(-x * 14)) * Math.exp(-x * dec) * edge(x, .9, .002, .1);
  add(music, t, .9, pan, fn); add(send, t, .9, -pan, x => wet * fn(x));
}
function pad(t, ms, len, g = .05) {
  ms.forEach((m, k) => [-.06, .07].forEach((dt, j) => { const f = hz(m + dt); let y = 0;
    const fn = x => { const s = 2 * ((f * x + k * .31) % 1) - 1; y += .05 * (s - y); return g * 1.7 * y * edge(x, len, .25, .35) * (.45 + .55 * duck[Math.min(N - 1, Math.round((t + x) * SR))]); };
    add(music, t, len, j ? .6 : -.6, fn); y = 0; add(send, t, len, j ? -.5 : .5, x => .35 * fn(x)); }));
}
function impact(t, g = 1) {
  let ph = 0; add(music, t, 1.4, 0, x => { ph += (34 + 70 * Math.exp(-x * 14)) / SR; return g * .75 * Math.sin(TAU * ph) * Math.exp(-x * 3.6) * edge(x, 1.4, .001, .2); });
  noise(music, t, 1.1, .4 * g, 5, .35, .02); noise(send, t, .5, .3 * g, 8, .5, .05);
}
function riser(t, len, g = .22) { let a = 0, c = 0; add(music, t, len, 0, x => { const u = x / len, n = rnd(), k = .03 + .6 * u * u; a += k * (n - a); c += .05 * (a - c); return g * (a - c) * u * u * edge(x, len, .01, .012); }); }

const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 66]], roots = [33, 29, 36, 31];
const bt = b => b * B;
for (let bar = 0; bar < 8; bar++) pad(bt(bar * 4), chords[bar % 4], bar === 7 ? 1.875 : 1.98, bar ? .06 : .045);
// intro: glassy plucks, first note lands with the search field
[[.5, 76], [1, 72], [1.5, 79], [2, 76], [2.5, 84], [3, 79], [3.5, 83]].forEach(([b, m], i) => pluck(bt(b), m, i ? .1 : .2, i % 2 ? .4 : -.4, 5, .8));
riser(bt(2), bt(2), .2);
const quiet = b => (b >= 13 && b < 16) || (b >= 26.5 && b < 28) || b >= 29.5;
for (let b = 4; b < 29.5; b += .5) {
  const c = chords[Math.floor(b / 4) % 4], r = roots[Math.floor(b / 4) % 4];
  if (!quiet(b)) {
    if (b % 1 === 0) kick(bt(b)); else hat(bt(b), .3);
    if (b % 2 === 1) clap(bt(b), .5);
    hat(bt(b + .25), .1); bass(bt(b + (b % 1 ? 0 : .25)), r + (b % 4 === 3.5 ? 12 : 0), b % 1 ? .2 : .1);
  }
  if (b % 1 || b >= 19) pluck(bt(b), c[(b * 2) % 4 | 0] + 12, b >= 13 && b < 16 ? .07 : .12, Math.sin(b) * .5);
}
// scan: rising sixteenth arpeggio
for (let i = 0; i < 12; i++) pluck(bt(13 + i * .25), chords[3][i % 4] + 12 + 12 * Math.floor(i / 4), .06 + i * .006, i % 2 ? .5 : -.5, 9, .7);
riser(bt(13), bt(3), .3); riser(bt(26.5), bt(1.5), .26);
impact(bt(4), 1); impact(bt(11), .6); impact(bt(16), .7); impact(bt(19), .8); impact(bt(28), .75); impact(bt(29.5), 1.15);
[57, 64, 69, 72, 76, 81].forEach((m, i) => pluck(bt(29.5), m, .15, (i - 2.5) / 3, 2.4, .9));
// short stereo echo reverb
for (let c = 0; c < 2; c++) {
  const out = new Float32Array(N), src = send[c];
  [1557, 1973, 2477, 3067].forEach((d0, k) => { const d = d0 + c * 91, buf = new Float32Array(d); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const y = buf[p]; lp += .4 * (y - lp); buf[p] = src[i] + lp * (.83 - k * .01); out[i] += y * .25; p = (p + 1) % d; } });
  for (let i = 0; i < N; i++) music[c][i] = Math.tanh((music[c][i] + .55 * out[i]) * .95);
}

// interface sounds follow the story events, so they stay in sync after the beat map moves
let E = C.events; try { E = JSON.parse(fs.readFileSync(path.join(ROOT, C.beatmap))).events; } catch (e) {}
const click = (t, g = .5) => { noise(sfx, t, .03, g, 160, .9, .3); noise(sfx, t + .055, .025, g * .5, 190, .9, .4); };
const tone = (t, m, g, dec = 9, pan = 0) => { const f = hz(m); add(sfx, t, .7, pan, x => g * Math.sin(TAU * f * x) * Math.exp(-x * dec) * edge(x, .7, .003, .1)); };
const whoosh = (t, len, g) => { let a = 0, c = 0; add(sfx, t, len, 0, x => { const u = x / len, k = .04 + .3 * Math.sin(Math.PI * u); a += k * (rnd() - a); c += .03 * (a - c); return g * (a - c) * Math.sin(Math.PI * u) ** 2; }); };
const T = C.copy.query.length, t0 = E.search + .16, t1 = E.click - .72;
for (let i = 0; i < T; i += 1) if (C.copy.query[i] !== ' ') noise(sfx, t0 + (t1 - t0) * i / T, .018, .1 + .04 * Math.abs(rnd()), 220, .8, .35, rnd() * .3);
['click', 'select', 'publish', 'link', 'service', 'slot', 'confirm'].forEach(k => click(E[k]));
whoosh(E.click + .02, .5, .9); whoosh(E.link, .5, .9); whoosh(E.land - .42, .45, .6); whoosh(E.logo - .15, .45, .5);
tone(E.drop, 50, .4, 16); tone(E.drop + .03, 74, .12, 12);
{ let ph = 0; const len = E.rows - E.scan - .1; add(sfx, E.scan + .05, len, 0, x => { ph += (600 + 900 * x / len) / SR; return .028 * Math.sin(TAU * ph) * (.6 + .4 * Math.sin(TAU * 17 * x)) * edge(x, len, .1, .1); }); }
[0, 1, 2].forEach(i => tone(E.rows + .08 + i * .09, 76 + i * 4, .1, 14, i * .3 - .3));
[0, 1].forEach(i => tone(E.confirm + .06 + i * .09, [81, 88][i], .13, 8));
[0, 1].forEach(i => tone(E.land + .05 + i * .11, [83, 90][i], .15, 6, .3));

function wav(file, b, gain) {
  const d = Buffer.alloc(44 + N * 4); d.write('RIFF', 0); d.writeUInt32LE(36 + N * 4, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(2, 22);
  d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) { const f = Math.min(1, (N - i) / (.25 * SR)); d.writeInt16LE(Math.max(-1, Math.min(1, b[c][i] * gain * f)) * 32767 | 0, 44 + i * 4 + c * 2); }
  fs.writeFileSync(path.join(ROOT, file), d); console.log('wrote', file);
}
wav(C.audio.track, music, .85); wav(C.audio.sfx, sfx, 1);
