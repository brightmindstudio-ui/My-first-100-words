import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS } from "../data/brand";

// White studio with very soft drifting blue/green light.
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const x1 = 30 + Math.sin(f / 90) * 8;
  const y1 = 18 + Math.cos(f / 110) * 5;
  const x2 = 75 + Math.cos(f / 100) * 7;
  const y2 = 78 + Math.sin(f / 120) * 5;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x1}% ${y1}%, ${COLORS.pale}AA 0%, transparent 42%),
          radial-gradient(circle at ${x2}% ${y2}%, ${COLORS.green}1A 0%, transparent 38%),
          linear-gradient(180deg, ${COLORS.white} 0%, ${COLORS.ice} 100%)`,
      }}
    />
  );
};
