// Scene timing in frames (30 fps). Cuts sit on the natural pauses of the voice-over.
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const VO_OFFSET = 12; // voice-over starts at 0.4 s
export const OVERLAP = 12; // cross-dissolve length between scenes

export const SCENES = {
  hook: { from: 0, to: 306 },
  kiosk: { from: 306, to: 777 },
  pos: { from: 777, to: 1131 },
  kds: { from: 1131, to: 1437 },
  ecosystem: { from: 1437, to: 1743 },
  brand: { from: 1743, to: 2040 },
} as const;

export const TOTAL_FRAMES = 2040; // 68 s
