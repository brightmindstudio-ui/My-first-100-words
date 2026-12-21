import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { useDay } from "./DayContext";

// Background that follows the story clock: morning white → afternoon blue → night navy.
const H = [0, 6, 8, 12.5, 17, 19, 20.5, 24];
const TOP = ["#08192A", "#08192A", "#FFFFFF", "#FFFFFF", "#F3F9FD", "#2C5F82", "#0B1F30", "#08192A"];
const BOT = ["#143247", "#143247", "#E3F2FC", "#EAF6FD", "#CFE7F6", "#7FB8D9", "#17405C", "#143247"];

export const Sky: React.FC = () => {
  const { hour, tension, night } = useDay();
  const f = useCurrentFrame();
  const top = interpolateColors(hour, H, TOP);
  const bot = interpolateColors(hour, H, BOT);
  const gx = 30 + Math.sin(f / 80) * 10;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bot} 100%)` }} />
      {/* soft light (sun by day, blue glow by night) */}
      <AbsoluteFill style={{
        background: `radial-gradient(circle at ${gx}% 18%, ${night > 0.5 ? "rgba(7,143,190,0.35)" : "rgba(220,238,255,0.9)"} 0%, transparent 45%),
          radial-gradient(circle at 80% 85%, rgba(123,203,85,${0.10 + night * 0.08}) 0%, transparent 40%)`,
      }} />
      {/* 13:00 tension: red vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(229,72,77,0.55) 100%)", opacity: tension * 0.6 }} />
    </AbsoluteFill>
  );
};
