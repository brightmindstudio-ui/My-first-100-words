import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CAST, Person } from "../Person";
import { ASSETS, DayTitle, OrderCard, POS_AR, ProductShot, Sfx, ramp, soft, usePick, useSceneFrame } from "./common";

export const S7Evening: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const img = soft(f, fps, 30, 20);
  const card = soft(f, fps, 62, 16);
  const rows = [ramp(f, 80, 14), ramp(f, 90, 14), ramp(f, 100, 14)];
  const done = ramp(f, 116, 16);
  return (
    <AbsoluteFill>
      <Sfx at={26} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={116} src={ASSETS.sfx.success} volume={0.45} />
      <DayTitle kicker="21:00" title="Le dîner." delay={34} kickerColor="#143247" />
      <ProductShot src={ASSETS.pos} width={pick(940, 880)} aspect={POS_AR}
        style={{ ...pick({ left: 70, top: 470 }, { left: 950, top: 190 }), opacity: img, transform: `translateY(${(1 - img) * 100}px) scale(${1 + ramp(f, 0, 150) * 0.04})` }} />
      <OrderCard title="Commande #128" subtitle="Caisse" rows={["2 × Burger", "2 × Frites", "2 × Soda"]} rowsP={rows}
        status="Encaissée" statusDone={done}
        style={{ position: "absolute", ...pick({ left: 60, width: 620, top: 1205 }, { left: 120, width: 700, top: 430 }),
          background: "rgba(255,255,255,0.97)", opacity: card, transform: `translateY(${(1 - card) * 60}px) scale(${0.94 + card * 0.06})` }} />
      <Person look={CAST.owner} frame={f} x={700} y={1265} scale={0.78} rise={soft(f, fps, 50, 16)} pose={f > 116 ? "thumbs" : "idle"} mood="smile" />
    </AbsoluteFill>
  );
};
