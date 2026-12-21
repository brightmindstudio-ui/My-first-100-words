import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ASSETS, Bezier, BlueConnector, COLORS, KDS_AR, KIOSK_AR, POS_AR, ProductShot, Sfx, montserrat, ramp, soft, useDay, usePick, useSceneFrame, EASE_IN_OUT } from "./common";

const V = {
  A: [[245, 680], [245, 590], [740, 590], [740, 720]] as Bezier,
  B: [[740, 1130], [740, 1210], [640, 1210], [640, 1290]] as Bezier,
  C: [[245, 1175], [245, 1240], [420, 1230], [420, 1290]] as Bezier,
};
const L = {
  A: [[425, 555], [500, 510], [530, 510], [600, 555]] as Bezier,
  B: [[1105, 555], [1180, 510], [1210, 510], [1280, 555]] as Bezier,
  C: [[280, 790], [280, 900], [1540, 900], [1540, 730]] as Bezier,
};

// Close loop 1: the "one different thing" = everything connected. Then back to 23:30.
export const S8Reveal: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const { ink } = useDay();
  const { A, B, C } = pick(V, L);
  const q = ramp(f, 2, 14) * (1 - ramp(f, 40, 10));
  const k = soft(f, fps, 44, 16), p = soft(f, fps, 50, 16), d = soft(f, fps, 56, 16);
  const lines = ramp(f, 60, 24, EASE_IN_OUT);
  const all = soft(f, fps, 78, 14);
  return (
    <AbsoluteFill>
      <Sfx at={2} src={ASSETS.sfx.ping} volume={0.35} />
      <Sfx at={60} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={78} src={ASSETS.sfx.success} volume={0.45} />
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(800, 400), textAlign: "center", opacity: q,
        transform: `scale(${0.9 + q * 0.1})`, filter: `blur(${(1 - q) * 8}px)`, fontFamily: montserrat, fontWeight: 800,
        fontSize: pick(110, 120), color: ink, letterSpacing: -3 }}>
        La différence <span style={{ color: COLORS.green }}>?</span>
      </div>
      <BlueConnector curve={A} progress={lines} color={COLORS.green} />
      <BlueConnector curve={B} progress={lines} color={COLORS.green} />
      <BlueConnector curve={C} progress={lines} color={COLORS.blue} />
      <ProductShot src={ASSETS.kiosk} width={pick(330, 280)} aspect={KIOSK_AR} radius={30}
        style={{ ...pick({ left: 80, top: 680 }, { left: 140, top: 340 }), opacity: k, transform: `scale(${0.8 + k * 0.2})` }} />
      <ProductShot src={ASSETS.pos} width={pick(540, 500)} aspect={POS_AR} radius={30}
        style={{ ...pick({ left: 470, top: 720 }, { left: 600, top: 370 }), opacity: p, transform: `scale(${0.8 + p * 0.2})` }} />
      <ProductShot src={ASSETS.kds} width={pick(800, 520)} aspect={KDS_AR} radius={30}
        style={{ ...pick({ left: 140, top: 1290 }, { left: 1280, top: 410 }), opacity: d, transform: `scale(${0.8 + d * 0.2})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(330, 170), textAlign: "center", opacity: all,
        transform: `translateY(${(1 - all) * 30}px) scale(${0.9 + all * 0.1})` }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 60, background: COLORS.green,
          fontFamily: montserrat, fontWeight: 800, fontSize: pick(54, 50), color: "#fff", boxShadow: `0 16px 44px ${COLORS.green}66` }}>
          Tout connecté.
        </span>
      </div>
    </AbsoluteFill>
  );
};
