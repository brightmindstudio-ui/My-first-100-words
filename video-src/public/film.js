import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1920, H = 1080, ASPECT = W / H;
// ---------- timeline (seconds) ----------
const TL = { s2: 5.4, s3: 9.0, st: [9.0, 12.6, 16.2], s4: 19.8, ph: [19.8, 22.5, 25.2], s5: 27.9, s6: 31.5, end: 37.5 };

// ---------- math helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eioQ = t => t < .5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2;
const eoExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
const eoCubic = t => 1 - Math.pow(1 - t, 3);
const eoBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const prog = (t, a, b, e = x => x) => e(clamp((t - a) / (b - a)));
const bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const C = (hex) => new THREE.Color(hex);

// ---------- renderer ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const rtOpts = { type: THREE.HalfFloatType, samples: 4 };
const rtA = new THREE.WebGLRenderTarget(W, H, rtOpts);
const rtB = new THREE.WebGLRenderTarget(W, H, rtOpts);

// ---------- textures ----------
const loader = new THREE.TextureLoader();
function loadTex(url) { return new Promise(r => loader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; r(t); })); }

// Lucide-style icon paths (24x24 grid). R=rect x y w h r, C=circle cx cy r
const ICONS = {
  calendar: ['R 3 4 18 18 2', 'M8 2v4', 'M16 2v4', 'M3 10h18'],
  utensils: ['M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2', 'M7 2v20', 'M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7'],
  bed: ['M2 4v16', 'M2 8h18a2 2 0 0 1 2 2v10', 'M2 17h20', 'M6 8v9'],
  scissors: ['C 6 6 3', 'C 6 18 3', 'M20 4 8.12 15.88', 'M14.47 14.48 20 20', 'M8.12 8.12 12 12'],
  clock: ['C 12 12 10', 'M12 6v6l4 2'],
  message: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  user: ['C 12 7 4', 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'],
  check: ['M20 6 9 17l-5-5'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10.3 21a1.94 1.94 0 0 0 3.4 0'],
  sparkles: ['M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z'],
  table: ['M12 3v18', 'M4 7h16', 'M7 7l-2 10', 'M17 7l2 10'],
};
function drawIcon(ctx, name, cx, cy, size, lw) {
  const s = size / 24; ctx.save(); ctx.translate(cx - size / 2, cy - size / 2); ctx.scale(s, s);
  ctx.lineWidth = lw / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const d of ICONS[name]) {
    if (d.startsWith('R ')) { const [x, y, w, h, r] = d.slice(2).split(' ').map(Number); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.stroke(); }
    else if (d.startsWith('C ')) { const [x, y, r] = d.slice(2).split(' ').map(Number); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
    else ctx.stroke(new Path2D(d));
  }
  ctx.restore();
}
function tileTexture(icon, opts = {}) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const r = opts.radius ?? 96, ins = 14;
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(70,150,255,0.30)'); g.addColorStop(1, 'rgba(10,50,130,0.10)');
  x.beginPath(); x.roundRect(ins, ins, S - 2 * ins, S - 2 * ins, r); x.fillStyle = g; x.fill();
  const g2 = x.createLinearGradient(0, 0, S, S); g2.addColorStop(0, 'rgba(170,235,255,0.95)'); g2.addColorStop(0.5, 'rgba(60,150,255,0.35)'); g2.addColorStop(1, 'rgba(120,255,210,0.7)');
  x.lineWidth = 5; x.strokeStyle = g2; x.stroke();
  // top sheen
  const g3 = x.createLinearGradient(0, ins, 0, S * 0.5); g3.addColorStop(0, 'rgba(255,255,255,0.16)'); g3.addColorStop(1, 'rgba(255,255,255,0)');
  x.beginPath(); x.roundRect(ins + 6, ins + 6, S - 2 * ins - 12, S * 0.42, r - 6); x.fillStyle = g3; x.fill();
  x.shadowColor = 'rgba(90,210,255,1)'; x.shadowBlur = 28; x.strokeStyle = '#ffffff';
  drawIcon(x, icon, S / 2, S / 2, opts.iconSize ?? 230, opts.lw ?? 16);
  x.shadowBlur = 0; drawIcon(x, icon, S / 2, S / 2, opts.iconSize ?? 230, (opts.lw ?? 16) * 0.8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function radialTexture(stops) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); for (const [o, col] of stops) g.addColorStop(o, col);
  x.fillStyle = g; x.fillRect(0, 0, S, S); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- shaders ----------
const VS_UV = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const VS_W = `varying vec3 vW; varying vec2 vUv; void main(){ vUv=uv; vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;

function bgSphere(colA, colB, glowCol) {
  const u = { uGlow: { value: 1 }, uA: { value: C(colA) }, uB: { value: C(colB) }, uG: { value: C(glowCol) }, uDir: { value: new THREE.Vector3(0, 0.15, -1).normalize() } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform float uGlow; uniform vec3 uA,uB,uG,uDir;
      void main(){ float h=vDir.y; vec3 c = mix(uA, uB, smoothstep(-0.05,0.7,h));
        c += uG*exp(-abs(h-0.01)*12.0)*0.10*uGlow;
        c += uG*pow(max(dot(vDir,uDir),0.0),14.0)*0.30*uGlow;
        gl_FragColor=vec4(c,1.0);} `
  }));
  m.renderOrder = -10; return { mesh: m, u };
}
function makeFloor(opts = {}) {
  const u = { uReveal: { value: 0 }, uGrid: { value: 1 }, uSpot: { value: 0 }, uSpotPos: { value: new THREE.Vector2(0, 0) }, uScale: { value: opts.scale ?? 0.5 }, uBase: { value: C(opts.base ?? 0x010309) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: VS_W,
    fragmentShader: `varying vec3 vW; uniform float uReveal,uGrid,uSpot,uScale; uniform vec2 uSpotPos; uniform vec3 uBase;
      void main(){ vec2 p=vW.xz; float d=length(p - uSpotPos);
        vec3 col = uBase;
        vec2 q = p*uScale; vec2 g = abs(fract(q-0.5)-0.5)/fwidth(q);
        float line = 1.0-min(min(g.x,g.y),1.0);
        float fade = exp(-d*0.075);
        float rev = 1.0 - smoothstep(uReveal-4.0, uReveal, d);
        float edge = exp(-pow((d-uReveal)*0.9,2.0));
        col += vec3(0.03,0.22,0.75)*line*fade*uGrid*(rev*0.32 + edge*2.2);
        col += vec3(0.02,0.12,0.45)*exp(-d*d*0.10)*uSpot;
        float fz = smoothstep(25.0,140.0,length(p-cameraPosition.xz)); col = mix(col, uBase+vec3(0.0006,0.0035,0.014), fz);
        gl_FragColor = vec4(col,1.0);} `
  }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = -5; return { mesh: m, u };
}
function makeParticles(n, seed, box, opts = {}) {
  const r = rng(seed), pos = new Float32Array(n * 3), size = new Float32Array(n), rnd = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = lerp(box[0], box[1], r()); pos[i * 3 + 1] = lerp(box[2], box[3], r()); pos[i * 3 + 2] = lerp(box[4], box[5], r());
    size[i] = Math.pow(r(), 3.0) * (opts.maxSize ?? 26) + (opts.minSize ?? 2); rnd[i * 3] = r(); rnd[i * 3 + 1] = r(); rnd[i * 3 + 2] = r();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 3));
  const u = { uTime: { value: 0 }, uOpacity: { value: 1 }, uColor: { value: C(opts.color ?? 0x8fdcff) }, uRise: { value: opts.rise ?? 0 }, uH: { value: box[3] - box[2] }, uY0: { value: box[2] } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSize; attribute vec3 aRnd; uniform float uTime,uRise,uH,uY0; varying float vA;
      void main(){ vec3 p=position;
        p.x += sin(uTime*0.25*(0.5+aRnd.x)+aRnd.y*6.283)*0.6;
        p.z += cos(uTime*0.22*(0.5+aRnd.y)+aRnd.z*6.283)*0.6;
        if(uRise>0.0){ p.y = uY0 + mod(p.y-uY0 + uTime*uRise*(0.5+aRnd.x), uH); vA = sin(3.1416*(p.y-uY0)/uH); }
        else { p.y += sin(uTime*0.2*(0.5+aRnd.z)+aRnd.x*6.283)*0.4; vA = 0.55+0.45*sin(uTime*(0.8+aRnd.x*2.0)+aRnd.y*20.0); }
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = aSize*15.0/(-mv.z);
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying float vA;
      void main(){ vec2 c=gl_PointCoord-0.5; float a=exp(-dot(c,c)*18.0); if(a<0.01) discard; gl_FragColor=vec4(uColor*vA*1.4, a*uOpacity); }`
  }));
  m.frustumCulled = false; return { mesh: m, u };
}
function makeRing(color, maxR) {
  const u = { uR: { value: 0.5 }, uW: { value: 0.02 }, uOpacity: { value: 0 }, uColor: { value: C(color) }, uFill: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(maxR * 2, maxR * 2), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: VS_UV,
    fragmentShader: `varying vec2 vUv; uniform float uR,uW,uOpacity,uFill; uniform vec3 uColor;
      void main(){ float d=length(vUv-0.5)*2.0; float a=exp(-pow((d-uR)/uW,2.0)) + uFill*exp(-pow(d/max(uR,0.001),2.0)*2.0)*0.35; if(d>1.0) a=0.0; gl_FragColor=vec4(uColor*1.6, a*uOpacity);} `
  }));
  return { mesh: m, u };
}
function makeTile(tex, size) {
  const u = { map: { value: tex }, uOpacity: { value: 1 }, uBoost: { value: 1.4 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: VS_UV,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float uOpacity,uBoost; void main(){ vec4 c=texture2D(map,vUv); gl_FragColor=vec4(c.rgb*uBoost, c.a*uOpacity);} `
  }));
  return { mesh: m, u };
}
// Flowing light line along a curve
function makeFlowLine(points, color) {
  const n = points.length, pos = new Float32Array(n * 3), tt = new Float32Array(n);
  points.forEach((p, i) => { pos.set([p.x, p.y, p.z], i * 3); tt[i] = i / (n - 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(tt, 1));
  const u = { uPhase: { value: 0 }, uOpacity: { value: 0 }, uColor: { value: C(color) }, uDir: { value: 1 }, uReach: { value: 1 } };
  const m = new THREE.Line(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aT; varying float vT; void main(){ vT=aT; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `varying float vT; uniform float uPhase,uOpacity,uDir,uReach; uniform vec3 uColor;
      void main(){ float t = uDir>0.0? vT : 1.0-vT; if(t>uReach) discard; float f=fract(t*2.0-uPhase); float a=0.22+pow(f,10.0)*2.5; gl_FragColor=vec4(uColor*1.5, a*uOpacity);} `
  }));
  m.frustumCulled = false; return { mesh: m, u };
}

// ---------- robot (exact reference artwork on a lit shader card) ----------
const ROBOT_ASPECT = 1065 / 1024;
function makeRobot(tex, width = 4) {
  const u = { map: { value: tex }, uLight: { value: 1 }, uRim: { value: 0.7 }, uEye: { value: 1 }, uOpacity: { value: 1 }, uSweep: { value: -5 }, uBoost: { value: 0 } };
  const fs = (refl) => `varying vec2 vUv; uniform sampler2D map; uniform float uLight,uRim,uEye,uOpacity,uSweep,uBoost;
    void main(){ vec4 c = texture2D(map, vUv); if(c.a < 0.004) discard; vec3 col = c.rgb;
      float cy = smoothstep(0.22,0.5, min(c.g,c.b)-c.r) * smoothstep(0.55,0.9,c.b);
      vec2 px = vec2(1.0/1024.0, 1.0/1065.0);
      float rimA = clamp(c.a - texture2D(map, vUv + vec2(-0.55,0.85)*px*14.0).a, 0.0, 1.0);
      float rimB = clamp(c.a - texture2D(map, vUv + vec2(0.95,0.15)*px*14.0).a, 0.0, 1.0);
      vec3 o = col*uLight;
      o += vec3(0.6,0.85,1.0)*rimA*uRim*1.5 + vec3(0.1,0.5,1.0)*rimB*uRim*1.2;
      o += col*cy*uEye*2.4;
      float band = exp(-pow((vUv.x*0.85 + vUv.y*0.5 - uSweep)*6.0, 2.0));
      float wh = smoothstep(0.5, 0.88, dot(col, vec3(0.333)));
      o += vec3(0.85,0.95,1.0)*band*wh*0.5;
      o += col*uBoost + vec3(0.6,0.85,1.0)*uBoost*0.4;
      float a = c.a*uOpacity;
      ${refl ? 'a *= 0.2*(1.0-smoothstep(0.0,0.42,vUv.y)); o *= 0.7;' : ''}
      gl_FragColor = vec4(o, a); }`;
  const geo = new THREE.PlaneGeometry(width, width * ROBOT_ASPECT);
  const body = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: VS_UV, fragmentShader: fs(false) }));
  const refl = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, vertexShader: VS_UV, fragmentShader: fs(true) }));
  refl.renderOrder = -4;
  // chest logo location in local plane coords
  const chest = new THREE.Vector3((0.553 - 0.5) * width, (0.273 - 0.5) * width * ROBOT_ASPECT, 0.01);
  return { body, refl, u, width, chest };
}

// ---------- logo geometry (traced from brand icon) ----------
function rr(w, h, r, cx = 0, cy = 0) { const s = new THREE.Shape(); const x = cx - w / 2, y = cy - h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function rrSmooth(w, h, r, cx = 0, cy = 0) { // circular corners, explicit points, no duplicate closing vertex
  const pts = [], x0 = cx - w / 2, y0 = cy - h / 2, N = 16;
  const corners = [[x0 + w - r, y0 + r, -Math.PI / 2], [x0 + w - r, y0 + h - r, 0], [x0 + r, y0 + h - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]];
  for (const [ccx, ccy, a0] of corners) for (let i = 0; i <= N; i++) { const a = a0 + (i / N) * Math.PI / 2; pts.push(new THREE.Vector2(ccx + Math.cos(a) * r, ccy + Math.sin(a) * r)); }
  return new THREE.Shape(pts);
}
function logoShapes() {
  const T = 1.0, G = 0.125, R = 0.155, a = G / 2, b = G / 2 + T;
  const tl = rrSmooth(T, T, R, -(a + T / 2), a + T / 2);
  const bl = rrSmooth(T, T, R, -(a + T / 2), -(a + T / 2));
  const tr = new THREE.Shape(); // D shape
  tr.moveTo(a + R, a); tr.lineTo(b - T / 2, a); tr.absarc(b - T / 2, a + T / 2, T / 2, -Math.PI / 2, Math.PI / 2); tr.lineTo(a + R, b); tr.absarc(a + R, b - R, R, Math.PI / 2, Math.PI); tr.lineTo(a, a + R); tr.absarc(a + R, a + R, R, Math.PI, Math.PI * 1.5);
  const br = new THREE.Shape(); // quarter disc centred at bottom-left corner
  const ang0 = Math.asin(R / T), ang1 = Math.PI / 2 - Math.asin(R / T);
  br.moveTo(a + R, -b); br.lineTo(b - R, -b); br.quadraticCurveTo(b, -b, b, -b + R);
  br.absarc(a, -b, T, ang0, ang1, false);
  br.quadraticCurveTo(a, -a, a, -a - R); br.lineTo(a, -b + R); br.quadraticCurveTo(a, -b, a + R, -b);
  const clean = (sh) => { const p = sh.getPoints(16); const out = []; for (const v of p) { if (!out.length || out[out.length - 1].distanceTo(v) > 1e-4) out.push(v); } while (out.length > 2 && out[0].distanceTo(out[out.length - 1]) < 1e-3) out.pop(); return new THREE.Shape(out); };
  return { tl, tr: clean(tr), bl, br: clean(br) };
}

// ---------- shared helpers ----------
function addStdLights(scene, k = 1) {
  scene.add(new THREE.HemisphereLight(0x9cc8ff, 0x02040a, 0.35 * k));
  const key = new THREE.DirectionalLight(0xffffff, 1.6 * k); key.position.set(4, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x3aa0ff, 2.2 * k); rim.position.set(-6, 3, -6); scene.add(rim);
  return { key, rim };
}
const glassMat = (o = {}) => new THREE.MeshPhysicalMaterial({ color: o.color ?? 0x0b2550, metalness: 0.15, roughness: o.rough ?? 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: o.env ?? 1.0, emissive: C(o.emissive ?? 0x000000), emissiveIntensity: 1, transparent: o.opacity != null, opacity: o.opacity ?? 1 });

// =====================================================================
// SCENE A: STAGE (awakening, activation, ecosystem)
// =====================================================================
function buildStage(T) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, ASPECT, 0.1, 800);
  const bg = bgSphere(0x010207, 0x000103, 0x0a3a9a); scene.add(bg.mesh);
  const floor = makeFloor(); scene.add(floor.mesh);
  const dust = makeParticles(900, 7, [-25, 25, 0, 12, -30, 8], { color: 0x9fdcff, maxSize: 26, minSize: 3 }); scene.add(dust.mesh);
  const sparks = makeParticles(380, 11, [-9, 9, 0, 9, -9, 6], { color: 0x6fe0ff, maxSize: 14, minSize: 4, rise: 0.9 }); scene.add(sparks.mesh);

  const robot = makeRobot(T.robot, 4); const rg = new THREE.Group(); rg.add(robot.body); scene.add(rg); scene.add(robot.refl);
  // halo behind robot
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(60,150,255,0.55)'], [0.35, 'rgba(20,80,200,0.18)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(0, 2.7, -1.2); scene.add(halo);
  // anamorphic light streak
  const streakU = { uI: { value: 0 }, uW: { value: 1 } };
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.2), new THREE.ShaderMaterial({ uniforms: streakU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VS_UV,
    fragmentShader: `varying vec2 vUv; uniform float uI,uW; void main(){ float y=(vUv.y-0.5); float x=abs(vUv.x-0.5)/max(uW,0.001); float a=exp(-y*y*900.0)*exp(-x*7.0) + exp(-y*y*60.0)*exp(-x*14.0)*0.25; gl_FragColor=vec4(vec3(0.35,0.75,1.0)*3.0, a*uI);} ` }));
  streak.position.set(0, 3.55, 0.6); scene.add(streak);
  // rings
  const shock = makeRing(0x3fb6ff, 16); shock.mesh.rotation.x = -Math.PI / 2; shock.mesh.position.y = 0.02; scene.add(shock.mesh);
  const pad = makeRing(0x48c8ff, 2.2); pad.mesh.rotation.x = -Math.PI / 2; pad.mesh.position.y = 0.03; scene.add(pad.mesh);
  const pad2 = makeRing(0x2a7fff, 2.2); pad2.mesh.rotation.x = -Math.PI / 2; pad2.mesh.position.y = 0.025; scene.add(pad2.mesh);
  const chestRing = makeRing(0x8fe8ff, 3); scene.add(chestRing.mesh);
  // holo tiles (activation)
  const iconList = ['calendar', 'utensils', 'bed', 'scissors', 'clock', 'message', 'user', 'check', 'bell', 'sparkles'];
  const tiles = iconList.map((ic, i) => { const t = makeTile(T.tiles[ic], 0.85); const ang = 0.35 + (i / (iconList.length - 1)) * 2.6; const h = 1.4 + ((i * 7) % 5) * 0.62;
    const p = new THREE.Vector3(Math.sin(ang) * 5.2, h, Math.cos(ang) * 4.0 - 0.6); t.home = p; scene.add(t.mesh); return t; });
  const tileLines = tiles.map((t, i) => { const a = new THREE.Vector3(0, 0, 0), b = t.home; const pts = []; for (let k = 0; k <= 48; k++) { const s = k / 48; const p = new THREE.Vector3().lerpVectors(a, b, s); p.y += Math.sin(s * Math.PI) * 1.2; pts.push(p); } const l = makeFlowLine(pts, 0x58c8ff); scene.add(l.mesh); return l; });
  // ecosystem emblems
  const emblems = ['utensils', 'bed', 'scissors'].map(ic => { const t = makeTile(T.tilesBig[ic], 1.7); scene.add(t.mesh); return t; });
  const emLines = emblems.map(() => { const pts = []; for (let k = 0; k <= 48; k++) pts.push(new THREE.Vector3()); const l = makeFlowLine(pts, 0x7fffd0); scene.add(l.mesh); return l; });
  const tmpV = new THREE.Vector3();

  function update(t) {
    const s5 = t >= T.TL.s5 - 0.5;
    dust.u.uTime.value = t; sparks.u.uTime.value = t;
    // ----- camera -----
    let camPos, target, robotYaw = 0;
    if (!s5) {
      const a1 = prog(t, 0, T.TL.s2, eio);
      const z = lerp(17, 10.2, a1), y = lerp(2.9, 2.55, a1);
      camPos = new THREE.Vector3(Math.sin(t * 0.15) * 0.25, y, z); target = new THREE.Vector3(0, 2.62, 0);
      if (t > T.TL.s2) { const a2 = prog(t, T.TL.s2, T.TL.s3 + 0.3, eio); const th = lerp(0, -0.55, a2), R = lerp(10.2, 13.8, a2), h = lerp(2.55, 1.55, a2);
        camPos = new THREE.Vector3(Math.sin(th) * R, h, Math.cos(th) * R); const left = new THREE.Vector3(-Math.cos(th), 0, Math.sin(th));
        target = new THREE.Vector3(0, lerp(2.62, 2.75, a2), 0).addScaledVector(left, lerp(0, 2.5, eio(a2))); robotYaw = th * 0.8; }
    } else {
      const a = prog(t, T.TL.s5 - 0.5, T.TL.s6, x => x); const R = lerp(14.5, 11.2, eoCubic(a));
      const th = lerp(0.18, -0.06, a); camPos = new THREE.Vector3(Math.sin(th) * R, lerp(2.0, 2.35, a), Math.cos(th) * R); target = new THREE.Vector3(0, 1.75, 0); robotYaw = th * 0.8;
    }
    camera.position.copy(camPos); camera.lookAt(target);
    // ----- robot -----
    const hover = 2.72 + Math.sin(t * 1.5) * 0.07;
    rg.position.set(0, hover, 0); rg.rotation.y = robotYaw; robot.body.rotation.z = Math.sin(t * 1.1) * 0.012;
    robot.refl.position.set(0, -hover, 0); robot.refl.rotation.y = robotYaw; robot.refl.scale.y = -1;
    let light, rim, eye, sweep = -5, boost = 0;
    if (!s5) {
      rim = ss(1.1, 3.0, t) * (0.9 - 0.3 * ss(4.0, 5.0, t)) + bump(t, 3.55, 0.25) * 0.4;
      eye = t < 3.45 ? 0 : 0.9 + 1.8 * Math.exp(-(t - 3.45) * 3.0) + bump(t, T.TL.s2 + 0.05, 0.2) * 1.2;
      light = lerp(0.03, 0.93, ss(3.55, 4.7, t));
      sweep = lerp(-0.6, 2.2, prog(t, 4.45, 5.35));
    } else {
      rim = 0.6; eye = 1.0 + 0.25 * Math.sin(t * 4.0); light = 0.93;
      const k = prog(t, 30.55, 31.45, x => x * x); boost = k * 2.8; eye += k * 3;
      sweep = lerp(-0.6, 2.2, prog(t, 28.4, 29.3));
    }
    Object.assign(robot.u.uLight, { value: light }); robot.u.uRim.value = rim; robot.u.uEye.value = eye; robot.u.uSweep.value = sweep; robot.u.uBoost.value = boost;
    // ----- environment -----
    bg.u.uGlow.value = s5 ? 1.2 : ss(2.4, 4.8, t) * 0.9 + bump(t, T.TL.s2, 0.35) * 0.6 + (t > T.TL.s2 ? 0.2 : 0);
    halo.material.opacity = (s5 ? 0.6 : ss(2.8, 4.6, t) * 0.6) * (0.8 + bump(t, T.TL.s2, 0.3) * 0.8) + (s5 ? prog(t, 30.6, 31.45) * 2 : 0);
    halo.quaternion.copy(camera.quaternion);
    dust.u.uOpacity.value = (s5 ? 0.9 : ss(0.0, 2.0, t) * 0.75 + ss(T.TL.s2, T.TL.s2 + 1, t) * 0.25);
    sparks.u.uOpacity.value = s5 ? 0.6 : ss(T.TL.s2 + 0.1, T.TL.s2 + 1.0, t) * 0.9;
    floor.u.uSpot.value = s5 ? 1.3 : ss(2.8, 4.8, t) * 1.0 + bump(t, T.TL.s2, 0.3);
    floor.u.uReveal.value = s5 ? 60 : (t < T.TL.s2 ? 0 : eoCubic(prog(t, T.TL.s2, T.TL.s2 + 2.8)) * 40);
    floor.u.uGrid.value = s5 ? 0.8 : 1.0;
    streakU.uI.value = bump(t, 1.25, 0.5) * 1.0 + bump(t, 3.5, 0.12) * 1.4; streakU.uW.value = lerp(1.0, 0.15, prog(t, 0.6, 3.6));
    streak.visible = !s5 && t < 4.2; streak.quaternion.copy(camera.quaternion);
    // shockwave
    const sw = prog(t, T.TL.s2, T.TL.s2 + 1.7, eoCubic); shock.u.uR.value = sw; shock.u.uW.value = 0.012 + sw * 0.02; shock.u.uOpacity.value = (t > T.TL.s2 && !s5) ? (1 - sw) * 1.4 : 0;
    pad.u.uR.value = 0.55; pad.u.uW.value = 0.03; pad.u.uOpacity.value = (s5 ? 1 : ss(3.4, 4.6, t)) * (0.8 + 0.2 * Math.sin(t * 3)); pad.u.uFill.value = 1;
    const pp = (t * 0.55) % 1; pad2.u.uR.value = 0.4 + pp * 0.6; pad2.u.uW.value = 0.03; pad2.u.uOpacity.value = pad.u.uOpacity.value * (1 - pp) * 0.8;
    // chest ring (faces camera)
    rg.updateMatrixWorld();
    tmpV.copy(robot.chest); robot.body.localToWorld(tmpV);
    chestRing.mesh.position.copy(tmpV).add(new THREE.Vector3(0, 0, 0.05)); chestRing.mesh.quaternion.copy(camera.quaternion);
    const cr = s5 ? prog(t, 31.0, 31.5, eoCubic) : prog(t, T.TL.s2 - 0.05, T.TL.s2 + 0.9, eoCubic);
    chestRing.u.uR.value = cr; chestRing.u.uW.value = 0.03 + cr * 0.05; chestRing.u.uOpacity.value = (cr > 0 && cr < 1) ? (1 - cr) * 2.0 : 0;
    // tiles
    tiles.forEach((tl, i) => {
      const t0 = T.TL.s2 + 0.25 + i * 0.09; const a = prog(t, t0, t0 + 0.9, eoBack); const vis = !s5 && t > t0;
      tl.mesh.visible = vis; tileLines[i].mesh.visible = vis;
      if (!vis) return;
      tl.mesh.position.copy(tl.home).add(new THREE.Vector3(0, (1 - a) * -1.6 + Math.sin(t * 1.2 + i) * 0.08, 0));
      tl.mesh.lookAt(camera.position); tl.mesh.scale.setScalar(lerp(0.4, 1, a));
      tl.u.uOpacity.value = prog(t, t0, t0 + 0.4) * 0.95; tl.u.uBoost.value = 1.25 + bump(t, t0 + 0.35, 0.15) * 1.5;
      const L = tileLines[i]; L.u.uOpacity.value = prog(t, t0 - 0.1, t0 + 0.3) * 0.6; L.u.uPhase.value = t * 1.4 + i * 0.13; L.u.uReach.value = prog(t, t0 - 0.2, t0 + 0.35);
      L.mesh.position.copy(tmpV);
      // line geometry endpoint follows tile
      const pa = L.mesh.geometry.attributes.position; const end = tl.mesh.position.clone().sub(tmpV);
      for (let k = 0; k <= 48; k++) { const s = k / 48; pa.setXYZ(k, end.x * s, end.y * s + Math.sin(s * Math.PI) * 0.9, end.z * s); } pa.needsUpdate = true;
    });
    // ecosystem emblems
    emblems.forEach((em, i) => {
      const vis = s5; em.mesh.visible = vis; emLines[i].mesh.visible = vis; if (!vis) return;
      const t0 = T.TL.s5 + 0.1 + i * 0.16; const a = prog(t, t0, t0 + 0.9, eoBack);
      const col = prog(t, 30.45, 31.35, x => x * x * x);
      const ang = i / 3 * Math.PI * 2 + t * 0.55 + col * 4.0; const R = lerp(4.6, 0.0, col) * lerp(1.4, 1, eoCubic(prog(t, t0, t0 + 1.0)));
      em.mesh.position.set(Math.sin(ang) * R, 2.5 + Math.sin(t * 1.3 + i * 2) * 0.25 + lerp(0, -0.7, col), Math.cos(ang) * R * 0.55 + lerp(0.3, 0.6, col));
      em.mesh.lookAt(camera.position); em.mesh.scale.setScalar(lerp(0.2, 1, a) * lerp(1, 0.25, col));
      em.u.uOpacity.value = prog(t, t0, t0 + 0.35) * (1 - prog(t, 31.2, 31.45)); em.u.uBoost.value = 1.4 + col * 2;
      const L = emLines[i]; L.u.uOpacity.value = prog(t, t0 + 0.3, t0 + 0.8) * 0.85 * (1 - col); L.u.uPhase.value = t * 1.8 + i * 0.3; L.u.uDir.value = -1; L.u.uReach.value = 1;
      const pa = L.mesh.geometry.attributes.position; const A = em.mesh.position, B = tmpV;
      for (let k = 0; k <= 48; k++) { const s = k / 48; const p = new THREE.Vector3().lerpVectors(B, A, s); p.y += Math.sin(s * Math.PI) * 0.6; pa.setXYZ(k, p.x, p.y, p.z); } pa.needsUpdate = true;
      L.mesh.position.set(0, 0, 0);
    });
  }
  return { scene, camera, update };
}

// =====================================================================
// SCENE B: INDUSTRIES
// =====================================================================
function buildIndustries(T) {
  const scene = new THREE.Scene(); scene.environment = envTex;
  const camera = new THREE.PerspectiveCamera(35, ASPECT, 0.1, 800);
  const bg = bgSphere(0x010309, 0x000104, 0x0b3fa0); bg.u.uGlow.value = 0.8; scene.add(bg.mesh);
  const floor = makeFloor({ scale: 0.6 }); floor.u.uReveal.value = 400; floor.u.uGrid.value = 0.55; scene.add(floor.mesh);
  const dust = makeParticles(1500, 21, [-15, 75, 0, 10, -25, 8], { color: 0x9fdcff, maxSize: 24, minSize: 3 }); scene.add(dust.mesh);
  addStdLights(scene, 1);
  const SX = [0, 26, 52];
  const stations = [];
  const cardGeo = new THREE.ExtrudeGeometry(rrSmooth(2.3, 2.3, 0.42), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 20 }); cardGeo.center();
  const icons = ['utensils', 'bed', 'scissors'];
  const accent = [0x5ed18f, 0x6fd8ff, 0x9fb8ff];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(); g.position.x = SX[i]; scene.add(g);
    const card = new THREE.Group(); card.position.set(-1.0, 2.75, -1.4); g.add(card);
    const cm = new THREE.Mesh(cardGeo, glassMat({ color: 0x0a2756, opacity: 0.92, env: 1.3 })); card.add(cm);
    const tile = makeTile(T.tilesBig[icons[i]], 2.25); tile.mesh.position.z = 0.16; card.add(tile.mesh);
    const glow = new THREE.PointLight(0x3aa8ff, 6, 9, 2); glow.position.set(0.5, 1.2, 1.6); g.add(glow);
    const ring = makeRing(0x3fb6ff, 2.2); ring.mesh.rotation.x = -Math.PI / 2; ring.mesh.position.set(-1.0, 0.02, -1.4); g.add(ring.mesh);
    const items = []; // {mesh, mat, t, kind}
    const meta = new THREE.Group(); meta.position.set(1.3, 0, 0.9); g.add(meta);
    const r = rng(100 + i);
    if (i === 0) { // restaurant floor plan
      const tGeo = new THREE.ExtrudeGeometry(rrSmooth(0.62, 0.62, 0.12), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 }); tGeo.rotateX(-Math.PI / 2);
      const chGeo = new THREE.CapsuleGeometry(0.055, 0.3, 4, 10); chGeo.rotateX(Math.PI / 2);
      let k = 0; for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
        const mat = glassMat({ color: 0x0c2148, emissive: 0x000000 }); const m = new THREE.Mesh(tGeo, mat); const x = (col - 1) * 1.15, z = (row - 1) * 1.1;
        m.position.set(x, 0.08, z); meta.add(m);
        const chMat = glassMat({ color: 0x1a3a6e, emissive: 0x000000 });
        for (const sx of [-1, 1]) { const c = new THREE.Mesh(chGeo, chMat); c.position.set(x + sx * 0.44, 0.1, z); meta.add(c); }
        const order = [4, 0, 7, 2, 5, 8, 1, 3, 6][k++];
        items.push({ mesh: m, mat, chMat, t: 0.55 + order * 0.27, kind: 'table', base: m.position.clone() });
      }
    } else if (i === 1) { // hotel tower
      const bGeo = new THREE.BoxGeometry(0.5, 0.36, 0.5);
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.9), glassMat({ color: 0x0b1d3e })); base.position.set(0.4, 0.04, 0); meta.add(base);
      let k = 0; const order = []; for (let n = 0; n < 20; n++) order.push(n); for (let n = 19; n > 0; n--) { const j = Math.floor(r() * (n + 1)); [order[n], order[j]] = [order[j], order[n]]; }
      for (let fl = 0; fl < 5; fl++) for (let c = 0; c < 4; c++) {
        const mat = glassMat({ color: 0x0b2148, emissive: 0x000000 }); const m = new THREE.Mesh(bGeo, mat); m.position.set(0.4 + (c - 1.5) * 0.58, 0.28 + fl * 0.43, 0); meta.add(m);
        const o = order[k++]; if (o < 15) items.push({ mesh: m, mat, t: 0.5 + o * 0.15, kind: 'room', base: m.position.clone(), green: o % 4 === 0 });
      }
    } else { // salon lanes
      const laneGeo = new THREE.BoxGeometry(3.6, 0.04, 0.34);
      for (let l = 0; l < 4; l++) { const lane = new THREE.Mesh(laneGeo, glassMat({ color: 0x0a1a38 })); lane.position.set(0.3, 0.03, (l - 1.5) * 0.62); meta.add(lane); }
      const slots = [[0, -1.0, 0.7], [0, 0.35, 0.9], [1, -0.6, 1.1], [1, 1.0, 0.6], [2, -1.2, 0.6], [2, 0.1, 0.8], [2, 1.2, 0.5], [3, -0.4, 1.0], [3, 1.0, 0.7]];
      slots.forEach((s, k) => { const len = s[2]; const geo = new THREE.CapsuleGeometry(0.11, len, 4, 12); geo.rotateZ(Math.PI / 2);
        const mat = glassMat({ color: 0x14305e, emissive: 0x000000 }); const m = new THREE.Mesh(geo, mat); const base = new THREE.Vector3(0.3 + s[1], 0.17, (s[0] - 1.5) * 0.62); meta.add(m);
        items.push({ mesh: m, mat, t: 0.45 + k * 0.26, kind: 'appt', base, green: k % 3 === 1 }); });
      const cursor = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 2.6), new THREE.MeshBasicMaterial({ color: C(0x7fe8ff).multiplyScalar(3), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      cursor.rotation.x = -Math.PI / 2; cursor.rotation.z = 0; cursor.position.set(-1.5, 0.08, 0); meta.add(cursor); items.cursor = cursor;
    }
    stations.push({ g, card, tile, ring, items, meta, glow, accent: C(accent[i]) });
  }
  const green = C(0x5ed18f), cyan = C(0x49c6ff);
  function camX(t) { let x = SX[0]; x += (SX[1] - SX[0]) * eioQ(prog(t, T.TL.st[1] - 0.3, T.TL.st[1] + 0.3)); x += (SX[2] - SX[1]) * eioQ(prog(t, T.TL.st[2] - 0.3, T.TL.st[2] + 0.3)); return x + (t - T.TL.s3) * 0.13; }
  function update(t) {
    dust.u.uTime.value = t; dust.u.uOpacity.value = 0.7;
    const x = camX(t); const enter = prog(t, T.TL.s3 - 0.3, T.TL.s3 + 1.0, eoCubic);
    camera.position.set(x + 2.6 + (1 - enter) * 1.5, 4.0 + (1 - enter) * 1.2, 10.2 + (1 - enter) * 3.0);
    camera.lookAt(x + 2.6, 1.7, 0);
    stations.forEach((st, i) => {
      const tau = t - T.TL.st[i];
      const a = prog(tau, -0.35, 0.65, eoCubic);
      st.card.rotation.y = 0.42 + Math.sin(t * 0.8 + i) * 0.07 + (1 - a) * 0.9; st.card.rotation.x = -0.06 + Math.sin(t * 0.6 + i) * 0.03;
      st.card.position.y = 2.75 + Math.sin(t * 1.1 + i) * 0.08 + (1 - a) * -0.6;
      st.tile.u.uBoost.value = 1.35 + bump(tau, 0.35, 0.18) * 1.8; st.tile.u.uOpacity.value = a;
      const rr2 = (tau * 0.5) % 1; st.ring.u.uR.value = 0.3 + rr2 * 0.7; st.ring.u.uW.value = 0.04; st.ring.u.uOpacity.value = (1 - rr2) * 0.9 * a; st.ring.u.uFill.value = 0.6;
      for (const it of st.items) {
        const k = prog(tau, it.t, it.t + 0.35, eoBack); const on = tau >= it.t;
        const col = it.green ? green : (it.kind === 'table' ? green : cyan);
        if (it.kind === 'table') { it.mat.emissive.copy(col).multiplyScalar(on ? 1.3 * (0.75 + 0.25 * k) + bump(tau, it.t + 0.08, 0.1) * 2.0 : 0.0); it.chMat.emissive.copy(col).multiplyScalar(on ? 0.7 : 0); it.mesh.position.y = it.base.y + bump(tau, it.t + 0.1, 0.12) * 0.18; }
        if (it.kind === 'room') { it.mat.emissive.copy(col).multiplyScalar(on ? 1.1 + bump(tau, it.t + 0.06, 0.1) * 2.2 : 0.0); it.mesh.scale.setScalar(1 + bump(tau, it.t + 0.08, 0.1) * 0.12); }
        if (it.kind === 'appt') { const fly = prog(tau, it.t - 0.45, it.t, eoExpo); it.mesh.position.copy(it.base).add(new THREE.Vector3((1 - fly) * 4.5, 0, 0)); it.mesh.visible = tau > it.t - 0.45;
          it.mat.emissive.copy(col).multiplyScalar(0.25 + (on ? 1.2 + bump(tau, it.t + 0.05, 0.1) * 2.0 : 0)); }
      }
      if (st.items.cursor) { st.items.cursor.position.x = -1.55 + clamp((tau - 0.3) / 3.2) * 3.7; }
    });
    return (camX(t + 1 / 60) - camX(t - 1 / 60)) * 30; // velocity units/s
  }
  return { scene, camera, update, camX };
}

// =====================================================================
// SCENE C: PHONES (real app screens)
// =====================================================================
function buildPhones(T) {
  const scene = new THREE.Scene(); scene.environment = envTex;
  const camera = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 800);
  const bg = bgSphere(0x020614, 0x00020a, 0x1050c0); bg.u.uGlow.value = 1.1; bg.u.uDir.value.set(0.3, 0.1, -1).normalize(); scene.add(bg.mesh);
  const bokeh = makeParticles(110, 33, [-14, 14, -5, 6, -16, -4], { color: 0x3f90ff, maxSize: 600, minSize: 60 }); scene.add(bokeh.mesh);
  const dust = makeParticles(500, 34, [-10, 10, -4, 5, -6, 4], { color: 0xb0e4ff, maxSize: 18, minSize: 3 }); scene.add(dust.mesh);
  scene.add(new THREE.HemisphereLight(0xaad4ff, 0x02040a, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 5, 6); scene.add(key);
  const rim1 = new THREE.PointLight(0x2f8cff, 40, 20, 2); rim1.position.set(-4, 2, -3); scene.add(rim1);
  const rim2 = new THREE.PointLight(0x58e0ff, 30, 20, 2); rim2.position.set(5, -1, -2); scene.add(rim2);
  const PW = 1.0, PH = PW * 2532 / 1170, BZ = 0.045;
  const bodyGeo = new THREE.ExtrudeGeometry(rrSmooth(PW + BZ * 2, PH + BZ * 2, 0.17), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 6, curveSegments: 24 });
  bodyGeo.translate(0, 0, -0.07);
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x3a4150, metalness: 1.0, roughness: 0.26, envMapIntensity: 1.1, clearcoat: 0.6 });
  const glassGeo = new THREE.ShapeGeometry(rrSmooth(PW + BZ * 1.4, PH + BZ * 1.4, 0.15), 24);
  const screenShader = (tex) => new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uB: { value: 0.96 }, uAsp: { value: PW / PH } }, vertexShader: VS_UV,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float uB,uAsp;
      float sdR(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; }
      void main(){ vec2 p=(vUv-0.5)*vec2(uAsp,1.0); float d=sdR(p, vec2(uAsp*0.5,0.5), 0.058); float m=1.0-smoothstep(-0.0015,0.0015,d);
        vec3 c=texture2D(map,vUv).rgb*uB; float sheen=smoothstep(0.35,0.0,abs(vUv.x*0.6+vUv.y*0.8-1.05))*0.06; c+=sheen;
        // dynamic island
        vec2 ip=(vUv-vec2(0.5,0.973))*vec2(uAsp,1.0); float di=sdR(ip, vec2(0.13,0.0145),0.0145); c=mix(vec3(0.0),c,smoothstep(-0.001,0.001,di));
        gl_FragColor=vec4(c*m + vec3(0.003)*(1.0-m), 1.0);} ` });
  const phoneDefs = [{ tex: T.scr.booked, pos: [-4.4, 0.05, 0.25], ry: 0.30 }, { tex: T.scr.tables, pos: [0, -0.05, -0.35], ry: 0.0 }, { tex: T.scr.hotel, pos: [4.4, 0.05, 0.25], ry: -0.30 }];
  const phones = phoneDefs.map((d, i) => {
    const g = new THREE.Group(); g.position.set(...d.pos); g.rotation.y = d.ry; scene.add(g);
    const body = new THREE.Mesh(bodyGeo, bodyMat); g.add(body);
    const glass = new THREE.Mesh(glassGeo, new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.05, clearcoat: 1, envMapIntensity: 0.6 })); glass.position.z = 0.0355; g.add(glass);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), screenShader(d.tex)); scr.position.z = 0.037; g.add(scr);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 6), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(50,140,255,0.6)'], [0.4, 'rgba(20,80,220,0.18)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.z = -0.6; g.add(glow);
    return { g, scr, glow, d };
  });
  // notification pulse rings for beat 1
  const pulses = [0, 1, 2].map(() => { const r = makeRing(0x5ed18f, 1.8); r.mesh.position.set(0, 0, -0.2); phones[0].g.add(r.mesh); return r; });
  // robot companion for beat 3
  const robot = makeRobot(T.robot, 2.1); const rg = new THREE.Group(); rg.add(robot.body); scene.add(rg);
  const rHalo = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(60,160,255,0.55)'], [0.45, 'rgba(20,80,200,0.15)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(rHalo);
  const camFor = (k) => { const p = new THREE.Vector3(...phoneDefs[k].pos); const off = [[-0.95, 0], [-0.95, 0], [-0.35, 0]][k];
    const tgt = p.clone().add(new THREE.Vector3(off[0], 0.02, 0)); const pos = tgt.clone().add(new THREE.Vector3(0.55 - phoneDefs[k].ry * 1.2, 0.35, k === 2 ? 6.3 : 5.6)); return { pos, tgt }; };
  const tmp = new THREE.Vector3();
  function update(t) {
    bokeh.u.uTime.value = t * 0.6; dust.u.uTime.value = t; bokeh.u.uOpacity.value = 0.12; dust.u.uOpacity.value = 0.6;
    const B = T.TL.ph; let k = t < B[1] ? 0 : t < B[2] ? 1 : 2;
    const c0 = camFor(0), c1 = camFor(1), c2 = camFor(2);
    const m1 = eio(prog(t, B[1] - 0.35, B[1] + 0.45)), m2 = eio(prog(t, B[2] - 0.35, B[2] + 0.45));
    const pos = c0.pos.clone().lerp(c1.pos, m1).lerp(c2.pos, m2), tgt = c0.tgt.clone().lerp(c1.tgt, m1).lerp(c2.tgt, m2);
    const enter = prog(t, T.TL.s4 - 0.3, T.TL.s4 + 1.4, eoCubic);
    pos.add(new THREE.Vector3(-(1 - enter) * 1.2, (1 - enter) * 0.6, (1 - enter) * 3.0));
    const local = (t - B[k]); pos.z -= local * 0.12; pos.x += Math.sin(t * 0.5) * 0.08;
    camera.position.copy(pos); camera.lookAt(tgt);
    phones.forEach((ph, i) => {
      const f = i === 0 ? 1 - m1 : i === 1 ? m1 * (1 - m2) : m2;
      ph.g.position.y = ph.d.pos[1] + Math.sin(t * 0.9 + i * 1.7) * 0.05 + f * 0.05;
      tmp.copy(camera.position).sub(ph.g.position); const face = Math.atan2(tmp.x, tmp.z);
      ph.g.rotation.y = lerp(ph.d.ry, face * 0.55, f) + Math.sin(t * 0.7 + i) * 0.03; ph.g.rotation.x = -0.04 + Math.sin(t * 0.6 + i) * 0.02;
      ph.scr.material.uniforms.uB.value = lerp(0.35, 0.97, f); ph.glow.material.opacity = lerp(0.15, 0.7, f);
    });
    pulses.forEach((p, j) => { const ph = ((t - B[0] - 0.4) * 0.7 + j / 3); const fr = ph - Math.floor(ph); p.u.uR.value = 0.25 + fr * 0.75; p.u.uW.value = 0.025; p.u.uOpacity.value = (t > B[0] + 0.4 ? 1 : 0) * (1 - fr) * 0.9 * (1 - m1); });
    // robot
    const ra = prog(t, B[2] + 0.35, B[2] + 1.05, eoBack); rg.visible = t > B[2] + 0.3;
    const p2 = phones[2].g.position; rg.position.set(p2.x + 1.75, p2.y - 0.05 + Math.sin(t * 1.6) * 0.06 + (1 - ra) * -0.5, p2.z + 0.45); rg.scale.setScalar(lerp(0.5, 1, ra));
    tmp.copy(camera.position).sub(rg.position); rg.rotation.y = Math.atan2(tmp.x, tmp.z) * 0.7;
    robot.u.uOpacity.value = prog(t, B[2] + 0.3, B[2] + 0.6); robot.u.uEye.value = 1.0 + bump(t, B[2] + 0.75, 0.15) * 2.0; robot.u.uRim.value = 0.8; robot.u.uSweep.value = lerp(-0.6, 2.2, prog(t, B[2] + 1.0, B[2] + 1.8));
    rHalo.position.copy(rg.position).add(new THREE.Vector3(0, 0, -0.5)); rHalo.material.opacity = robot.u.uOpacity.value * 0.9; rHalo.quaternion.copy(camera.quaternion);
  }
  return { scene, camera, update };
}

// =====================================================================
// SCENE D: BRAND REVEAL
// =====================================================================
function buildLogo(T) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 800);
  const bg = bgSphere(0x020818, 0x000206, 0x1458d0); bg.u.uDir.value.set(0, 0.12, -1).normalize(); scene.add(bg.mesh);
  const dust = makeParticles(600, 51, [-14, 14, -6, 8, -14, 2], { color: 0x9fdcff, maxSize: 20, minSize: 3 }); scene.add(dust.mesh);
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x0a1630, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.0); key.position.set(-3, 4, 7); scene.add(key);
  const fill = new THREE.DirectionalLight(0x6fb8ff, 0.3); fill.position.set(5, -2, 4); scene.add(fill);
  const glint = new THREE.PointLight(0xffffff, 0, 14, 2); const top = new THREE.DirectionalLight(0x9fd0ff, 0.5); top.position.set(0, 6, 1); scene.add(top); scene.add(glint);
  const logo = new THREE.Group(); logo.position.set(0, 1.05, 0); scene.add(logo);
  const inner = new THREE.Group(); logo.add(inner); inner.scale.setScalar(0.6);
  const baseGeo = new THREE.ExtrudeGeometry(rrSmooth(4, 4, 0.9), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8, curveSegments: 32 }); baseGeo.translate(0, 0, -0.3);
  const baseMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(1 / 255, 92 / 255, 188 / 255, THREE.SRGBColorSpace), metalness: 0.05, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.3 });
  baseMat.emissive.copy(baseMat.color).multiplyScalar(0.55); const base = new THREE.Mesh(baseGeo, baseMat); inner.add(base);
  const sh = logoShapes(); const tOpt = { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 5, curveSegments: 32 };
  const white = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(243 / 255, 242 / 255, 243 / 255, THREE.SRGBColorSpace), roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.22 });
  const green = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(94 / 255, 209 / 255, 143 / 255, THREE.SRGBColorSpace), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.22 });
  white.emissive.copy(white.color).multiplyScalar(0.5); green.emissive.copy(green.color).multiplyScalar(0.5);
  const tileDefs = [['tl', white, [-5, 4, 6], 0.0], ['tr', white, [5, 4, 6], 0.14], ['bl', white, [-5, -4, 6], 0.28], ['br', green, [5, -4, 6], 0.48]];
  const tiles = tileDefs.map(([k, m, from, delay]) => { const geo = new THREE.ExtrudeGeometry(sh[k], tOpt); const mesh = new THREE.Mesh(geo, m); inner.add(mesh); return { mesh, from: new THREE.Vector3(...from), delay }; });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(40,130,255,0.5)'], [0.4, 'rgba(20,80,220,0.14)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(0, 1.05, -1.5); scene.add(halo);
  const ring = makeRing(0x6fd0ff, 4); ring.mesh.position.set(0, 1.05, -0.4); scene.add(ring.mesh);
  function update(t) {
    const s = T.TL.s6; dust.u.uTime.value = t; dust.u.uOpacity.value = 0.55;
    const a = prog(t, s, s + 6, x => x);
    camera.position.set(lerp(0.6, 0, eoCubic(a)), lerp(0.2, 0.05, a), lerp(13.6, 12.2, eoCubic(a))); camera.lookAt(0, 0.12, 0);
    const bA = prog(t, s + 0.05, s + 0.85, eoBack);
    inner.scale.setScalar(0.6 * lerp(0.2, 1, bA)); base.material.opacity = 1;
    logo.rotation.y = lerp(-0.75, 0, prog(t, s, s + 2.2, eoExpo)) + Math.sin(t * 0.6) * 0.015; logo.rotation.x = lerp(0.25, 0, prog(t, s, s + 2.2, eoExpo));
    base.visible = t > s;
    tiles.forEach(tl => { const ta = prog(t, s + 0.35 + tl.delay, s + 1.05 + tl.delay, eoExpo); tl.mesh.position.copy(tl.from).multiplyScalar(1 - ta); tl.mesh.position.z += 0.2 + (1 - ta) * 0;
      tl.mesh.rotation.set((1 - ta) * 1.4, (1 - ta) * -1.8, (1 - ta) * 0.8); tl.mesh.visible = t > s + 0.35 + tl.delay; });
    glint.position.set(lerp(-5, 5, prog(t, s + 2.0, s + 2.9, eio)), 1.6, 2.2); glint.intensity = bump(t, s + 2.45, 0.35) * 14;
    halo.material.opacity = prog(t, s, s + 1.2) * 0.55 + bump(t, s + 1.55, 0.2) * 0.6;
    const rp = prog(t, s + 1.5, s + 2.6, eoCubic); ring.u.uR.value = 0.25 + rp * 0.75; ring.u.uW.value = 0.015 + rp * 0.02; ring.u.uOpacity.value = t > s + 1.5 ? (1 - rp) * 1.2 : 0;
    ring.mesh.quaternion.copy(camera.quaternion);
  }
  return { scene, camera, update };
}

// =====================================================================
// COMPOSITOR
// =====================================================================
class MixPass extends Pass {
  constructor() { super(); this.u = { tA: { value: null }, tB: { value: null }, p: { value: 0 } };
    this.fsq = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VS_UV, fragmentShader: `varying vec2 vUv; uniform sampler2D tA,tB; uniform float p; void main(){ gl_FragColor = mix(texture2D(tA,vUv), texture2D(tB,vUv), p); }` })); }
  render(r, writeBuffer) { r.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.fsq.render(r); }
}
const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFlash: { value: 0 }, uZoom: { value: 0 }, uBlurX: { value: 0 }, uFade: { value: 0 }, uCA: { value: 0.012 }, uRes: { value: new THREE.Vector2(W, H) }, uExpo: { value: 1 } },
  vertexShader: VS_UV,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uTime,uFlash,uZoom,uBlurX,uFade,uCA,uExpo; uniform vec2 uRes;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    vec3 sclip(vec3 x){ vec3 k = 0.82 + 0.18*(1.0-exp(-(x-0.82)/0.18)); return mix(x, k, step(0.82, x)); }
    vec3 toSRGB(vec3 c){ c = clamp(c,0.0,1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4))-0.055, step(0.0031308, c)); }
    void main(){ vec2 uv=vUv; vec2 c=uv-0.5; vec3 col;
      if(uZoom>0.0005 || abs(uBlurX)>0.0005){ vec3 acc=vec3(0.0); for(int i=0;i<24;i++){ float f=float(i)/23.0-0.5; vec2 o=c*uZoom*f + vec2(uBlurX*f,0.0); acc+=texture2D(tDiffuse, uv-o).rgb; } col=acc/24.0; }
      else { float ca=uCA*dot(c,c); col.r=texture2D(tDiffuse, uv-c*ca).r; col.g=texture2D(tDiffuse, uv).g; col.b=texture2D(tDiffuse, uv+c*ca).b; }
      col *= uExpo;
      col += uFlash*vec3(0.7,0.88,1.0);
      float v = smoothstep(1.05, 0.28, length(c*vec2(1.0,0.9))); col *= mix(0.55, 1.0, v);
      col = sclip(col);
      col = toSRGB(col);
      col += (hash(uv*uRes + fract(uTime*7.31)*91.7) - 0.5)*0.022;
      col *= (1.0-uFade);
      gl_FragColor = vec4(col,1.0); }`
};

let SC = {};
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
const mixPass = new MixPass(); composer.addPass(mixPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.75, 0.5, 1.08); composer.addPass(bloom);
const finalPass = new ShaderPass(FinalShader); composer.addPass(finalPass);

function renderScene(s, t, rt) { const v = s.update(t); renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(s.scene, s.camera); return v; }

// ---------- DOM overlay ----------
const blocks = [
  { id: 't_intro', base: 0, out: 8.55 },
  { id: 't_ind0', base: TL.st[0], out: TL.st[1] - 0.35 }, { id: 't_ind1', base: TL.st[1], out: TL.st[2] - 0.35 }, { id: 't_ind2', base: TL.st[2], out: TL.s4 - 0.3 },
  { id: 't_ph0', base: TL.ph[0], out: TL.ph[1] - 0.3 }, { id: 't_ph1', base: TL.ph[1], out: TL.ph[2] - 0.3 }, { id: 't_ph2', base: TL.ph[2], out: TL.s5 - 0.3 },
  { id: 't_eco', base: TL.s5, out: 31.05 },
].map(b => ({ ...b, el: document.getElementById(b.id), items: [...document.getElementById(b.id).querySelectorAll('.a')].map(e => ({ e, tin: b.base + parseFloat(e.dataset.in) })) }));
const word = document.getElementById('word'); const letters = 'RESRVUS'.split('').map(ch => { const s = document.createElement('span'); s.textContent = ch; word.appendChild(s); return s; });
const brand = document.getElementById('brand'), tag = document.getElementById('tag'), url = document.getElementById('url');
function animIn(e, t, tin, dur = 0.7, dy = 26) { const a = prog(t, tin, tin + dur, eoExpo); e.style.opacity = a.toFixed(3); e.style.transform = `translateY(${((1 - a) * dy).toFixed(2)}px)`; e.style.filter = `blur(${((1 - a) * 10).toFixed(2)}px)`; }
function updateOverlay(t) {
  for (const b of blocks) {
    const vis = t > b.base - 0.1 && t < b.out + 0.4; b.el.style.opacity = vis ? 1 : 0; if (!vis) continue;
    const o = prog(t, b.out, b.out + 0.32, x => x * x);
    for (const it of b.items) { animIn(it.e, t, it.tin); if (o > 0) { it.e.style.opacity = (parseFloat(it.e.style.opacity) * (1 - o)).toFixed(3); it.e.style.transform = `translateY(${(-o * 18).toFixed(2)}px)`; it.e.style.filter = `blur(${(o * 8).toFixed(2)}px)`; } }
  }
  const s = TL.s6; brand.style.opacity = t > s ? 1 : 0;
  letters.forEach((l, i) => { const tin = s + 2.05 + i * 0.07; const a = prog(t, tin, tin + 0.9, eoExpo); l.style.opacity = a.toFixed(3); l.style.transform = `translateY(${((1 - a) * 40).toFixed(1)}px) scale(${lerp(1.15, 1, a).toFixed(3)})`; l.style.filter = `blur(${((1 - a) * 14).toFixed(1)}px)`; });
  const tr = prog(t, s + 2.05, s + 3.6, eoExpo); word.style.letterSpacing = `${lerp(0.5, 0.26, tr).toFixed(3)}em`;
  animIn(tag, t, s + 2.85, 0.9, 22); animIn(url, t, s + 3.45, 0.9, 16);
}

// ---------- main render ----------
function sceneAt(t) { if (t < TL.s3) return 'stage'; if (t < TL.s4) return 'ind'; if (t < TL.s5) return 'ph'; if (t < TL.s6) return 'stage'; return 'logo'; }
const CUTS = [TL.s3, TL.s4, TL.s5];
window.renderAt = function (t) {
  const hw = 0.24; let A = sceneAt(t), Bn = null, p = 0, zoom = 0, flash = 0;
  for (const c of CUTS) if (Math.abs(t - c) < hw) { A = sceneAt(c - 0.001); Bn = sceneAt(c + 0.001); p = eio(prog(t, c - hw, c + hw)); zoom = bump(t, c, 0.13) * 0.16; flash = bump(t, c, 0.1) * 0.16; }
  // S5 -> S6 white-blue flash
  flash += bump(t, TL.s6, 0.09) * 1.25 + (t > TL.s6 ? Math.exp(-(t - TL.s6) * 5.5) * 0.5 : 0) * (t > TL.s6 ? 1 : 0);
  zoom += bump(t, TL.s6 - 0.08, 0.12) * 0.12;
  let vel = renderScene(SC[A], t, rtA);
  if (Bn) renderScene(SC[Bn], t, rtB);
  mixPass.u.tA.value = rtA.texture; mixPass.u.tB.value = (Bn ? rtB : rtA).texture; mixPass.u.p.value = Bn ? p : 0;
  const blurX = A === 'ind' && !Bn ? clamp(Math.abs(vel || 0) * 0.0016, 0, 0.09) : 0;
  Object.assign(finalPass.uniforms.uTime, { value: t }); finalPass.uniforms.uFlash.value = flash; finalPass.uniforms.uZoom.value = zoom; finalPass.uniforms.uBlurX.value = blurX;
  finalPass.uniforms.uFade.value = prog(t, TL.end - 0.55, TL.end - 0.05) + (1 - prog(t, 0, 0.4));
  composer.render();
  updateOverlay(t);
  return true;
};

// ---------- boot ----------
(async () => {
  const [robot, booked, tables, hotel] = await Promise.all(['img/robot.png', 'img/scr_booked.png', 'img/scr_tables.png', 'img/scr_hotel.png'].map(loadTex));
  await document.fonts.load('600 40px ID'); await document.fonts.load('700 40px ID'); await document.fonts.load('300 40px ID'); await document.fonts.load('500 40px ID'); await document.fonts.ready;
  const tilesT = {}, tilesBig = {};
  for (const k of Object.keys(ICONS)) { tilesT[k] = tileTexture(k); tilesBig[k] = tileTexture(k, { iconSize: 250, lw: 15, radius: 110 }); }
  const T = { TL, robot, tiles: tilesT, tilesBig, scr: { booked, tables, hotel } };
  SC = { stage: buildStage(T), ind: buildIndustries(T), ph: buildPhones(T), logo: buildLogo(T) };
  // warm up / compile
  for (const tt of [1, 6, 10, 21, 29, 33]) window.renderAt(tt);
  window.READY = true;
})();
