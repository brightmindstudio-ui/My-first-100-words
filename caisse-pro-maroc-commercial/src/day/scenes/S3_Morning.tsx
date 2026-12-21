import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CAST, Person } from "../Person";
import { ASSETS, DayTitle, Notification, POS_AR, ProductShot, Sfx, ramp, soft, usePick, useSceneFrame } from "./common";

export const S3Morning: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const img = soft(f, fps, 18, 20);
  const notif = soft(f, fps, 58, 15);
  return (
    <AbsoluteFill>
      <Sfx at={16} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={58} src={ASSETS.sfx.success} volume={0.4} />
      <DayTitle kicker="09:00" title="Ouverture." delay={14} />
      <ProductShot src={ASSETS.pos} width={pick(860, 880)} aspect={POS_AR}
        style={{ ...pick({ left: 110, top: 440 }, { left: 950, top: 190 }), opacity: img, transform: `translateY(${(1 - img) * 100}px) scale(${1 + ramp(f, 0, 120) * 0.04})` }} />
      <div style={{ position: "absolute", ...pick({ left: 70, right: 70, top: 1115 }, { left: 120, width: 700, top: 470 }), opacity: notif, transform: `translateY(${(1 - notif) * 60}px)` }}>
        <Notification tone="green" title="Caisse tactile" text="Caisse prête" check={ramp(f, 62, 14)} />
      </div>
      <Person look={CAST.owner} frame={f} x={650} y={1300} scale={0.78} rise={soft(f, fps, 40, 16)} pose={f > 70 ? "thumbs" : "idle"} mood="happy" />
    </AbsoluteFill>
  );
};
