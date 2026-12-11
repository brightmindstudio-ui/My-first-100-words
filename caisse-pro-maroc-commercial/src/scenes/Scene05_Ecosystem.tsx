import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { useSceneFrame } from "../animations/timeScale";
import { ASSETS, COLORS } from "../data/brand";
import { COPY } from "../data/script";
import { inter, montserrat } from "../fonts";
import { ramp, soft, EASE_IN_OUT } from "../animations/easing";
import { ProductShot } from "../components/ProductShot";
import { BlueConnector, Bezier, bezierPoint } from "../components/BlueConnector";
import { OrderToken } from "../components/OrderToken";
import { Sfx } from "../audio/Sfx";

const A: Bezier = [[245, 540], [245, 440], [740, 440], [740, 580]]; // kiosk → register
const B: Bezier = [[740, 990], [740, 1070], [640, 1070], [640, 1150]]; // register → kitchen
const C: Bezier = [[245, 1040], [245, 1100], [420, 1080], [420, 1150]]; // kiosk → kitchen

const Label: React.FC<{ text: string; x: number; y: number; p: number }> = ({ text, x, y, p }) => (
  <div style={{
    position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + p * 0.2})`, opacity: p,
    background: "#fff", borderRadius: 40, padding: "12px 28px", fontFamily: inter, fontWeight: 700, fontSize: 30, color: COLORS.navy,
    boxShadow: "0 12px 30px rgba(7,143,190,0.18)", whiteSpace: "nowrap",
  }}>{text}</div>
);

// SCENE 05 — The reveal: three devices, one connected restaurant.
export const Scene05Ecosystem: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const t1 = ramp(f, 12, 24), t2 = ramp(f, 30, 24);
  const k = soft(f, fps, 24, 18), p = soft(f, fps, 38, 18), d = soft(f, fps, 52, 18);
  const lA = ramp(f, 76, 34, EASE_IN_OUT), lB = ramp(f, 96, 34, EASE_IN_OUT), lC = ramp(f, 112, 34, EASE_IN_OUT);

  const s1 = ramp(f, 140, 34, EASE_IN_OUT);
  const s2 = ramp(f, 180, 32, EASE_IN_OUT);
  const tokenPos = f < 178 ? bezierPoint(A, s1) : bezierPoint(B, s2);
  const tokenVis = ramp(f, 132, 8) * (1 - ramp(f, 214, 10));
  const all = soft(f, fps, 226, 16);

  return (
    <AbsoluteFill>
      <Sfx at={24} src={ASSETS.sfx.click} volume={0.3} />
      <Sfx at={38} src={ASSETS.sfx.click} volume={0.3} />
      <Sfx at={52} src={ASSETS.sfx.click} volume={0.3} />
      <Sfx at={138} src={ASSETS.sfx.whoosh} volume={0.3} />
      <Sfx at={174} src={ASSETS.sfx.ping} volume={0.3} />
      <Sfx at={212} src={ASSETS.sfx.success} volume={0.4} />

      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: montserrat, fontWeight: 800, fontSize: 92, letterSpacing: -2, lineHeight: 1.08 }}>
        <div style={{ color: COLORS.navy, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)`, filter: `blur(${(1 - t1) * 10}px)` }}>{COPY.ecosystem.title1}</div>
        <div style={{ color: COLORS.blue, opacity: t2, transform: `translateY(${(1 - t2) * 30}px)`, filter: `blur(${(1 - t2) * 10}px)` }}>{COPY.ecosystem.title2}</div>
      </div>

      <BlueConnector curve={A} progress={lA} />
      <BlueConnector curve={B} progress={lB} />
      <BlueConnector curve={C} progress={lC} color={COLORS.green} />

      <ProductShot src={ASSETS.kiosk} width={330} aspect={1664 / 2496} radius={32}
        style={{ left: 80, top: 540, opacity: k, transform: `scale(${0.85 + k * 0.15})` }} />
      <ProductShot src={ASSETS.pos} width={540} aspect={1152 / 864} radius={32}
        style={{ left: 470, top: 580, opacity: p, transform: `scale(${0.85 + p * 0.15})` }} />
      <ProductShot src={ASSETS.kds} width={800} aspect={1344 / 756} radius={32}
        style={{ left: 140, top: 1150, opacity: d, transform: `scale(${0.85 + d * 0.15})` }} />

      <Label text={COPY.ecosystem.nodes[0]} x={245} y={1040} p={k} />
      <Label text={COPY.ecosystem.nodes[1]} x={740} y={985} p={p} />
      <Label text={COPY.ecosystem.nodes[2]} x={540} y={1597} p={d} />

      <OrderToken x={tokenPos[0]} y={tokenPos[1]} scale={0.7 * tokenVis} opacity={tokenVis} />

      <div style={{ position: "absolute", top: 1650, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 16, padding: "20px 40px", borderRadius: 60, background: COLORS.navy,
          opacity: all, transform: `translateY(${(1 - all) * 40}px) scale(${0.9 + all * 0.1})`,
          fontFamily: montserrat, fontWeight: 700, fontSize: 40, color: "#fff",
        }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, background: COLORS.green, boxShadow: `0 0 18px ${COLORS.green}` }} />
          Tout connecté.
        </div>
      </div>
    </AbsoluteFill>
  );
};
