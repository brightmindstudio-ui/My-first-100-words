import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CAST, Person } from "../Person";
import { ASSETS, Bezier, BlueConnector, COLORS, KDS_AR, KIOSK_AR, POS_AR, ProductShot, Sfx, montserrat, ramp, soft, useDay, useSceneFrame, EASE_IN_OUT } from "./common";

const A: Bezier = [[230, 620], [230, 540], [730, 540], [730, 640]];
const B: Bezier = [[730, 1030], [730, 1090], [540, 1080], [540, 1150]];
const C: Bezier = [[230, 1070], [230, 1110], [300, 1110], [300, 1150]];

// Close loop 1: the "one different thing" = everything connected. Then back to 23:30 (big loop closed).
// Voice-over: "الحاجة المختلفة؟" ≈12–35 · "Borne، Caisse و KDS… système واحد" ≈52–147 · "23:30… وانت مرتاح" ≈174–243
export const S8Reveal: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const { ink } = useDay();
  const q = ramp(f, 4, 12) * (1 - ramp(f, 44, 10));
  const k = soft(f, fps, 50, 16), p = soft(f, fps, 62, 16), d = soft(f, fps, 76, 16);
  const lines = ramp(f, 82, 28, EASE_IN_OUT);
  const all = soft(f, fps, 118, 14);
  const out = 1 - ramp(f, 150, 18);
  const cast = soft(f, fps, 176, 14);
  return (
    <AbsoluteFill>
      <Sfx at={6} src={ASSETS.sfx.ping} volume={0.35} />
      {[50, 62, 76].map((t) => <Sfx key={t} at={t} src={ASSETS.sfx.click} volume={0.35} />)}
      <Sfx at={118} src={ASSETS.sfx.success} volume={0.45} />
      <Sfx at={158} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={180} src={ASSETS.sfx.reveal} volume={0.35} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", opacity: q,
        transform: `scale(${0.9 + q * 0.1})`, filter: `blur(${(1 - q) * 8}px)`, fontFamily: montserrat, fontWeight: 800,
        fontSize: 110, color: ink, letterSpacing: -3 }}>
        La différence <span style={{ color: COLORS.green }}>?</span>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: out }}>
        <BlueConnector curve={A} progress={lines} color={COLORS.green} />
        <BlueConnector curve={B} progress={lines} color={COLORS.green} />
        <BlueConnector curve={C} progress={lines} color={COLORS.blue} />
        <ProductShot src={ASSETS.kiosk} width={300} aspect={KIOSK_AR} radius={30}
          style={{ left: 80, top: 620, opacity: k, transform: `scale(${0.8 + k * 0.2})` }} />
        <ProductShot src={ASSETS.pos} width={520} aspect={POS_AR} radius={30}
          style={{ left: 470, top: 640, opacity: p, transform: `scale(${0.8 + p * 0.2})` }} />
        <ProductShot src={ASSETS.kds} width={640} aspect={KDS_AR} radius={30}
          style={{ left: 220, top: 1150, opacity: d, transform: `scale(${0.8 + d * 0.2})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: all,
          transform: `translateY(${(1 - all) * 30}px) scale(${0.9 + all * 0.1})` }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 60, background: COLORS.green,
            fontFamily: montserrat, fontWeight: 800, fontSize: 54, color: "#fff", boxShadow: `0 16px 44px ${COLORS.green}66` }}>
            Tout connecté.
          </span>
        </div>
      </div>
      {/* everyone relaxed at 23:30 */}
      <Person look={CAST.chef} frame={f} x={60} y={1325} scale={0.72} rise={cast} pose="thumbs" mood="happy" />
      <Person look={CAST.owner} frame={f} phase={12} x={385} y={1290} scale={0.8} rise={soft(f, fps, 182, 14)} pose="wave" mood="calm" />
      <Person look={CAST.hijab} frame={f} phase={30} x={730} y={1325} scale={0.72} rise={soft(f, fps, 188, 14)} pose="thumbs" mood="happy" flip />
    </AbsoluteFill>
  );
};
