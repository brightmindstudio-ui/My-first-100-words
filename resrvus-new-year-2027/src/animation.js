// Time helpers: every value in the film is a pure function of t.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;
function bezier(x1, y1, x2, y2) {
  const f = (a, b, u) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; f(x1, x2, m) < x ? lo = m : hi = m; } return f(y1, y2, (lo + hi) / 2); };
}
const Ease = {
  page: bezier(.65, 0, .12, 1), out: bezier(.16, 1, .3, 1), soft: bezier(.33, 0, .2, 1), io: bezier(.6, 0, .4, 1), lin: x => clamp(x),
  spring: x => x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(9 * x) * (x < 1.4 ? 1 : 0), // overshoots about 9%, then rests
};
const seg = (t, a, b, e = Ease.soft) => e === Ease.spring ? e((t - a) / (b - a)) : e(clamp((t - a) / (b - a)));
const pulse = (t, a, b, c, d, e1 = Ease.out, e2 = Ease.soft) => seg(t, a, b, e1) * (1 - seg(t, c, d, e2));
const mix = (A, B, p) => { const o = {}; for (const k in A) o[k] = typeof A[k] === 'number' ? lerp(A[k], B[k], p) : (p < .5 ? A[k] : B[k]); return o; };
const press = (t, at) => 1 - .045 * pulse(t, at - .05, at + .02, at + .03, at + .28, Ease.soft, Ease.out);
// t-keyed path: [[t, value], ...]
const track = (t, keys, e = Ease.io) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const p = e((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return keys[i - 1][1].map((v, k) => lerp(v, keys[i][1][k], p)); } return keys[keys.length - 1][1]; };
const el = (parent, cls = '', html = '', css = '') => { const d = document.createElement('div'); d.className = 'a ' + cls; d.innerHTML = html; d.style.cssText = css; parent.appendChild(d); return d; };
function put(d, { x = 0, y = 0, w, h, s = 1, o = 1, r }) {
  const st = d.style; st.visibility = o <= .002 ? 'hidden' : 'visible'; st.opacity = o; st.transform = `translate(${x.toFixed(3)}px,${y.toFixed(3)}px)` + (s !== 1 ? ` scale(${s.toFixed(5)})` : '');
  if (w !== undefined) st.width = w.toFixed(2) + 'px'; if (h !== undefined) st.height = h.toFixed(2) + 'px'; if (r !== undefined) st.borderRadius = r.toFixed(2) + 'px';
}
