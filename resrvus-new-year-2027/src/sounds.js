// Light sound effects only, no music.
const fs = require('fs'), path = require('path'), C = require('../config.js'), E = C.events, SR = 48000, N = SR * C.duration, b = [new Float32Array(N), new Float32Array(N)], TAU = Math.PI * 2;
let sd = 5; const rn = () => ((sd = sd * 16807 % 2147483647) / 2147483647) * 2 - 1;
const add = (t, len, pan, f) => { const s = Math.round(t * SR), l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4); for (let i = 0; i < len * SR && s + i < N; i++) { const x = i / SR, v = f(x) * Math.min(1, x / .002) * Math.min(1, (len - x) / .02); b[0][s + i] += v * l; b[1][s + i] += v * r; } };
const tone = (t, m, g, dec, pan = 0, len = 1) => { const f = 440 * 2 ** ((m - 69) / 12); add(t, len, pan, x => g * (Math.sin(TAU * f * x) + .25 * Math.sin(TAU * 2.01 * f * x) * Math.exp(-x * 9)) * Math.exp(-x * dec)); };
const tick = (t, g, pan = 0) => { let a = 0, c = 0; add(t, .03, pan, x => { a += .8 * (rn() - a); c += .3 * (a - c); return g * (a - c) * Math.exp(-x * 170); }); };
const whoosh = (t, len, g) => { let a = 0, c = 0; add(t, len, 0, x => { const u = x / len; a += (.03 + .3 * Math.sin(Math.PI * u)) * (rn() - a); c += .03 * (a - c); return g * (a - c) * Math.sin(Math.PI * u) ** 2; }); };
const thump = (t, g) => { let p = 0; add(t, .5, 0, x => { p += (44 + 80 * Math.exp(-x * 26)) / SR; return g * Math.sin(TAU * p) * Math.exp(-x * 8); }); };
for (let i = 0; i < 12; i++) tick(.1 + i * .035, .16, rn() * .5); [.5, 1, 1.5].forEach((t, i) => tick(t, .5 + i * .1));
thump(E.midnight, .55); whoosh(E.midnight, .7, .9); thump(E.seven, .5); [72, 76, 79, 84].forEach((m, i) => tone(E.seven + i * .05, m, .1, 3.5, (i - 1.5) / 3));
whoosh(E.month, .75, .8); C.counts.forEach((_, i) => tone(E.fill + i * .058, 72 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 16), .05, 16, (i % 7 - 3) / 5, .3));
[83, 90].forEach((m, i) => tone(E.fill + .04 + i * .1, m, .13, 7, .3)); whoosh(E.merge, .6, .8); thump(E.logo, .6); [67, 72, 76, 79, 84].forEach((m, i) => tone(E.logo + i * .03, m, .09, 2.2, (i - 2) / 3, 2));
const d = Buffer.alloc(44 + N * 4); d.write('RIFF', 0); d.writeUInt32LE(36 + N * 4, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(2, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) d.writeInt16LE(Math.round(Math.tanh(b[c][i]) * 32767 * .8), 44 + i * 4 + c * 2); fs.writeFileSync(path.join(__dirname, '../assets/sounds.wav'), d);
