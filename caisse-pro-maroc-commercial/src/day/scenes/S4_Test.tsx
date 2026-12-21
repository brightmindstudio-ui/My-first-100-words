import React from "react";
import { AbsoluteFill, interpolateColors } from "remotion";
import { useVideoConfig } from "remotion";
import { CAST, Person } from "../Person";
import { ASSETS, Sfx, inter, ramp, soft, useDay, usePick, useSceneFrame } from "./common";

// Open loop 2: "the real test starts at 13:00"
export const S4Test: React.FC = () => {
  const f = useSceneFrame();
  const pick = usePick();
  const { tension } = useDay();
  const { fps } = useVideoConfig();
  const crowd = [CAST.hijab, CAST.cap, CAST.grey, CAST.bun];
  const a = ramp(f, 10, 16) * (1 - ramp(f, 80, 10));
  return (
    <AbsoluteFill>
      <Sfx at={4} src={ASSETS.sfx.riser} volume={0.55} />
      <Sfx at={8} src={ASSETS.sfx.tick} volume={0.4} />
      <div style={{ position: "absolute", ...pick({ top: 190 }, { top: 70 }), left: 0, right: 0, textAlign: "center", opacity: a,
        transform: `scale(${0.95 + a * 0.05})` }}>
        <span style={{ fontFamily: inter, fontWeight: 800, fontSize: pick(46, 40), letterSpacing: 6, padding: "14px 30px", borderRadius: 50,
          color: "#fff", background: interpolateColors(tension, [0, 1], ["#143247", "#E5484D"]) }}>
          ⚠️ LE VRAI TEST
        </span>
      </div>
      {crowd.map((c, i) => (
        <Person key={i} look={c} frame={f} phase={i * 23} x={-10 + i * 210} y={1330} scale={0.7} rise={soft(f, fps, 30 + i * 7, 14)} mood="focus" flip={i % 2 === 1} />
      ))}
      <Person look={CAST.owner} frame={f} x={830} y={1330} scale={0.7} rise={soft(f, fps, 58, 14)} mood={tension > 0.4 ? "stressed" : "smile"} />
    </AbsoluteFill>
  );
};
