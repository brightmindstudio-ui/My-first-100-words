import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { COLORS } from "../data/brand";
import { useDay } from "./DayContext";

// Illustrated restaurant set (original, drawn in code). Lighting follows the story clock:
// bright and airy by day, warm pendant lights by night.
// Layers: <RoomBack/> behind the scene content, <Counter/> in front of the characters.

const W = 1080, H = 1920;

// Simple original 8-point star tile (Moroccan-inspired)
const Star: React.FC<{ x: number; y: number; r: number; fill: string; inner: string }> = ({ x, y, r, fill, inner }) => {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.62 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return (
    <g>
      <polygon points={pts} fill={fill} />
      <circle cx={x} cy={y} r={r * 0.32} fill={inner} />
    </g>
  );
};

export const RoomBack: React.FC = () => {
  const { night, tension } = useDay();
  const f = useCurrentFrame();
  const wallTop = interpolateColors(night, [0, 1], ["rgba(255,255,255,0)", "rgba(10,28,44,0)"]);
  const band = interpolateColors(night, [0, 1], ["#DCEEFF", "#1C4462"]);
  const tileA = interpolateColors(night, [0, 1], [COLORS.blue, "#2C8DB5"]);
  const tileB = interpolateColors(night, [0, 1], [COLORS.green, "#69B44A"]);
  const wainscot = interpolateColors(night, [0, 1], ["#EEF6FB", "#12324A"]);
  const shelf = interpolateColors(night, [0, 1], ["#D7C2A3", "#6E5A43"]);
  const lampOn = 0.25 + night * 0.75;
  const flicker = 1 + Math.sin(f / 7) * 0.015;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="lampGlow">
            <stop offset="0%" stopColor="#FFE3A3" stopOpacity={0.85} />
            <stop offset="60%" stopColor="#FFD27A" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#FFD27A" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="wallFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={wallTop} />
            <stop offset="100%" stopColor={wallTop} />
          </linearGradient>
        </defs>

        {/* lower wall + zellige band */}
        <rect x={0} y={1300} width={W} height={H - 1300} fill={wainscot} opacity={0.9} />
        <rect x={0} y={1236} width={W} height={64} fill={band} />
        {Array.from({ length: 13 }).map((_, i) => (
          <Star key={i} x={i * 90 + 0} y={1268} r={26} fill={i % 2 ? tileA : tileB} inner={band} />
        ))}
        <rect x={0} y={1228} width={W} height={8} fill={tileA} opacity={0.7} />
        <rect x={0} y={1300} width={W} height={6} fill={tileA} opacity={0.5} />

        {/* side shelves with jars and plants (left / right) */}
        {[{ x: 0, flip: 1 }, { x: W, flip: -1 }].map(({ x, flip }, k) => (
          <g key={k} transform={`translate(${x} 0) scale(${flip} 1)`} opacity={0.95}>
            <rect x={0} y={1010} width={150} height={12} rx={4} fill={shelf} />
            <rect x={20} y={950} width={34} height={60} rx={8} fill="#FFFFFF" opacity={0.85} />
            <rect x={22} y={944} width={30} height={10} rx={3} fill={tileA} />
            <rect x={66} y={930} width={40} height={80} rx={10} fill="#FFFFFF" opacity={0.85} />
            <rect x={68} y={922} width={36} height={12} rx={3} fill={tileB} />
            <path d="M 118 1010 L 126 970 L 146 970 L 150 1010 Z" fill="#E8D5BC" />
            <path d="M 136 972 C 120 930 110 920 100 910 M 136 972 C 140 920 150 905 162 890 M 136 972 C 150 940 168 936 178 932" stroke={tileB} strokeWidth={10} strokeLinecap="round" fill="none" />
          </g>
        ))}

        {/* pendant lamps */}
        {[400, 680].map((lx, i) => (
          <g key={i}>
            <circle cx={lx} cy={150} r={260 * flicker} fill="url(#lampGlow)" opacity={lampOn * (0.5 + night * 0.5)} />
            <line x1={lx} y1={0} x2={lx} y2={70} stroke={COLORS.navy} strokeWidth={4} opacity={0.8} />
            <path d={`M ${lx - 56} 132 L ${lx - 24} 70 L ${lx + 24} 70 L ${lx + 56} 132 Z`} fill={i ? COLORS.green : COLORS.blue} />
            <path d={`M ${lx - 56} 132 L ${lx + 56} 132`} stroke={COLORS.navy} strokeWidth={5} />
            <ellipse cx={lx} cy={138} rx={28} ry={10} fill="#FFE7A8" opacity={lampOn} />
          </g>
        ))}

        {/* 13:00 tension: warm red light on the wall */}
        <rect x={0} y={0} width={W} height={H} fill="#E5484D" opacity={tension * 0.06} />
      </svg>
    </AbsoluteFill>
  );
};

export const Counter: React.FC<{ visible: number }> = ({ visible }) => {
  const { night } = useDay();
  const top = interpolateColors(night, [0, 1], ["#F4EADF", "#BFA98E"]);
  const front = interpolateColors(night, [0, 1], [COLORS.navy, "#0D2232"]);
  if (visible <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", transform: `translateY(${(1 - visible) * 320}px)` }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={1640} width={W} height={30} fill={top} />
        <rect x={0} y={1668} width={W} height={6} fill="rgba(0,0,0,0.12)" />
        <rect x={0} y={1674} width={W} height={H - 1674} fill={front} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={i * 92 + 20} y={1700} width={60} height={220} rx={10} fill="#FFFFFF" opacity={0.04} />
        ))}
        <rect x={0} y={1674} width={W} height={8} fill={COLORS.green} />
        <rect x={0} y={1682} width={W} height={4} fill={COLORS.blue} />
        {/* plant pots on the counter ends */}
        {[70, 1010].map((px, i) => (
          <g key={i}>
            <path d={`M ${px - 42} 1580 L ${px + 42} 1580 L ${px + 32} 1642 L ${px - 32} 1642 Z`} fill="#E8D5BC" />
            <path d={`M ${px} 1582 C ${px - 30} 1530 ${px - 46} 1500 ${px - 60} 1480 M ${px} 1582 C ${px} 1520 ${px + 8} 1490 ${px + 4} 1460 M ${px} 1582 C ${px + 26} 1530 ${px + 46} 1512 ${px + 62} 1500`}
              stroke={COLORS.green} strokeWidth={14} strokeLinecap="round" fill="none" />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
