// "23:30… وكلشي مرتاح" — timing. Scene lengths are design lengths (30 fps); once the
// voice-over is in, CUTS is filled from its pauses and every scene is time-scaled to fit.
import { Easing, interpolate } from "remotion";

export const DAY_FPS = 30;
export const DAY_SCENES = [
  { key: "hook", design: 199 },
  { key: "rewind", design: 60 },
  { key: "morning", design: 120 },
  { key: "loop2", design: 90 },
  { key: "rush", design: 180 },
  { key: "flow", design: 228 },
  { key: "evening", design: 150 },
  { key: "reveal", design: 255 },
  { key: "brand", design: 120 },
] as const;
export type DayKey = (typeof DAY_SCENES)[number]["key"];

// Frame where each scene starts (+ total at the end), cut on the voice-over's pauses
// (voice-over starts at VO_OFFSET). null = use design lengths.
export const VO_OFFSET = 9;
export const CUTS: number[] | null = [0, 199, 241, 379, 495, 608, 836, 965, 1220, 1352];

const starts = CUTS ?? DAY_SCENES.reduce<number[]>((acc, s) => [...acc, acc[acc.length - 1] + s.design], [0]);
export const DAY_TOTAL = starts[starts.length - 1];
export const DAY_RANGES = DAY_SCENES.map((s, i) => ({ ...s, from: starts[i], to: starts[i + 1] }));

export const sceneAt = (frame: number) => {
  const i = Math.max(0, DAY_RANGES.findIndex((r) => frame >= r.from && frame < r.to));
  const r = DAY_RANGES[frame >= DAY_TOTAL ? DAY_RANGES.length - 1 : i];
  return { key: r.key as DayKey, p: Math.min(1, Math.max(0, (frame - r.from) / (r.to - r.from))) };
};

const io = Easing.bezier(0.65, 0, 0.35, 1);
const lerp = (p: number, a: number, b: number, from: number, to: number) =>
  interpolate(p, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: io });

// Story clock, in minutes after midnight
export const storyMinutes = (key: DayKey, p: number) => {
  switch (key) {
    case "hook": return 23 * 60 + 30;
    case "rewind": return lerp(p, 0.08, 0.92, 23 * 60 + 30, 8 * 60);
    case "morning": return lerp(p, 0, 0.4, 8 * 60, 9 * 60);
    case "loop2": return lerp(p, 0.05, 0.75, 9 * 60, 13 * 60);
    case "rush": return lerp(p, 0, 1, 13 * 60, 13 * 60 + 10);
    case "flow": return lerp(p, 0, 1, 13 * 60 + 10, 13 * 60 + 20);
    case "evening": return lerp(p, 0, 0.35, 13 * 60 + 20, 21 * 60);
    case "reveal": return lerp(p, 0.5, 0.7, 21 * 60, 23 * 60 + 30);
    case "brand": return 23 * 60 + 30;
  }
};

export const fmt = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
