import { Easing, interpolate, spring } from "remotion";

export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // smooth "out-expo"-like
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (frame: number, start: number, dur: number, easing = EASE) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const soft = (frame: number, fps: number, delay = 0, damping = 18) =>
  spring({ frame: frame - delay, fps, config: { damping, mass: 0.9, stiffness: 110 } });

export const mix = (p: number, a: number, b: number) => a + (b - a) * p;
