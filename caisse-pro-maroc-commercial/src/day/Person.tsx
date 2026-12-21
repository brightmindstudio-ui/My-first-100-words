import React from "react";
import { COLORS } from "../data/brand";

// Original flat-illustration characters, drawn in code (upper body: they stand behind the counter).
// viewBox 0 0 320 480 — the waist (y = 480) sits on the counter top.

export type Hair = "short" | "curly" | "hijab" | "cap" | "toque" | "bun" | "grey";
export type Pose = "idle" | "wave" | "thumbs" | "tap" | "phone" | "cheer";
export type Mood = "smile" | "happy" | "calm" | "stressed" | "focus";

export type Look = {
  skin: string; hair: Hair; hairColor: string; top: string; accent?: string;
  apron?: string; beard?: boolean; mustache?: boolean; chef?: boolean; pants?: string; shoes?: string;
};

export const CAST: Record<string, Look> = {
  owner: { skin: "#C68E64", hair: "short", hairColor: "#1E1A18", top: "#FFFFFF", apron: COLORS.navy, accent: COLORS.green, beard: true },
  chef: { skin: "#8D5A3B", hair: "toque", hairColor: "#1E1A18", top: "#FFFFFF", chef: true, accent: COLORS.blue },
  hijab: { skin: "#E0AC85", hair: "hijab", hairColor: "#2F8F9D", top: "#F3E6D8", accent: "#2F8F9D" },
  cap: { skin: "#F1C29C", hair: "cap", hairColor: COLORS.blue, top: "#8A96A3", accent: "#5E6B78" },
  bun: { skin: "#6B4226", hair: "bun", hairColor: "#24140C", top: "#F28C6B", accent: "#D9694A" },
  grey: { skin: "#D9A27B", hair: "grey", hairColor: "#C9CCD1", top: "#D8C3A5", accent: "#B79E7E", mustache: true },
};

type Props = {
  look: Look; pose?: Pose; mood?: Mood; frame: number; phase?: number;
  x: number; y: number; scale?: number; flip?: boolean; opacity?: number; rise?: number;
  /** full body with legs (y = top of the figure, 800 units tall) */
  full?: boolean;
  /** walking: legs and arms swing */
  walking?: boolean;
};

const Leg: React.FC<{ hx: number; a: number; pants: string; shoes: string }> = ({ hx, a, pants, shoes }) => {
  const r = (a * Math.PI) / 180, L = 250;
  const fx = hx + Math.sin(r) * L, fy = 470 + Math.cos(r) * L;
  return (
    <g>
      <path d={`M ${hx} 470 L ${fx} ${fy}`} stroke={pants} strokeWidth={50} strokeLinecap="round" />
      <ellipse cx={fx + 14} cy={fy + 22} rx={36} ry={18} fill={shoes} />
    </g>
  );
};

const Arm: React.FC<{ sx: number; sy: number; a1: number; a2: number; color: string; skin: string; thumb?: boolean }> = ({ sx, sy, a1, a2, color, skin, thumb }) => {
  // a1: shoulder angle, a2: elbow angle (degrees, 0 = pointing down)
  const L1 = 95, L2 = 88;
  const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180;
  const ex = sx + Math.sin(r1) * L1, ey = sy + Math.cos(r1) * L1;
  const hx = ex + Math.sin(r2) * L2, hy = ey + Math.cos(r2) * L2;
  return (
    <g>
      <path d={`M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`} stroke={color} strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={hx} cy={hy} r={21} fill={skin} />
      {thumb ? <rect x={hx - 7} y={hy - 44} width={14} height={30} rx={7} fill={skin} /> : null}
    </g>
  );
};

export const Person: React.FC<Props> = ({ look, pose = "idle", mood = "smile", frame, phase = 0, x, y, scale = 1, flip, opacity = 1, rise = 1, full, walking }) => {
  const f = frame + phase;
  const stride = Math.sin(f / 4.2);
  const bob = walking ? -Math.abs(stride) * 9 : Math.sin(f / 18) * 3;
  const VH = full ? 800 : 480;
  const blink = (f % 97) < 4 ? 0.12 : 1;
  const sleeve = look.chef ? "#FFFFFF" : look.top;

  // arm angles per pose (right arm = viewer's left)
  let R: [number, number] = [8, 4], Lf: [number, number] = [-8, -4];
  let thumb = false;
  if (pose === "wave") R = [150 + Math.sin(f / 5) * 14, 20 + Math.sin(f / 5) * 18];
  if (pose === "thumbs") { R = [40, -172]; thumb = true; }
  if (pose === "tap") R = [105 + Math.sin(f / 6) * 6, -25 - Math.max(0, Math.sin(f / 6)) * 15];
  if (pose === "phone") R = [35, 140];
  if (pose === "cheer") { R = [160 + Math.sin(f / 6) * 8, 10]; Lf = [-160 - Math.sin(f / 6) * 8, -10]; }
  if (walking) { Lf = [-stride * 22, -12]; if (pose === "idle") R = [stride * 22, 12]; }

  const brow = mood === "stressed" ? 8 : mood === "focus" ? 4 : 0;
  const mouth =
    mood === "happy" ? <path d="M 132 196 Q 160 228 188 196 Z" fill="#7A2E2E" />
    : mood === "stressed" ? <path d="M 140 206 Q 160 196 180 206" stroke="#5A2A2A" strokeWidth={6} fill="none" strokeLinecap="round" />
    : mood === "calm" ? <path d="M 142 200 Q 160 210 178 200" stroke="#5A2A2A" strokeWidth={6} fill="none" strokeLinecap="round" />
    : mood === "focus" ? <path d="M 146 203 L 174 203" stroke="#5A2A2A" strokeWidth={6} strokeLinecap="round" />
    : <path d="M 136 196 Q 160 218 184 196" stroke="#5A2A2A" strokeWidth={6} fill="none" strokeLinecap="round" />;

  const eyesClosed = mood === "calm";

  return (
    <div style={{
      position: "absolute", left: x, top: y + (1 - rise) * 260, width: 320 * scale, height: VH * scale, opacity,
      transform: flip ? "scaleX(-1)" : undefined,
    }}>
      <svg viewBox={`0 0 320 ${VH}`} width={320 * scale} height={VH * scale} style={{ overflow: "visible" }}>
        <g transform={`translate(0 ${bob})`}>
          {full ? (
            <g>
              <Leg hx={124} a={walking ? stride * 20 : 2} pants={look.pants ?? "#2B3A4A"} shoes={look.shoes ?? "#1E2328"} />
              <Leg hx={196} a={walking ? -stride * 20 : -2} pants={look.pants ?? "#2B3A4A"} shoes={look.shoes ?? "#1E2328"} />
            </g>
          ) : null}
          {/* hair behind head */}
          {look.hair === "bun" ? <circle cx={160} cy={58} r={40} fill={look.hairColor} /> : null}
          {look.hair === "hijab" ? (
            <path d="M 160 48 C 66 48 58 150 66 226 C 72 288 120 300 160 300 C 200 300 248 288 254 226 C 262 150 254 48 160 48 Z" fill={look.hairColor} />
          ) : null}

          {/* torso */}
          <path d="M 44 480 L 44 330 C 44 288 78 262 120 258 L 200 258 C 242 262 276 288 276 330 L 276 480 Z" fill={look.top} />
          {look.hair === "hijab" ? <path d="M 96 262 C 120 300 200 300 224 262 L 236 330 C 200 350 120 350 84 330 Z" fill={look.hairColor} /> : null}
          {look.chef ? (
            <g fill={look.accent}>
              <circle cx={138} cy={330} r={7} /><circle cx={182} cy={330} r={7} />
              <circle cx={138} cy={380} r={7} /><circle cx={182} cy={380} r={7} />
              <circle cx={138} cy={430} r={7} /><circle cx={182} cy={430} r={7} />
            </g>
          ) : null}
          {look.apron ? (
            <g>
              <path d="M 100 300 L 220 300 L 228 480 L 92 480 Z" fill={look.apron} />
              <path d="M 112 300 L 128 262 M 208 300 L 192 262" stroke={look.apron} strokeWidth={9} />
              <rect x={100} y={300} width={120} height={8} fill={look.accent ?? COLORS.green} />
            </g>
          ) : null}
          {look.hair === "cap" ? <path d="M 118 258 L 160 300 L 202 258" stroke="#6F7A86" strokeWidth={10} fill="none" /> : null}

          {/* arms */}
          <Arm sx={70} sy={300} a1={Lf[0]} a2={Lf[1]} color={sleeve} skin={look.skin} />
          <Arm sx={250} sy={300} a1={R[0]} a2={R[1]} color={sleeve} skin={look.skin} thumb={thumb} />

          {/* neck + head */}
          {look.hair !== "hijab" ? <rect x={138} y={200} width={44} height={66} rx={14} fill={look.skin} /> : null}
          <circle cx={82} cy={160} r={15} fill={look.skin} opacity={look.hair === "hijab" ? 0 : 1} />
          <circle cx={238} cy={160} r={15} fill={look.skin} opacity={look.hair === "hijab" ? 0 : 1} />
          <ellipse cx={160} cy={150} rx={76} ry={86} fill={look.skin} />

          {/* hair / headwear on top */}
          {look.hair === "short" ? <path d="M 84 140 C 80 72 122 52 162 52 C 206 52 242 76 236 142 C 226 112 206 98 172 96 C 140 94 104 104 84 140 Z" fill={look.hairColor} /> : null}
          {look.hair === "grey" ? <path d="M 84 150 C 76 104 98 86 112 84 C 132 66 196 66 212 84 C 230 90 244 110 236 150 C 230 124 220 112 206 110 L 116 110 C 100 112 90 124 84 150 Z" fill={look.hairColor} /> : null}
          {look.hair === "bun" ? <path d="M 84 146 C 80 82 120 60 160 60 C 204 60 242 84 236 146 C 222 110 196 98 160 98 C 124 98 98 110 84 146 Z" fill={look.hairColor} /> : null}
          {look.hair === "curly" ? <g fill={look.hairColor}>{[96, 124, 156, 188, 220].map((cx, i) => <circle key={i} cx={cx} cy={86 + (i % 2) * 8} r={30} />)}</g> : null}
          {look.hair === "cap" ? (
            <g>
              <path d="M 82 128 C 82 70 120 54 160 54 C 200 54 238 70 238 128 Z" fill={look.hairColor} />
              <path d="M 150 124 L 268 124 C 272 136 262 142 250 142 L 150 140 Z" fill={look.hairColor} />
              <circle cx={160} cy={58} r={7} fill="#FFFFFF" opacity={0.7} />
            </g>
          ) : null}
          {look.hair === "hijab" ? <path d="M 160 52 C 92 52 80 112 84 150 C 92 100 120 80 160 80 C 200 80 228 100 236 150 C 240 112 228 52 160 52 Z" fill={look.hairColor} /> : null}
          {look.hair === "toque" ? (
            <g>
              <rect x={102} y={66} width={116} height={44} rx={8} fill="#FFFFFF" stroke="#E3E8EC" strokeWidth={3} />
              <circle cx={118} cy={52} r={30} fill="#FFFFFF" /><circle cx={160} cy={36} r={36} fill="#FFFFFF" /><circle cx={202} cy={52} r={30} fill="#FFFFFF" />
              <path d="M 92 120 C 92 100 108 96 118 104 L 202 104 C 212 96 228 100 228 120" fill={look.hairColor} />
            </g>
          ) : null}

          {/* beard / mustache */}
          {look.beard ? <path d="M 88 168 C 92 230 126 244 160 244 C 194 244 228 230 232 168 C 222 196 202 214 160 214 C 118 214 98 196 88 168 Z" fill={look.hairColor} opacity={0.9} /> : null}
          {look.mustache ? <path d="M 132 188 C 146 178 174 178 188 188 C 176 194 144 194 132 188 Z" fill={look.hairColor} /> : null}

          {/* face */}
          <g>
            <path d={`M 112 ${126 - brow} L 146 ${126 + brow * 0.4}`} stroke="#2A1D17" strokeWidth={6} strokeLinecap="round" />
            <path d={`M 208 ${126 - brow} L 174 ${126 + brow * 0.4}`} stroke="#2A1D17" strokeWidth={6} strokeLinecap="round" />
            {eyesClosed ? (
              <g stroke="#2A1D17" strokeWidth={6} fill="none" strokeLinecap="round">
                <path d="M 118 154 Q 130 162 142 154" /><path d="M 178 154 Q 190 162 202 154" />
              </g>
            ) : (
              <g fill="#2A1D17">
                <ellipse cx={130} cy={154} rx={8} ry={10 * blink} /><ellipse cx={190} cy={154} rx={8} ry={10 * blink} />
              </g>
            )}
            <circle cx={112} cy={182} r={11} fill="#E8766B" opacity={0.25} />
            <circle cx={208} cy={182} r={11} fill="#E8766B" opacity={0.25} />
            {look.beard ? <g transform="translate(0 4)">{mouth}</g> : mouth}
          </g>
          {mood === "stressed" ? <path d="M 236 96 C 230 110 226 118 236 124 C 246 118 242 110 236 96 Z" fill="#7FC8F0" /> : null}
        </g>
      </svg>
    </div>
  );
};
