// node src/renderer.js --format square|vertical [--preview] [--stills] [--at 1.2,3.4]
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const { chromium } = require('playwright');
const C = require('../config.js'), ROOT = path.join(__dirname, '..'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, has = n => process.argv.includes('--' + n);
const format = arg('format', 'square'), L = C.formats[format], bm = JSON.parse(fs.readFileSync(path.join(ROOT, C.beatmap))), E = bm.events, tmp = path.join(ROOT, 'render', '.tmp-' + format + (has('preview') ? '-p' : ''));
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { cwd: ROOT, stdio: 'inherit' });
// moments that get real motion blur: 8 sub-frames averaged over a half-frame shutter
const blur = [[E.click + .05, E.click + .45], [E.link + .04, E.link + .5], [E.land - .4, E.land], [E.logo - .18, E.logo + .22]];
async function open(b) { const p = await b.newPage({ viewport: { width: L.width, height: L.height } }); p.on('pageerror', e => { console.error(e); process.exit(1); }); p.on('requestfailed', r => { console.error('missing', r.url()); process.exit(1); }); await p.goto('file://' + path.join(__dirname, 'index.html')); await p.evaluate(([f, e]) => init(f, e), [format, E]); return p; }
const shot = async (p, t, file) => { await p.evaluate(t => renderFrame(t), t); await p.screenshot({ path: file }); };
(async () => {
  const b = await chromium.launch();
  if (has('stills') || arg('at')) {
    const list = arg('at') ? arg('at').split(',').map((v, i) => ['at' + i, +v]) : [['01-search', E.click - .3], ['02-zoom', E.click + .25], ['03-onboarding', E.select - .2], ['04-pdf-drag', E.drop - .3], ['05-pdf-drop', E.drop + .1], ['06-ai-scan', (E.scan + E.rows) / 2], ['07-morph', E.rows + .22], ['08-rows', E.publish - .3], ['09-booking-page', E.share - .15], ['10-share', E.link - .15], ['11-link-travel', E.link + .24], ['12-service', E.service - .03], ['13-slot', E.slot - .03], ['14-details', E.confirm - .06], ['15-confirmed', E.confirm + .25], ['16-landed', E.logo - .25], ['17-logo-morph', E.logo + .02], ['18-logo', C.duration - .1]];
    const dir = path.join(ROOT, arg('out', C.output.frames)); fs.mkdirSync(dir, { recursive: true }); const p = await open(b); for (const [n, t] of list) await shot(p, t, path.join(dir, `${format}-${n}.png`)); await b.close(); return;
  }
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const n = Math.round(C.duration * C.fps), workers = Math.min(+arg("workers", 4), require('os').cpus().length), SUB = has('preview') ? 1 : 8; let next = 0, done = 0;
  await Promise.all(Array.from({ length: workers }, async () => {
    const p = await open(b);
    for (let f; (f = next++) < n;) {
      const t = f / C.fps, file = path.join(tmp, `f${String(f).padStart(4, '0')}.png`);
      if (SUB > 1 && blur.some(([a, z]) => t >= a && t <= z)) { const d = path.join(tmp, 's' + f); fs.mkdirSync(d); for (let k = 0; k < SUB; k++) await shot(p, t + (k / SUB - .5) * .55 / C.fps, path.join(d, k + '.png')); ff(['-i', path.join(d, '%d.png'), '-vf', `format=gbrp,tmix=frames=${SUB},select=eq(n\\,${SUB - 1})`, '-frames:v', '1', '-pix_fmt', 'rgb24', file]); fs.rmSync(d, { recursive: true }); }
      else await shot(p, t, file);
      if (++done % 90 === 0) console.log(`${done}/${n}`);
    }
  }));
  await b.close();
  const song = C.audio.song ? path.join('assets/audio', C.audio.song) : C.audio.track, off = C.audio.song ? C.audio.offset : 0, g = C.audio.song ? C.audio.sfxWithSong : 1;
  const out = path.join(has('preview') ? C.output.preview : C.output.final, `resrvus-google-flow-${format}${has('preview') ? '-preview' : ''}.mp4`), scale = has('preview') ? 'scale=trunc(iw/4)*2:-2:flags=lanczos,' : '';
  ff(['-framerate', String(C.fps), '-i', path.join(tmp, 'f%04d.png'), '-ss', String(off), '-t', String(C.duration), '-i', song, '-i', C.audio.sfx, '-filter_complex', `[0:v]${scale}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v];[1:a]aresample=48000[m];[2:a]volume=${g}[s];[m][s]amix=inputs=2:normalize=0,apad,atrim=0:${C.duration},afade=t=out:st=${C.duration - .3}:d=0.3,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]`,
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', has('preview') ? '24' : '15', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-t', String(C.duration), '-movflags', '+faststart', out]);
  if (!has('keep')) fs.rmSync(tmp, { recursive: true, force: true }); console.log('wrote', out);
})();
