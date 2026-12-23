import { Easing, interpolate, spring } from "remotion";
import plate from "./plate.json";
import T from "./timeline.json";

export { T };
export const FPS = T.fps;
export const [PW, PH] = plate.photo;
/** Logical size of the iPhone screen. All interface code is written in these units. */
export const SW = 390, SH = 880, RASTER = 2;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------------------------------------------------------- easing (time in seconds)
export const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.65, 0, 0.25, 1), LIN = (n: number) => n;
export const tw = (t: number, a: number, b: number, v0 = 0, v1 = 1, easing: (n: number) => number = INOUT) => interpolate(t, [a, b], [v0, v1], { ...clamp, easing });
/** spring with about 8 % overshoot */
export const pop = (t: number, at: number, damping = 15, stiffness = 130) => (t < at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.8 } }));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- camera: monotone cubic through the keyframes, so it never stops or overshoots
const K = T.camera as number[][];
const curve = (col: number, f: (v: number) => number = LIN, g: (v: number) => number = LIN) => {
  const x = K.map((k) => k[0]), y = K.map((k) => f(k[col])), n = x.length;
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  const m = x.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (t: number) => {
    let i = 0; while (i < n - 2 && t > x[i + 1]) i++;
    const h = x[i + 1] - x[i], u = Math.min(1, Math.max(0, (t - x[i]) / h)), u2 = u * u, u3 = u2 * u;
    return g((2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * y[i + 1] + (u3 - u2) * h * m[i + 1]);
  };
};
const cx = curve(1), cy = curve(2), cs = curve(3, Math.log, Math.exp);
export const camera = (t: number) => ({ x: cx(t), y: cy(t), s: cs(t) });
export type Cam = ReturnType<typeof camera>;
/** photo point -> canvas point */
export const toCanvas = (c: Cam, [x, y]: number[]) => [540 + (x - c.x) * c.s, 960 + (y - c.y) * c.s];

// ---------------------------------------------------------------- homography: screen units -> photo pixels
const solve = (w: number, h: number, q: number[][]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const D = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / D, k = (dx1 * sy - sx * dy1) / D;
  return [(x1 - x0 + g * x1) / w, (x3 - x0 + k * x3) / h, x0, (y1 - y0 + g * y1) / w, (y3 - y0 + k * y3) / h, y0, g / w, k / h];
};
const css = (m: number[]) => `matrix3d(${[m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1].map((v) => v.toFixed(10)).join(",")})`;
export const SCREEN_CSS = css(solve(SW * RASTER, SH * RASTER, plate.screen));
/** mirror image on the glass table: the bottom of the screen comes first */
export const MIRROR_CSS = css(solve(SW * RASTER, SH * RASTER, [[540, 3480], [1078, 3470], [1069, 2327], [546, 2356]]));
const H = solve(SW, SH, plate.screen);
export const uiToPhoto = (x: number, y: number) => { const w = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; };
export const uiToCanvas = (c: Cam, x: number, y: number) => toCanvas(c, uiToPhoto(x, y));
export { plate };
