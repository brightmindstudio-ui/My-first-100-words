import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CAST, Person } from "../Person";
import { ASSETS, Chip, DayTitle, KIOSK_AR, ProductShot, Sfx, mix, ramp, soft, usePick, useSceneFrame, EASE_IN_OUT } from "./common";

const ITEMS = ["🍔 Burger", "🍟 Frites", "🥤 Soda", "🍕 Pizza", "🌯 Tacos", "☕ Café", "🥗 Salade", "🍗 Poulet"];

// 13:00 — the rush: orders come in from the kiosk
export const S5Rush: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const img = soft(f, fps, 6, 18);
  const kiosk = pick({ left: 230, top: 520, w: 620 }, { left: 700, top: 110, w: 520 });
  const src = { x: kiosk.left + kiosk.w * 0.45, y: kiosk.top + (kiosk.w / KIOSK_AR) * 0.25 };
  const slots = pick(
    ITEMS.map((_, i) => ({ x: i % 2 ? 690 : 50, y: 690 + Math.floor(i / 2) * 150 })),
    ITEMS.map((_, i) => ({ x: i % 2 ? 1560 : 1260, y: 200 + Math.floor(i / 2) * 140 })),
  );
  const count = Math.round(mix(ramp(f, 30, 140), 0, 47));
  const counter = soft(f, fps, 24, 16);
  return (
    <AbsoluteFill>
      {ITEMS.map((_, i) => <Sfx key={i} at={34 + i * 15} src={ASSETS.sfx.click} volume={0.32} />)}
      <DayTitle kicker="13:00" title="Le rush." delay={4} kickerColor="#E5484D" />
      <ProductShot src={ASSETS.kiosk} width={kiosk.w} aspect={KIOSK_AR}
        style={{ left: kiosk.left, top: kiosk.top, opacity: img, transform: `translateY(${(1 - img) * 120}px) scale(${1 + ramp(f, 0, 180) * 0.03})` }} />
      {ITEMS.map((t, i) => {
        const t0 = 34 + i * 15;
        const p = ramp(f, t0, 16, EASE_IN_OUT);
        const pop = soft(f, fps, t0, 12);
        if (f < t0) return null;
        const x = mix(p, src.x - 120, slots[i].x), y = mix(p, src.y, slots[i].y) - Math.sin(p * Math.PI) * 80;
        return (
          <div key={t} style={{ position: "absolute", left: x, top: y, transform: `scale(${0.4 + pop * 0.6})`, opacity: Math.min(1, pop * 1.5) }}>
            <Chip style={{ fontSize: pick(32, 30) }}>{t}</Chip>
          </div>
        );
      })}
      <div style={{ position: "absolute", ...pick({ left: 90, top: 420 }, { left: 120, top: 470 }),
        opacity: counter, transform: `scale(${0.9 + counter * 0.1})` }}>
        <Chip dark style={{ fontSize: pick(40, 38) }}>
          Commandes <span style={{ color: "#7BCB55", fontVariantNumeric: "tabular-nums" }}>{count}</span>
        </Chip>
      </div>
      <Person look={CAST.hijab} frame={f} x={40} y={1250} scale={0.85} rise={soft(f, fps, 14, 14)} pose="tap" mood="smile" />
      <Person look={CAST.cap} frame={f} phase={30} x={790} y={1310} scale={0.72} rise={soft(f, fps, 26, 14)} mood="smile" flip />
    </AbsoluteFill>
  );
};
