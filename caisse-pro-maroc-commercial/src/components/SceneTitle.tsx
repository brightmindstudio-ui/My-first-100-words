import React from "react";
import { useSceneFrame as useCurrentFrame } from "../animations/timeScale";
import { COLORS } from "../data/brand";
import { inter, montserrat } from "../fonts";
import { ramp } from "../animations/easing";

export const SceneTitle: React.FC<{ index: string; label: string; title: string; delay?: number; top?: number }> = ({
  index, label, title, delay = 0, top = 150,
}) => {
  const f = useCurrentFrame();
  const a = ramp(f, delay, 22);
  const b = ramp(f, delay + 8, 26);
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
        <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 26, color: "#fff", background: COLORS.blue, borderRadius: 40, padding: "8px 18px" }}>
          {index}
        </div>
        <div style={{ fontFamily: inter, fontWeight: 600, fontSize: 30, color: COLORS.blue, letterSpacing: 4, textTransform: "uppercase" }}>
          {label}
        </div>
      </div>
      <div
        style={{
          marginTop: 26, fontFamily: montserrat, fontWeight: 800, fontSize: 92, lineHeight: 1.05, color: COLORS.navy,
          letterSpacing: -2, opacity: b, transform: `translateY(${(1 - b) * 40}px)`, filter: `blur(${(1 - b) * 10}px)`,
        }}
      >
        {title}
      </div>
    </div>
  );
};
