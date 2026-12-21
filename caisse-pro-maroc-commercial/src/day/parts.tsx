import React from "react";
import { interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { COLORS } from "../data/brand";
import { inter, montserrat } from "../fonts";
import { usePick } from "../animations/layout";
import { useSceneFrame } from "../animations/timeScale";
import { ramp } from "../animations/easing";
import { CheckIcon } from "../components/Icons";
import { useDay } from "./DayContext";
import { fmt } from "./timeline";

const RED = "#E5484D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Big digital time under/next to the 3D clock (hook, rewind, 13:00 test)
export const BigTime: React.FC = () => {
  const { key, p, minutes, ink, tension } = useDay();
  const pick = usePick();
  if (!["hook", "rewind", "loop2", "reveal"].includes(key)) return null;
  const vis = key === "hook" ? interpolate(p, [0.12, 0.35], [0, 1], clamp)
    : key === "loop2" ? interpolate(p, [0.1, 0.28, 0.88, 1], [0, 1, 1, 0], clamp)
    : key === "reveal" ? interpolate(p, [0.66, 0.74], [0, 1], clamp) : 1;
  const color = key === "reveal" ? COLORS.green : interpolateColors(tension, [0, 1], [ink, RED]);
  const test = key === "loop2" || key === "reveal";
  const pos: React.CSSProperties = test
    ? pick({ top: 1095, left: 0, right: 0, textAlign: "center" }, { top: 865, left: 0, right: 0, textAlign: "center" })
    : pick({ top: 935, left: 0, right: 0, textAlign: "center" }, { top: 300, left: 1010, textAlign: "left" });
  return (
    <div style={{ position: "absolute", ...pos, opacity: vis, transform: `translateY(${(1 - vis) * 30}px)` }}>
      <div style={{
        fontFamily: montserrat, fontWeight: 800, fontSize: test ? pick(190, 120) : pick(210, 230), letterSpacing: -6, color,
        fontVariantNumeric: "tabular-nums", lineHeight: 1, textShadow: tension > 0.3 ? `0 0 40px ${RED}66` : "0 10px 40px rgba(7,143,190,0.25)",
      }}>
        {fmt(minutes)}
      </div>
    </div>
  );
};

// Small glass clock in the corner (the 3D clock "lands" here)
export const HudClock: React.FC = () => {
  const { key, p, minutes, night, tension } = useDay();
  const pick = usePick();
  const show: Record<string, [number, number]> = {
    morning: [0.25, 1], rush: [0, 1], flow: [0, 1], evening: [0, 1], reveal: [0, 0.58],
  };
  if (!show[key]) return null;
  const vis = interpolate(p, [show[key][0], show[key][0] + 0.12], [0, 1], clamp) * interpolate(p, [show[key][1] - 0.05, show[key][1]], [1, 0], clamp);
  const done = key === "flow" ? interpolate(p, [0.72, 0.82], [0, 1], clamp) : 0;
  const accent = done > 0.5 ? COLORS.green : interpolateColors(tension, [0, 1], [COLORS.blue, RED]);
  const mA = ((minutes % 60) / 60) * 360, hA = (((minutes / 60) % 12) / 12) * 360;
  return (
    <div style={{
      position: "absolute", ...pick({ right: 50, top: 50 }, { right: 50, top: 44 }), opacity: vis, transform: `scale(${0.85 + vis * 0.15})`,
      display: "flex", alignItems: "center", gap: 16, padding: "12px 24px 12px 12px", borderRadius: 60,
      background: night > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)",
      border: `2px solid ${accent}`, boxShadow: `0 12px 34px ${accent}44`,
    }}>
      <svg width={58} height={58} viewBox="0 0 58 58">
        <circle cx={29} cy={29} r={26} fill="#fff" stroke={accent} strokeWidth={4} />
        <line x1={29} y1={29} x2={29 + 13 * Math.sin((hA * Math.PI) / 180)} y2={29 - 13 * Math.cos((hA * Math.PI) / 180)} stroke={COLORS.navy} strokeWidth={4} strokeLinecap="round" />
        <line x1={29} y1={29} x2={29 + 19 * Math.sin((mA * Math.PI) / 180)} y2={29 - 19 * Math.cos((mA * Math.PI) / 180)} stroke={accent} strokeWidth={3} strokeLinecap="round" />
        <circle cx={29} cy={29} r={3.5} fill={COLORS.green} />
      </svg>
      <span style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 40, color: night > 0.5 ? "#fff" : COLORS.navy, fontVariantNumeric: "tabular-nums" }}>
        {fmt(minutes)}
      </span>
      {done > 0 ? (
        <span style={{ width: 40, height: 40, borderRadius: 20, background: COLORS.green, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done})` }}>
          <CheckIcon size={26} progress={done} />
        </span>
      ) : null}
    </div>
  );
};

// Scene title: "09:00 · Ouverture"
export const DayTitle: React.FC<{ kicker: string; title: string; delay?: number; kickerColor?: string }> = ({ kicker, title, delay = 8, kickerColor }) => {
  const f = useSceneFrame();
  const { ink } = useDay();
  const pick = usePick();
  const a = ramp(f, delay, 18), b = ramp(f, delay + 6, 22);
  return (
    <div style={{ position: "absolute", ...pick({ top: 170, left: 90, right: 90 }, { top: 170, left: 120, width: 760 }) }}>
      <div style={{ display: "inline-block", fontFamily: inter, fontWeight: 700, fontSize: 30, color: "#fff", background: kickerColor ?? COLORS.blue,
        borderRadius: 40, padding: "8px 20px", letterSpacing: 2, opacity: a, transform: `translateY(${(1 - a) * 16}px)` }}>{kicker}</div>
      <div style={{ marginTop: 20, fontFamily: montserrat, fontWeight: 800, fontSize: pick(96, 88), lineHeight: 1.04, color: ink, letterSpacing: -2,
        opacity: b, transform: `translateY(${(1 - b) * 36}px)`, filter: `blur(${(1 - b) * 10}px)` }}>{title}</div>
    </div>
  );
};

export const Chip: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; dark?: boolean }> = ({ children, style, dark }) => (
  <div style={{
    display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 26px", borderRadius: 50, whiteSpace: "nowrap",
    background: dark ? COLORS.navy : "#fff", color: dark ? "#fff" : COLORS.navy, fontFamily: inter, fontWeight: 700, fontSize: 34,
    boxShadow: "0 14px 36px rgba(20,50,71,0.18)", ...style,
  }}>{children}</div>
);

export const useFrame = () => useCurrentFrame();
