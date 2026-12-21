import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CAST, Person } from "../Person";
import { ASSETS, Bezier, BlueConnector, COLORS, CheckIcon, Chip, KDS_AR, KIOSK_AR, POS_AR, OrderToken, ProductShot, Sfx, bezierPoint, inter, montserrat, ramp, soft, useDay, useSceneFrame, EASE_IN_OUT } from "./common";

const A: Bezier = [[245, 560], [245, 470], [740, 470], [740, 600]];
const B: Bezier = [[740, 1010], [740, 1080], [380, 1060], [380, 1150]];

// One order travels Borne → Caisse → KDS; the chef prepares it; 13:00 is over (closes loop 2).
// Frames follow the voice-over: "الطلب كيوصل للكاسة وللمطبخ…" (≈9–141), "الوحدة دازت… بلا فوضى" (≈167–217).
export const S6Flow: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const { ink } = useDay();
  const t = ramp(f, 0, 16);
  const k = soft(f, fps, 2, 18), p = soft(f, fps, 8, 18), d = soft(f, fps, 14, 18);
  const lA = ramp(f, 10, 26, EASE_IN_OUT), lB = ramp(f, 34, 26, EASE_IN_OUT);
  const s1 = ramp(f, 14, 30, EASE_IN_OUT), s2 = ramp(f, 50, 32, EASE_IN_OUT);
  const tok = f < 48 ? bezierPoint(A, s1) : bezierPoint(B, s2);
  const tokVis = ramp(f, 10, 6) * (1 - ramp(f, 82, 8));
  const kds = ramp(f, 82, 10);
  const ready = soft(f, fps, 165, 14);
  return (
    <AbsoluteFill>
      <Sfx at={12} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={48} src={ASSETS.sfx.ping} volume={0.3} />
      <Sfx at={84} src={ASSETS.sfx.click} volume={0.35} />
      <Sfx at={165} src={ASSETS.sfx.success} volume={0.5} />
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", opacity: t,
        fontFamily: montserrat, fontWeight: 800, fontSize: 68, color: ink, letterSpacing: -1 }}>
        Borne <span style={{ color: COLORS.blue }}>→</span> Caisse <span style={{ color: COLORS.blue }}>→</span> KDS
      </div>
      <BlueConnector curve={A} progress={lA} />
      <BlueConnector curve={B} progress={lB} />
      <ProductShot src={ASSETS.kiosk} width={330} aspect={KIOSK_AR} radius={30}
        style={{ left: 80, top: 560, opacity: k, transform: `scale(${0.85 + k * 0.15})` }} />
      <ProductShot src={ASSETS.pos} width={540} aspect={POS_AR} radius={30}
        style={{ left: 470, top: 600, opacity: p, transform: `scale(${0.85 + p * 0.15})` }} />
      <ProductShot src={ASSETS.kds} width={640} aspect={KDS_AR} radius={30}
        style={{ left: 60, top: 1150, opacity: d, transform: `scale(${0.85 + d * 0.15 + kds * 0.03})`,
          boxShadow: kds > 0 ? `0 0 0 ${6 * kds}px ${ready > 0.3 ? COLORS.green : COLORS.blue}, 0 40px 100px rgba(7,143,190,0.3)` : undefined }} />
      <OrderToken x={tok[0]} y={tok[1]} scale={0.7 * tokVis} opacity={tokVis} />
      <Person look={CAST.chef} frame={f} x={725} y={1230} scale={0.85} rise={soft(f, fps, 78, 14)}
        pose={f > 168 ? "thumbs" : "idle"} mood={f > 168 ? "happy" : "focus"} flip />
      <div style={{ position: "absolute", left: 60, width: 640, top: 1540, textAlign: "center",
        opacity: ready, transform: `translateY(${(1 - ready) * 30}px) scale(${0.9 + ready * 0.1})` }}>
        <Chip style={{ background: COLORS.green, color: "#fff", fontFamily: inter, fontSize: 32 }}>
          Commande #047 · Prête <CheckIcon size={28} progress={ramp(f, 168, 12)} />
        </Chip>
      </div>
    </AbsoluteFill>
  );
};
