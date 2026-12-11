import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../data/brand";
import { SUBTITLES } from "../data/subtitles";
import { FPS, VO_OFFSET, voTime } from "../data/timeline";
import { arabic } from "../fonts";
import { usePick } from "../animations/layout";

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const pick = usePick();
  const cur = SUBTITLES.map((s) => ({
    ...s, a: VO_OFFSET + voTime(s.from) * FPS, b: VO_OFFSET + voTime(s.to) * FPS,
  })).find((s) => f >= s.a - 2 && f < s.b);
  if (!cur) return null;
  const p = interpolate(f, [cur.a - 2, cur.a + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: pick(70, 40) }}>
      <div style={{
        direction: "rtl", maxWidth: pick(940, 1400), textAlign: "center", padding: "16px 34px", borderRadius: 28,
        background: "rgba(20,50,71,0.88)", color: COLORS.white, fontFamily: arabic, fontWeight: 700,
        fontSize: pick(48, 42), lineHeight: 1.45, opacity: p, transform: `translateY(${(1 - p) * 12}px)`,
        boxShadow: "0 14px 40px rgba(20,50,71,0.25)",
      }}>{cur.text}</div>
    </AbsoluteFill>
  );
};
