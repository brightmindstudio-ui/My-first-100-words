// Listens to the chosen audio, finds its hits, and moves every story event onto the nearest strong one.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const C = require('../config.js'), ROOT = path.join(__dirname, '..');
const src = C.audio.song ? path.join('assets/audio', C.audio.song) : C.audio.track, SR = 22050, HOP = 220;
const raw = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(C.audio.song ? C.audio.offset : 0), '-t', String(C.duration), '-i', path.join(ROOT, src), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), F = Math.floor(x.length / HOP);
if (x.length / SR < C.duration - .1) console.warn(`Audio segment is only ${(x.length / SR).toFixed(2)} s; the film is ${C.duration} s.`);
let lp = 0; const low = new Float32Array(F), all = new Float32Array(F);
for (let f = 0; f < F; f++) for (let i = 0; i < HOP; i++) { const v = x[f * HOP + i]; lp += .04 * (v - lp); low[f] += lp * lp; all[f] += v * v; }
const nov = new Float32Array(F), L = e => Math.log(1e-3 + e);
for (let f = 2; f < F; f++) nov[f] = Math.max(0, L(low[f]) - L(low[f - 2])) + Math.max(0, L(all[f]) - L(all[f - 2]));
const max = Math.max(...nov), onsets = [];
for (let f = 2; f < F - 2; f++) if (nov[f] > .12 * max && nov[f] >= nov[f - 1] && nov[f] > nov[f + 1] && nov[f] >= nov[f - 2] && nov[f] > nov[f + 2]) {
  let e = 0; for (let k = f; k < Math.min(F, f + 12); k++) e += low[k] + .5 * all[k];
  const o = { time: +((f - 1) * HOP / SR).toFixed(3), strength: Math.sqrt(e) * (nov[f] / max) ** .5 }, p = onsets[onsets.length - 1];
  if (p && o.time - p.time < .06) { if (o.strength > p.strength) p.strength = o.strength; } else onsets.push(o);
}
const sm = Math.max(...onsets.map(o => o.strength)); onsets.forEach(o => o.strength = +(o.strength / sm).toFixed(3));
let bpm = 0, best = -1; for (let b = 80; b <= 160; b += .5) { const lag = 60 / b * SR / HOP; let s = 0; for (let f = 0; f + 4 * lag + 1 < F; f++) for (const m of [1, 2, 4]) s += nov[f] * Math.max(nov[Math.floor(f + m * lag)], nov[Math.ceil(f + m * lag)]) / (F - m * lag); if (s > best) { best = s; bpm = b; } }
const gap = { click: 1.3, select: .9, drop: 1.4, scan: .6, rows: 1.1, publish: 1, share: .65, link: .55, service: .5, slot: .38, confirm: .5, land: .5, logo: .55 };
const events = {}, moved = {}; let prev = -1;
for (const [k, s] of Object.entries(C.events)) {
  const want = s * C.duration / 15, min = prev + (gap[k] || 0), cap = k === 'logo' ? C.duration - 1 : Infinity; let pick = null, score = .02;
  for (const o of onsets) { const d = o.time - want; if (Math.abs(d) > .24 || o.time < min || o.time > cap) continue; const v = (o.strength + .1) * Math.exp(-d * d / .012); if (v > score) { score = v; pick = o; } }
  events[k] = +Math.min(cap, Math.max(min, pick ? pick.time : want)).toFixed(3); moved[k] = +(events[k] - want).toFixed(3); prev = events[k];
}
fs.writeFileSync(path.join(ROOT, C.beatmap), JSON.stringify({ note: 'Edit "events" by hand to retime the film, then render again. "npm run beatmap" rebuilds this file from the audio.', audio: src, offset: C.audio.song ? C.audio.offset : 0, duration: C.duration, bpmEstimate: bpm, events, shiftFromPlan: moved, onsets }, null, 1));
console.log(src, '| bpm ~', bpm, '|', onsets.length, 'hits'); console.table(Object.keys(events).map(k => ({ event: k, time: events[k], shift: moved[k] })));
