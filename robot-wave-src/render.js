// usage: node render.js <startFrame> <endFrameExclusive> <outDir> [times...]
const { chromium } = require('playwright'); const fs=require('fs');
const FPS=+(process.env.FPS||30);
(async()=>{
 const [s,e,out,...extra]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 p.on('console',m=>{ if(m.type()==='error'||m.type()==='warning') console.log('[page]',m.text()); });
 p.on('pageerror',er=>console.log('[pageerror]',er.message));
 await p.goto('http://localhost:8125/index.html'); await p.waitForFunction('window.READY===true',null,{timeout:120000});
 const list = extra.length? extra.map(Number).map(x=>Math.round(x*FPS)) : Array.from({length:+e-+s},(_,i)=>+s+i);
 const t0=Date.now();
 for(const f of list){ await p.evaluate(t=>window.renderAt(t), f/FPS);
   await p.screenshot({path:`${out}/f_${String(f).padStart(5,'0')}.png`});
 }
 console.log('done',list.length,'frames in',((Date.now()-t0)/1000).toFixed(1),'s'); await b.close();
})();
