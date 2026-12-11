import React from "react";
import { COLORS } from "../data/brand";
import { useLayout } from "../animations/layout";

export type Pt = [number, number];
export type Bezier = [Pt, Pt, Pt, Pt];

export const bezierPoint = ([a, b, c, d]: Bezier, t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};

const toD = ([a, b, c, d]: Bezier) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;

// Animated connection line between two devices.
export const BlueConnector: React.FC<{ curve: Bezier; progress: number; color?: string }> = ({ curve, progress, color = COLORS.blue }) => {
  const { W, H } = useLayout();
  return (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <path d={toD(curve)} stroke={color} strokeOpacity={0.18} strokeWidth={14} fill="none" strokeLinecap="round"
      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
    <path d={toD(curve)} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round"
      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
  </svg>
  );
};
