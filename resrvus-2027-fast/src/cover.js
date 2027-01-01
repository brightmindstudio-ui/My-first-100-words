// node src/cover.js  ->  render/resrvus-2027-cover-square.png (needs assets/cover-3d.png from blender/cover.py)
const path = require('path'), { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1080 } }); await p.goto('file://' + path.join(__dirname, 'cover.html')); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2] || path.join(__dirname, '../render/resrvus-2027-cover-square.png') }); await b.close(); })();
