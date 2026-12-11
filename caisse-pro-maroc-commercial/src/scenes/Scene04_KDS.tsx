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
import { usePick } from "../animations/layout";

// SCENE 04 — The kitchen display receives the order and the order gets ready.
export const Scene04KDS: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();

  const img = soft(f, fps, 10, 20);
  const push = interpolate(f, [0, 320], [1.0, 1.06]);

  const tin = ramp(f, 6, 40, EASE_IN_OUT);
  const tokenX = mix(tin, pick(1180, 2000), pick(540, 460));
  const tokenY = mix(tin, pick(200, 100), pick(1300, 650)) - Math.sin(tin * Math.PI) * 120;
  const absorb = ramp(f, 46, 14);

  const card = soft(f, fps, 50, 16);
  const rows = [ramp(f, 76, 16), ramp(f, 90, 16)];
  const progress = interpolate(f, [100, 218], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const done = ramp(f, 220, 18);

  return (
    <AbsoluteFill>
      <Sfx at={6} src={ASSETS.sfx.whoosh} volume={0.35} />
      <Sfx at={46} src={ASSETS.sfx.ping} volume={0.35} />
      <Sfx at={220} src={ASSETS.sfx.success} volume={0.45} />

      <SceneTitle index={COPY.kds.index} label={COPY.kds.label} title={COPY.kds.title} delay={12} />

      <ProductShot src={ASSETS.kds} width={pick(1000, 960)} aspect={1344 / 756}
        style={{ left: pick(40, 900), top: pick(520, 250), opacity: img, transform: `translateY(${(1 - img) * 120}px) scale(${push})` }} />

      <OrderCard
        title={COPY.pos.ticket} subtitle="Cuisine" rows={["1 × Burger", "1 × Frites"]} rowsP={rows}
        status={done > 0.5 ? COPY.kds.status2 : COPY.kds.status1} statusDone={done} progress={progress}
        headerColor={done > 0.5 ? COLORS.green : COLORS.blue}
        style={{ position: "absolute", ...pick({ left: 110, right: 110, top: 1180 }, { left: 120, width: 680, top: 450 }), opacity: card, transform: `translateY(${(1 - card) * 60}px) scale(${0.94 + card * 0.06})` }}
      />

      {f < 62 ? <OrderToken x={tokenX} y={tokenY} scale={1 - absorb} opacity={1 - absorb} /> : null}
    </AbsoluteFill>
  );
};
