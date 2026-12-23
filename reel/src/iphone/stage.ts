import { Easing, interpolate, spring } from "remotion";
import T from "./timeline.json";
export { T };
export const FPS = T.fps;
/** Phone outline in the plate (public/iphone/plate.jpg), from the crop in scripts/iphone_plate.py. A new picture needs PHONE and SCREEN measured again. */
export const PHONE = { x: 183, y: 372, w: 714, h: 1465, r: 112 };
/** Interface code is written on a 390-unit wide screen. */
export const SW = 390;
export const SCREEN = { x: 208, y: 399, w: 666, h: 1413, r: 88 };
export const U = SCREEN.w / SW, SH = SCREEN.h / U;
export const toCanvas = (x: number, y: number) => [SCREEN.x + x * U, SCREEN.y + y * U];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1), INOUT = Easing.bezier(0.65, 0, 0.25, 1), LIN = (n: number) => n;
export const tw = (t: number, a: number, b: number, v0 = 0, v1 = 1, easing: (n: number) => number = INOUT) => interpolate(t, [a, b], [v0, v1], { ...clamp, easing });
/** quick spring, about 8 % overshoot */
export const pop = (t: number, at: number, damping = 15, stiffness = 210) => (t < at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.7 } }));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0..1..0 pulse */
export const hump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));
