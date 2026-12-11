// Scene timing in frames (30 fps), derived from the tightened voice-over
// (scripts/tighten-vo.py -> voMap.json). Cuts sit on the natural pauses of the voice.
import voMap from "./voMap.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const VO_OFFSET = 6; // voice-over starts at 0.2 s
export const OVERLAP = 6; // fast cross-dissolve between scenes
const TAIL = 2.2; // seconds of logo after the last word

// Original voice-over time (s) -> time in the tightened voice-over (s)
export const voTime = (t: number) => {
  const segs = voMap.segments;
  let s = segs[0];
  for (const x of segs) if (x.origStart <= t) s = x;
  const inside = Math.min(t, s.origEnd) - s.origStart;
  return s.newStart + Math.max(0, inside) / voMap.speed;
};
const fr = (origSeconds: number) => VO_OFFSET + Math.round(voTime(origSeconds) * FPS);

export const VO_END = VO_OFFSET + Math.round(voMap.duration * FPS);
export const TOTAL_FRAMES = VO_END + Math.round(TAIL * FPS);

// Pauses in the original voice-over used as scene cuts
const cuts = [9.77, 25.46, 37.3, 47.5, 57.62].map(fr);

export const SCENES = {
  hook: { from: 0, to: cuts[0], design: 306 },
  kiosk: { from: cuts[0], to: cuts[1], design: 471 },
  pos: { from: cuts[1], to: cuts[2], design: 354 },
  kds: { from: cuts[2], to: cuts[3], design: 306 },
  ecosystem: { from: cuts[3], to: cuts[4], design: 306 },
  brand: { from: cuts[4], to: TOTAL_FRAMES, design: 297 },
} as const;
// `design` = the length each scene's animation was designed for; it is time-scaled to fit.
