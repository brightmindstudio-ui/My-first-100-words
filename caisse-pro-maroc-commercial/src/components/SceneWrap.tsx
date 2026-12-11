import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { OVERLAP } from "../data/timeline";

// Cross-dissolve with a touch of blur/scale at scene boundaries.
export const SceneWrap: React.FC<{ children: React.ReactNode; first?: boolean; last?: boolean }> = ({ children, first, last }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inP = first ? 1 : interpolate(f, [0, OVERLAP], [0, 1], { extrapolateRight: "clamp" });
  const outP = last ? 1 : interpolate(f, [durationInFrames - OVERLAP, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  const p = Math.min(inP, outP);
  return (
    <AbsoluteFill style={{ opacity: p, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined, transform: `scale(${1 + (1 - outP) * 0.04 + (1 - inP) * -0.03})` }}>
      {children}
    </AbsoluteFill>
  );
};
