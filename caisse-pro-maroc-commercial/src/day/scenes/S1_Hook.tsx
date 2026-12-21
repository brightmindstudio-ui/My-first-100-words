import React from "react";
import { AbsoluteFill } from "remotion";
import { ASSETS, COLORS, Sfx, inter, ramp, soft, useDay, useSceneFrame } from "./common";
import { CAST, Person } from "../Person";
import { useVideoConfig } from "remotion";

// 23:30 — the end of the day, first. Open loop: "this restaurant did ONE thing differently".
export const S1Hook: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const { sub } = useDay();
  const owner = soft(f, fps, 18, 16);
  const label = ramp(f, 30, 18) * (1 - ramp(f, 128, 12));
  const loop = ramp(f, 138, 14);
  return (
    <AbsoluteFill>
      {[2, 32, 62, 92].map((t) => <Sfx key={t} at={t} src={ASSETS.sfx.tick} volume={t === 2 ? 0.5 : 0.35} />)}
      <Sfx at={138} src={ASSETS.sfx.ping} volume={0.35} />
      <div style={{ position: "absolute", top: 1015, left: 0, right: 0, textAlign: "center", fontFamily: inter, fontWeight: 600, fontSize: 40,
        color: sub, letterSpacing: 6, opacity: label }}>FERMETURE · 😌</div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, textAlign: "center", opacity: loop, transform: `scale(${0.9 + loop * 0.1})` }}>
        <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", background: COLORS.green, padding: "12px 28px", borderRadius: 40 }}>
          1 chose différente… ❓
        </span>
      </div>
      <Person look={CAST.owner} frame={f} x={380} y={1240} scale={0.9} rise={owner} pose={f > 100 ? "wave" : "idle"} mood={f > 100 ? "smile" : "calm"} />
    </AbsoluteFill>
  );
};
