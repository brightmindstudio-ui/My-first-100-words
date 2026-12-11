import React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { useSceneFrame } from "../animations/timeScale";
import { ASSETS, COLORS } from "../data/brand";
import { COPY } from "../data/script";
import { ramp, soft, EASE_IN_OUT, mix } from "../animations/easing";
import { SceneTitle } from "../components/SceneTitle";
import { ProductShot } from "../components/ProductShot";
import { OrderCard } from "../components/OrderCard";
import { OrderToken } from "../components/OrderToken";
import { Sfx } from "../audio/Sfx";

// SCENE 03 — The order lands on the touchscreen register.
export const Scene03POS: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();

  const img = soft(f, fps, 10, 20);
  const push = interpolate(f, [0, 360], [1, 1.05]);

  const tin = ramp(f, 8, 40, EASE_IN_OUT);
  const tokenX = mix(tin, -100, 540);
  const tokenY = mix(tin, 500, 1380) - Math.sin(tin * Math.PI) * 200;
  const absorb = ramp(f, 50, 14);

  const card = soft(f, fps, 54, 16);
  const rows = [ramp(f, 80, 16), ramp(f, 94, 16)];
  const done = ramp(f, 150, 18);

  const out = ramp(f, 300, 40, EASE_IN_OUT);
  const tokenOutY = mix(out, 1500, 2100);
  const tokenOutX = mix(out, 540, 900);

  return (
    <AbsoluteFill>
      <Sfx at={8} src={ASSETS.sfx.whoosh} volume={0.35} />
      <Sfx at={50} src={ASSETS.sfx.click} volume={0.4} />
      <Sfx at={150} src={ASSETS.sfx.success} volume={0.4} />
      <Sfx at={298} src={ASSETS.sfx.whoosh} volume={0.35} />

      <SceneTitle index={COPY.pos.index} label={COPY.pos.label} title={COPY.pos.title} delay={12} />

      <ProductShot src={ASSETS.pos} width={960} aspect={1152 / 864}
        style={{ left: 60, top: 470, opacity: img, transform: `translateY(${(1 - img) * 120}px) scale(${push})` }} />

      <OrderCard
        title={COPY.pos.ticket} subtitle="Borne" rows={["1 × Burger", "1 × Frites"]} rowsP={rows}
        status={COPY.pos.received} statusDone={done}
        style={{ position: "absolute", left: 110, right: 110, top: 1260, opacity: card * (1 - out), transform: `translateY(${(1 - card) * 60 + out * 40}px) scale(${0.94 + card * 0.06})` }}
      />

      {f < 66 ? <OrderToken x={tokenX} y={tokenY} scale={1 - absorb} opacity={1 - absorb} /> : null}
      {f > 296 ? <OrderToken x={tokenOutX} y={tokenOutY} scale={ramp(f, 296, 10)} /> : null}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(circle at 50% 72%, ${COLORS.blue}22, transparent 30%)`, opacity: Math.sin(absorb * Math.PI) }} />
    </AbsoluteFill>
  );
};
