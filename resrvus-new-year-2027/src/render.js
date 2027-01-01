// node src/render.js --format square|vertical [--at 1,2.5 --out dir] [--workers n] [--keep]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { chromium } = require('playwright'), C = require('../config.js'), ROOT = path.join(__dirname, '..'), E = C.events;
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, f = arg('format', 'square'), L = C.formats[f], tmp = path.join(ROOT, 'render/.tmp-' + f), ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { cwd: ROOT, stdio: 'inherit' });
const blur = [[E.midnight, E.seven + .1], [E.month, E.month + .7], [E.merge, E.logo + .05]], SUB = 8;
const open = async b => { const p = await b.newPage({ viewport: { width: L.width, height: L.height } }); p.on('pageerror', e => { console.error(e); process.exit(1); }); p.on('requestfailed', r => { console.error('missing', r.url()); process.exit(1); }); await p.goto('file://' + path.join(__dirname, 'index.html')); await p.evaluate(f => init(f), f); return p; }, shot = async (p, t, file) => { await p.evaluate(t => renderFrame(t), t); await p.screenshot({ path: file }); };
(async () => {
  const b = await chromium.launch();
  if (arg('at')) { const d = path.resolve(arg('out', path.join(ROOT, 'qa'))); fs.mkdirSync(d, { recursive: true }); const p = await open(b); for (const t of arg('at').split(',')) await shot(p, +t, path.join(d, `${f}-${(+t).toFixed(2).padStart(5, '0')}.png`)); return b.close(); }
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); const n = C.fps * C.duration; let next = 0;
  await Promise.all(Array.from({ length: +arg('workers', 4) }, async () => { const p = await open(b); for (let i; (i = next++) < n;) { const t = i / C.fps, file = path.join(tmp, `f${String(i).padStart(4, '0')}.png`);
    if (blur.some(([a, z]) => t >= a && t <= z)) { const d = path.join(tmp, 's' + i); fs.mkdirSync(d); for (let k = 0; k < SUB; k++) await shot(p, t + k / SUB * .5 / C.fps, path.join(d, k + '.png')); ff(['-i', path.join(d, '%d.png'), '-vf', `format=gbrp,tmix=frames=${SUB},select=eq(n\\,${SUB - 1})`, '-frames:v', '1', '-pix_fmt', 'rgb24', file]); fs.rmSync(d, { recursive: true }); } else await shot(p, t, file); } }));
  await b.close(); const out = `render/resrvus-new-year-2027-${f}.mp4`;
  ff(['-framerate', String(C.fps), '-i', path.join(tmp, 'f%04d.png'), '-i', 'assets/sounds.wav', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-t', String(C.duration), '-movflags', '+faststart', out]);
  if (!process.argv.includes('--keep')) fs.rmSync(tmp, { recursive: true, force: true }); console.log('wrote', out);
})();
