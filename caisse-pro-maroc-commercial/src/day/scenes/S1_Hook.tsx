import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ASSETS, KDS_AR, KIOSK_AR, POS_AR, ProductShot, Sfx, inter, ramp, soft, useDay, usePick, useSceneFrame } from "./common";

// 23:30 — the end of the day, first. Open loop: "this restaurant did ONE thing differently".
export const S1Hook: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const { sub } = useDay();
  const a = soft(f, fps, 34, 18), b = soft(f, fps, 42, 18), c = soft(f, fps, 50, 18);
  const label = ramp(f, 30, 18);
  return (
    <AbsoluteFill>
      <Sfx at={2} src={ASSETS.sfx.tick} volume={0.5} />
      <Sfx at={32} src={ASSETS.sfx.tick} volume={0.35} />
      <Sfx at={62} src={ASSETS.sfx.tick} volume={0.35} />
      <Sfx at={92} src={ASSETS.sfx.tick} volume={0.35} />
      <div style={{ position: "absolute", ...pick({ top: 1160, left: 0, right: 0, textAlign: "center" as const }, { top: 540, left: 1018 }),
        fontFamily: inter, fontWeight: 600, fontSize: pick(40, 40), color: sub, letterSpacing: 6, opacity: label }}>
        FERMETURE · 😌
      </div>
      <ProductShot src={ASSETS.kiosk} width={pick(210, 170)} aspect={KIOSK_AR} radius={26}
        style={{ ...pick({ left: 120, top: 1260 }, { left: 1020, top: 640 }), opacity: a, transform: `translateY(${(1 - a) * 40}px)` }} />
      <ProductShot src={ASSETS.pos} width={pick(330, 290)} aspect={POS_AR} radius={26}
        style={{ ...pick({ left: 365, top: 1310 }, { left: 1215, top: 670 }), opacity: b, transform: `translateY(${(1 - b) * 40}px)` }} />
      <ProductShot src={ASSETS.kds} width={pick(250, 300)} aspect={KDS_AR} radius={26}
        style={{ ...pick({ left: 720, top: 1350 }, { left: 1530, top: 700 }), opacity: c, transform: `translateY(${(1 - c) * 40}px)` }} />
    </AbsoluteFill>
  );
};
