import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ASSETS, Bezier, BlueConnector, COLORS, CheckIcon, Chip, KDS_AR, KIOSK_AR, POS_AR, OrderToken, ProductShot, Sfx, bezierPoint, inter, montserrat, ramp, soft, useDay, usePick, useSceneFrame, EASE_IN_OUT } from "./common";

const V = {
  A: [[245, 560], [245, 470], [740, 470], [740, 600]] as Bezier,
  B: [[740, 1010], [740, 1090], [640, 1090], [640, 1170]] as Bezier,
};
const L = {
  A: [[425, 515], [500, 470], [530, 470], [600, 515]] as Bezier,
  B: [[1105, 515], [1180, 470], [1210, 470], [1280, 515]] as Bezier,
};

// One order travels Borne → Caisse → KDS, then it is ready (closes loop 2)
export const S6Flow: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const { ink } = useDay();
  const { A, B } = pick(V, L);
  const t = ramp(f, 4, 18);
  const k = soft(f, fps, 10, 18), p = soft(f, fps, 20, 18), d = soft(f, fps, 30, 18);
  const lA = ramp(f, 40, 26, EASE_IN_OUT), lB = ramp(f, 56, 26, EASE_IN_OUT);
  const s1 = ramp(f, 70, 26, EASE_IN_OUT), s2 = ramp(f, 100, 26, EASE_IN_OUT);
  const tok = f < 98 ? bezierPoint(A, s1) : bezierPoint(B, s2);
  const tokVis = ramp(f, 64, 6) * (1 - ramp(f, 126, 8));
  const ready = soft(f, fps, 130, 14);
  return (
    <AbsoluteFill>
      <Sfx at={68} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={98} src={ASSETS.sfx.ping} volume={0.3} />
      <Sfx at={130} src={ASSETS.sfx.success} volume={0.5} />
      <div style={{ position: "absolute", ...pick({ top: 190 }, { top: 70 }), left: 0, right: 0, textAlign: "center", opacity: t,
        fontFamily: montserrat, fontWeight: 800, fontSize: pick(68, 64), color: ink, letterSpacing: -1 }}>
        Borne <span style={{ color: COLORS.blue }}>→</span> Caisse <span style={{ color: COLORS.blue }}>→</span> KDS
      </div>
      <BlueConnector curve={A} progress={lA} />
      <BlueConnector curve={B} progress={lB} />
      <ProductShot src={ASSETS.kiosk} width={pick(330, 280)} aspect={KIOSK_AR} radius={30}
        style={{ ...pick({ left: 80, top: 560 }, { left: 140, top: 300 }), opacity: k, transform: `scale(${0.85 + k * 0.15})` }} />
      <ProductShot src={ASSETS.pos} width={pick(540, 500)} aspect={POS_AR} radius={30}
        style={{ ...pick({ left: 470, top: 600 }, { left: 600, top: 330 }), opacity: p, transform: `scale(${0.85 + p * 0.15})` }} />
      <ProductShot src={ASSETS.kds} width={pick(800, 520)} aspect={KDS_AR} radius={30}
        style={{ ...pick({ left: 140, top: 1170 }, { left: 1280, top: 370 }), opacity: d, transform: `scale(${0.85 + d * 0.15})`,
          boxShadow: ready > 0.1 ? `0 0 0 6px ${COLORS.green}, 0 40px 100px rgba(123,203,85,0.35)` : undefined }} />
      <OrderToken x={tok[0]} y={tok[1]} scale={0.7 * tokVis} opacity={tokVis} />
      <div style={{ position: "absolute", left: 0, right: 0, ...pick({ top: 1610 }, { top: 790 }), textAlign: "center",
        opacity: ready, transform: `translateY(${(1 - ready) * 30}px) scale(${0.9 + ready * 0.1})` }}>
        <Chip style={{ background: COLORS.green, color: "#fff", fontFamily: inter }}>
          Commande #047 · Prête <CheckIcon size={30} progress={ramp(f, 134, 12)} />
        </Chip>
      </div>
    </AbsoluteFill>
  );
};
