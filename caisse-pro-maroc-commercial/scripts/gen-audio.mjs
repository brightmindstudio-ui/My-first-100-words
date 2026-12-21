// Generates the music bed and sound effects locally (no external service).
// Usage: node scripts/gen-audio.mjs [durationSeconds]
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const OUT = path.resolve("public/assets/audio");
fs.mkdirSync(OUT, { recursive: true });

function writeWav(file, L, R = L) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  let peak = 1e-9;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.89 / peak; // normalize to about -1 dBFS; levels are set in Remotion
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(path.join(OUT, file), buf);
  console.log("wrote", file, (n / SR).toFixed(2) + "s");
}

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// Simple stereo feedback-delay reverb
function reverb(L, R, mix = 0.3) {
  const taps = [[0.0297, 0.0371], [0.0411, 0.0437], [0.0533, 0.0479], [0.0677, 0.0613]];
  const outL = Float32Array.from(L), outR = Float32Array.from(R);
  for (const [tl, tr] of taps) {
    const dl = Math.floor(tl * SR * 3), dr = Math.floor(tr * SR * 3);
    const fb = 0.55;
    const bl = new Float32Array(L.length), br = new Float32Array(L.length);
    for (let i = 0; i < L.length; i++) {
      bl[i] = L[i] + (i >= dl ? bl[i - dl] * fb : 0);
      br[i] = R[i] + (i >= dr ? br[i - dr] * fb : 0);
      outL[i] += bl[i] * mix * 0.25;
      outR[i] += br[i] * mix * 0.25;
    }
  }
  return [outL, outR];
}

function lowpass(x, cutoff) {
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
  let y = 0;
  const o = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); o[i] = y; }
  return o;
}

// ---------- MUSIC BED ----------
function music(dur, name = "music.wav") {
  const n = Math.floor(dur * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  const bar = 2.4; // 100 bpm, 4/4
  const chords = [
    [53, 57, 60, 64], // Fmaj7
    [48, 55, 62, 64], // Cadd9
    [43, 50, 59, 64], // G6
    [45, 52, 55, 60], // Am7
  ];
  const chordLen = bar * 2;
  // Pad
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const ci = Math.floor(t / chordLen) % chords.length;
    const local = t % chordLen;
    const env = Math.min(1, local / 1.2) * Math.min(1, (chordLen - local) / 0.6 + 0.35);
    let l = 0, r = 0;
    for (const m of chords[ci]) {
      const f = midi(m);
      l += Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2.003 * t);
      r += Math.sin(2 * Math.PI * f * 1.002 * t) + 0.25 * Math.sin(2 * Math.PI * f * 1.997 * t);
    }
    L[i] += l * env * 0.05;
    R[i] += r * env * 0.05;
  }
  // Pluck arpeggio on 8th notes
  const eighth = bar / 8;
  const pattern = [0, 2, 1, 3, 2, 1, 3, 2];
  for (let k = 0; k * eighth < dur; k++) {
    const t0 = k * eighth;
    if (t0 < 2.4) continue; // enters after intro
    const ci = Math.floor(t0 / chordLen) % chords.length;
    const m = chords[ci][pattern[k % 8]] + 12;
    const f = midi(m);
    const pan = (k % 2 ? 0.35 : -0.35);
    const len = Math.floor(0.9 * SR);
    const s0 = Math.floor(t0 * SR);
    for (let j = 0; j < len && s0 + j < n; j++) {
      const t = j / SR;
      const e = Math.exp(-t * 6) * Math.min(1, t * 400);
      const v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 14)) * e * 0.06;
      L[s0 + j] += v * (1 - pan);
      R[s0 + j] += v * (1 + pan);
    }
  }
  // Soft pulse: sub kick on beats 1 & 3, shaker on off-beats (after 10s)
  const beat = bar / 4;
  for (let k = 0; k * beat < dur; k++) {
    const t0 = k * beat;
    if (t0 < 9.6 || t0 > dur - 6) continue;
    const s0 = Math.floor(t0 * SR);
    if (k % 2 === 0) {
      for (let j = 0; j < 0.35 * SR && s0 + j < n; j++) {
        const t = j / SR;
        const f = 50 + 70 * Math.exp(-t * 30);
        const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * 0.22;
        L[s0 + j] += v; R[s0 + j] += v;
      }
    }
    const s1 = Math.floor((t0 + beat / 2) * SR);
    for (let j = 0; j < 0.06 * SR && s1 + j < n; j++) {
      const t = j / SR;
      const v = rnd() * Math.exp(-t * 70) * 0.03;
      L[s1 + j] += v * 0.8; R[s1 + j] += v;
    }
  }
  let [oL, oR] = reverb(L, R, 0.35);
  // master fades
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = Math.min(1, t / 2) * Math.min(1, (dur - t) / 3);
    oL[i] *= f; oR[i] *= f;
  }
  writeWav(name, oL, oR);
}

// ---------- SFX ----------
function tone(freqs, dur, decay, gain = 1, start = []) {
  const n = Math.floor(dur * SR);
  const o = new Float32Array(n);
  freqs.forEach((f, idx) => {
    const s0 = Math.floor((start[idx] ?? 0) * SR);
    for (let i = s0; i < n; i++) {
      const t = (i - s0) / SR;
      o[i] += (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(4 * Math.PI * f * t)) * Math.exp(-t * decay) * Math.min(1, t * 600) * gain;
    }
  });
  return o;
}
function stereo(x, mix = 0.25) { return reverb(x, Float32Array.from(x), mix); }

function sfx() {
  // notification ping
  writeWav("ping.wav", ...stereo(tone([1318.5, 1760], 1.2, 7, 0.5, [0, 0.09]), 0.3));
  // UI click
  writeWav("click.wav", ...stereo(tone([2200, 3300], 0.15, 60, 0.5), 0.1));
  // success chime (ascending)
  writeWav("success.wav", ...stereo(tone([1046.5, 1318.5, 1568], 1.4, 5, 0.4, [0, 0.08, 0.16]), 0.35));
  // whoosh: filtered noise with swelling envelope and sweeping cutoff
  {
    const dur = 0.8, n = Math.floor(dur * SR);
    const L = new Float32Array(n), R = new Float32Array(n);
    let yl = 0, yr = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / dur;
      const env = Math.sin(Math.PI * Math.pow(p, 0.7)) ** 2;
      const cutoff = 300 + 5000 * env;
      const a = 1 - Math.exp((-2 * Math.PI * cutoff) / SR);
      yl += a * (rnd() - yl); yr += a * (rnd() - yr);
      L[i] = yl * env * (1 - p * 0.6); R[i] = yr * env * (0.4 + p * 0.6);
    }
    writeWav("whoosh.wav", L, R);
  }
  // reveal shimmer for logo
  {
    const base = tone([523.25, 783.99, 1046.5, 1567.98, 2093], 3.5, 1.4, 0.3, [0, 0.05, 0.1, 0.15, 0.2]);
    const n = base.length;
    const sub = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; sub[i] = Math.sin(2 * Math.PI * (45 + 40 * Math.exp(-t * 6)) * t) * Math.exp(-t * 2.5) * 0.5; }
    const nz = lowpass(Float32Array.from({ length: n }, (_, i) => rnd() * Math.exp(-(i / SR) * 3) * 0.15), 3000);
    const mix = base.map((v, i) => v + sub[i] + nz[i]);
    writeWav("reveal.wav", ...stereo(mix, 0.5));
  }
}

// ---------- SFX for the "day" film ----------
function daySfx() {
  // clock tick: tiny wooden click + bright ping
  {
    const n = Math.floor(0.25 * SR), o = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      o[i] = rnd() * Math.exp(-t * 380) * 0.6 + Math.sin(2 * Math.PI * 3150 * t) * Math.exp(-t * 90) * 0.35 + Math.sin(2 * Math.PI * 1180 * t) * Math.exp(-t * 60) * 0.25;
    }
    writeWav("tick.wav", ...stereo(o, 0.12));
  }
  // rewind: tape-style sweep down + reversed swell
  {
    const dur = 1.9, n = Math.floor(dur * SR);
    const L = new Float32Array(n), R = new Float32Array(n);
    let ph = 0, yl = 0, yr = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / dur;
      const env = Math.pow(Math.sin(Math.PI * p), 0.8);
      const f = 1400 * Math.pow(0.12, p) + 90;
      ph += (2 * Math.PI * f) / SR;
      const warble = Math.sin(ph) * 0.35 + Math.sin(ph * 2.01) * 0.15 + Math.sin(ph * 0.5) * 0.2;
      const a = 1 - Math.exp((-2 * Math.PI * (600 + 5000 * (1 - p))) / SR);
      yl += a * (rnd() - yl); yr += a * (rnd() - yr);
      const tick = Math.sin(2 * Math.PI * (18 - 14 * p) * t) > 0.97 ? 0.5 : 0; // ratchet clicks slowing down
      L[i] = (warble + yl * 0.6 + tick) * env; R[i] = (warble + yr * 0.6 + tick) * env;
    }
    writeWav("rewind.wav", ...reverb(L, R, 0.3));
  }
  // riser: tension before 13:00
  {
    const dur = 3.2, n = Math.floor(dur * SR);
    const o = new Float32Array(n);
    let ph1 = 0, ph2 = 0, y = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, p = t / dur;
      ph1 += (2 * Math.PI * (110 + 330 * p * p)) / SR;
      ph2 += (2 * Math.PI * (111.5 + 336 * p * p)) / SR;
      const a = 1 - Math.exp((-2 * Math.PI * (300 + 6000 * p * p)) / SR);
      y += a * (rnd() - y);
      const env = Math.pow(p, 1.6) * (p > 0.97 ? (1 - p) / 0.03 : 1);
      o[i] = (Math.sin(ph1) * 0.4 + Math.sin(ph2) * 0.4 + y * 0.5) * env;
    }
    writeWav("riser.wav", ...stereo(o, 0.4));
  }
}

const dur = Number(process.argv[2] ?? 68);
const name = process.argv[3] ?? "music.wav";
music(dur, name);
sfx();
daySfx();
