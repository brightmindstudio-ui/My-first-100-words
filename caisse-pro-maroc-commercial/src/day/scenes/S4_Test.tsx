import React from "react";
import { AbsoluteFill, interpolateColors } from "remotion";
import { ASSETS, Sfx, inter, ramp, useDay, usePick, useSceneFrame } from "./common";

// Open loop 2: "the real test starts at 13:00"
export const S4Test: React.FC = () => {
  const f = useSceneFrame();
  const pick = usePick();
  const { tension } = useDay();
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
    </AbsoluteFill>
  );
};
