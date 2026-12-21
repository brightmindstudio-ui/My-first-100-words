import React from "react";
import { AbsoluteFill } from "remotion";
import { ASSETS, COLORS, Sfx, inter, ramp, usePick, useSceneFrame } from "./common";

// ⏪ back to the morning
export const S2Rewind: React.FC = () => {
  const f = useSceneFrame();
  const pick = usePick();
  const a = ramp(f, 0, 10) * (1 - ramp(f, 48, 12));
  return (
    <AbsoluteFill>
      <Sfx at={0} src={ASSETS.sfx.rewind} volume={0.6} />
      <div style={{ position: "absolute", ...pick({ top: 1160, left: 0, right: 0, textAlign: "center" as const }, { top: 540, left: 1018 }),
        opacity: a, fontFamily: inter, fontWeight: 800, fontSize: 44, color: COLORS.blue, letterSpacing: 8 }}>
        ⏪ REWIND
      </div>
    </AbsoluteFill>
  );
};
