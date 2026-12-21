import React from "react";
import { AbsoluteFill, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../data/brand";
import { arabic, inter, montserrat } from "../fonts";
import { CheckIcon } from "../components/Icons";
import { OrderToken } from "../components/OrderToken";
import { BlueConnector, Bezier, bezierPoint } from "../components/BlueConnector";
import { Sfx } from "../audio/Sfx";
import { EASE_IN_OUT } from "../animations/easing";
import { CAST, Look, Mood, Person, Pose } from "./Person";
import { useDay } from "./DayContext";
import { fmt } from "./timeline";

// One continuous restaurant set for the whole Reel. Everything is timed on the global frame
// (30 fps; the voice-over starts at frame 9). The products are the real photos, cut out of
// their grey studio background only, so they can stand in the room.

const W = 1080, H = 1920;
const RED = "#E5484D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, d: number) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: EASE_IN_OUT });
const win = (f: number, a: number, b: number, fade = 8) => ramp(f, a, fade) * (1 - ramp(f, b - fade, fade));

/** piecewise-linear keyframes [frame, value] */
const kf = (f: number, keys: [number, number][]) =>
  interpolate(f, keys.map((k) => k[0]), keys.map((k) => k[1]), { ...clamp, easing: EASE_IN_OUT });

// ---------- set geometry ----------
const KIOSK = { src: "assets/products/kiosk-cut.png", left: 40, top: 760, w: 257, h: 800 };
const POS = { src: "assets/products/pos-pack-cut.png", left: 650, top: 872, w: 340, h: 299 };
const KDS = { src: "assets/products/kds-cut.png", left: 500, top: 575, w: 290, h: 207 };
const WIN = { x: 470, y: 500, w: 560, h: 360 }; // kitchen window
const COUNTER_TOP = 1150, FLOOR = 1420, FEET = 1690;
const FIG = 0.72; // figure scale (800 units tall → 576 px)

// ---------- cast blocking (global frames) ----------
type Beat = { x: number; pose?: Pose; mood?: Mood; flip?: boolean; show?: number };
type Actor = { look: Look; layer: "kitchen" | "counter" | "floor"; at: (f: number) => Beat; phase: number; tag?: string; tagAt?: [number, number][] };

const pick = <T,>(f: number, list: [number, T][]): T => {
  let v = list[0][1];
  for (const [t, val] of list) if (f >= t) v = val;
  return v;
};

const owner: Actor = {
  look: CAST.owner, layer: "counter", phase: 0, tag: "مول المطعم", tagAt: [[22, 125], [300, 372]],
  at: (f) => ({
    // rewind: runs backwards out of the room; morning: walks in and switches on the register
    x: kf(f, [[0, 410], [200, 410], [236, 1150], [262, 1150], [318, 410]]),
    pose: pick<Pose>(f, [[0, "idle"], [100, "wave"], [190, "idle"], [322, "tap"], [348, "thumbs"], [378, "idle"], [520, "tap"], [560, "idle"],
      [672, "tap"], [705, "idle"], [790, "thumbs"], [836, "idle"], [880, "tap"], [915, "thumbs"], [965, "idle"], [1150, "wave"]]),
    mood: pick<Mood>(f, [[0, "calm"], [100, "smile"], [262, "smile"], [348, "happy"], [378, "smile"], [440, "stressed"], [600, "focus"],
      [776, "happy"], [836, "smile"], [915, "happy"], [965, "smile"], [1140, "calm"]]),
  }),
};

const chef: Actor = {
  look: CAST.chef, layer: "kitchen", phase: 20, tag: "الشاف", tagAt: [[60, 160], [330, 378]],
  at: (f) => ({
    x: kf(f, [[0, 800], [200, 800], [236, 1150], [290, 1150], [338, 800], [640, 800], [664, 770]]),
    flip: f >= 640 && f < 776,
    pose: pick<Pose>(f, [[0, "idle"], [110, "thumbs"], [190, "idle"], [700, "tap"], [760, "idle"], [780, "thumbs"], [836, "idle"], [1150, "thumbs"]]),
    mood: pick<Mood>(f, [[0, "happy"], [190, "smile"], [440, "stressed"], [640, "focus"], [776, "happy"], [836, "smile"], [1140, "happy"]]),
  }),
};

const hijab: Actor = {
  look: { ...CAST.hijab, pants: "#7A5A48", shoes: "#3B2A22" }, layer: "floor", phase: 7, tag: "كليانة", tagAt: [[425, 500]],
  at: (f) => ({
    x: kf(f, [[0, -320], [392, -320], [436, 470], [505, 470], [530, 285], [612, 285], [632, 285], [668, 600], [800, 600], [826, 600], [866, -340]]),
    flip: (f >= 505 && f < 612),
    pose: pick<Pose>(f, [[0, "idle"], [534, "tap"], [600, "idle"], [790, "thumbs"], [826, "wave"]]),
    mood: pick<Mood>(f, [[0, "smile"], [440, "stressed"], [534, "focus"], [585, "happy"], [790, "happy"]]),
  }),
};

const cap: Actor = {
  look: { ...CAST.cap, pants: "#3B5B86" }, layer: "floor", phase: 13,
  at: (f) => ({
    x: kf(f, [[0, -320], [405, -320], [452, 700], [612, 700], [640, 300], [722, 300], [748, 700], [830, 700], [870, 1150]]),
    flip: f >= 612 && f < 722,
    pose: pick<Pose>(f, [[0, "idle"], [480, "phone"], [612, "idle"], [644, "tap"], [716, "idle"], [790, "thumbs"]]),
    mood: pick<Mood>(f, [[0, "smile"], [450, "stressed"], [644, "focus"], [700, "happy"]]),
  }),
};

const grey: Actor = {
  look: { ...CAST.grey, pants: "#5B5048" }, layer: "floor", phase: 29,
  at: (f) => ({
    x: kf(f, [[0, -320], [418, -320], [466, 860], [836, 860], [850, 600], [1112, 600], [1170, -340]]),
    pose: pick<Pose>(f, [[0, "idle"], [790, "thumbs"], [836, "idle"], [918, "thumbs"], [1120, "wave"]]),
    mood: pick<Mood>(f, [[0, "smile"], [460, "stressed"], [600, "calm"], [776, "happy"], [836, "smile"], [915, "happy"]]),
  }),
};

const ACTORS = [owner, chef, hijab, cap, grey];

const ActorView: React.FC<{ a: Actor; f: number }> = ({ a, f }) => {
  const b = a.at(f);
  const dx = a.at(f + 1).x - b.x;
  const walking = Math.abs(dx) > 0.6;
  if (b.x < -300 || b.x > 1120) return null;
  const top = a.layer === "kitchen" ? WIN.y + 40 : a.layer === "counter" ? 846 : FEET - 800 * FIG;
  const scale = a.layer === "kitchen" ? 0.62 : FIG;
  return (
    <Person look={a.look} frame={f} phase={a.phase} x={b.x} y={top} scale={scale} full flip={b.flip}
      pose={walking ? "idle" : b.pose} mood={b.mood} walking={walking} />
  );
};

const RoleTag: React.FC<{ a: Actor; f: number }> = ({ a, f }) => {
  if (!a.tag || !a.tagAt) return null;
  const v = Math.max(...a.tagAt.map(([s, e]) => win(f, s, e, 10)));
  if (v <= 0) return null;
  const b = a.at(f);
  const scale = a.layer === "kitchen" ? 0.62 : FIG;
  const top = a.layer === "kitchen" ? WIN.y + 40 : a.layer === "counter" ? 846 : FEET - 800 * FIG;
  return (
    <div style={{ position: "absolute", left: b.x + 160 * scale, top: top - 78, transform: `translateX(-50%) translateY(${(1 - v) * 14}px)`, opacity: v }}>
      <div style={{ direction: "rtl", fontFamily: arabic, fontWeight: 700, fontSize: 34, color: "#fff", background: COLORS.blue,
        padding: "6px 22px", borderRadius: 30, whiteSpace: "nowrap", boxShadow: "0 10px 26px rgba(7,143,190,0.35)" }}>{a.tag}</div>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "12px solid transparent", borderRight: "12px solid transparent", borderTop: `12px solid ${COLORS.blue}` }} />
    </div>
  );
};

// ---------- the room ----------
const WallClock: React.FC<{ minutes: number; accent: string; dark: boolean }> = ({ minutes, accent, dark }) => {
  const mA = ((minutes % 60) / 60) * 360, hA = (((minutes / 60) % 12) / 12) * 360;
  const cx = 240, cy = 610, r = 82;
  const hand = (a: number, l: number) => [cx + l * Math.sin((a * Math.PI) / 180), cy - l * Math.cos((a * Math.PI) / 180)];
  const [hx, hy] = hand(hA, 44), [mx, my] = hand(mA, 66);
  return (
    <g>
      <circle cx={cx + 4} cy={cy + 8} r={r + 8} fill="rgba(0,0,0,0.12)" />
      <circle cx={cx} cy={cy} r={r + 8} fill={accent} />
      <circle cx={cx} cy={cy} r={r} fill={dark ? "#F2F6F9" : "#FFFFFF"} />
      {Array.from({ length: 12 }).map((_, i) => {
        const [x1, y1] = hand(i * 30, r - 8), [x2, y2] = hand(i * 30, r - (i % 3 ? 16 : 24));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.navy} strokeWidth={i % 3 ? 3 : 6} strokeLinecap="round" />;
      })}
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={COLORS.navy} strokeWidth={9} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={mx} y2={my} stroke={accent} strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={8} fill={COLORS.green} />
    </g>
  );
};

const Star: React.FC<{ x: number; y: number; r: number; fill: string; inner: string }> = ({ x, y, r, fill, inner }) => {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.62 : r;
    return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
  }).join(" ");
  return <g><polygon points={pts} fill={fill} /><circle cx={x} cy={y} r={r * 0.32} fill={inner} /></g>;
};

const Room: React.FC<{ f: number }> = ({ f }) => {
  const { night, tension, minutes, key, p } = useDay();
  const wall = interpolateColors(night, [0, 1], ["#F7F1E8", "#1B3550"]);
  const wall2 = interpolateColors(night, [0, 1], ["#EFE4D3", "#142A40"]);
  const band = interpolateColors(night, [0, 1], ["#E2F0FA", "#1C4462"]);
  const floorA = interpolateColors(night, [0, 1], ["#E9DCC8", "#3B3328"]);
  const floorB = interpolateColors(night, [0, 1], ["#DDCDB5", "#332C22"]);
  const kitchen = interpolateColors(night, [0, 1], ["#DDE5EA", "#8796A3"]);
  const lamp = 0.25 + night * 0.75;
  const clockAccent = key === "reveal" && p > 0.66 ? COLORS.green : interpolateColors(tension, [0, 1], [COLORS.blue, RED]);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="glow"><stop offset="0%" stopColor="#FFE3A3" stopOpacity={0.9} /><stop offset="100%" stopColor="#FFD27A" stopOpacity={0} /></radialGradient>
        <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={wall} /><stop offset="100%" stopColor={wall2} /></linearGradient>
        <clipPath id="win"><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} rx={18} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#wallG)" />
      {/* zellige band */}
      <rect x={0} y={1040} width={W} height={70} fill={band} />
      {Array.from({ length: 13 }).map((_, i) => <Star key={i} x={i * 90} y={1075} r={27} fill={i % 2 ? COLORS.blue : COLORS.green} inner={band} />)}
      <rect x={0} y={1032} width={W} height={8} fill={COLORS.blue} opacity={0.6} />
      {/* kitchen window: back wall tiles */}
      <g clipPath="url(#win)">
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={kitchen} />
        {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={WIN.x + i * 70} y1={WIN.y} x2={WIN.x + i * 70} y2={WIN.y + WIN.h} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />)}
        {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={WIN.x} y1={WIN.y + i * 70} x2={WIN.x + WIN.w} y2={WIN.y + i * 70} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />)}
        <rect x={WIN.x + 330} y={WIN.y + 70} width={200} height={10} rx={4} fill="#B7C3CC" />
        {[0, 1, 2].map((i) => <rect key={i} x={WIN.x + 350 + i * 60} y={WIN.y + 40} width={40} height={30} rx={6} fill="#C9D3DA" />)}
      </g>
      {/* wall clock */}
      <WallClock minutes={minutes} accent={clockAccent} dark={night > 0.5} />
      {/* pendant lamps */}
      {[300, 780].map((lx, i) => (
        <g key={i}>
          <circle cx={lx} cy={150} r={250 * (1 + Math.sin(f / 7) * 0.015)} fill="url(#glow)" opacity={lamp * (0.45 + night * 0.55)} />
          <line x1={lx} y1={0} x2={lx} y2={70} stroke={COLORS.navy} strokeWidth={4} />
          <path d={`M ${lx - 56} 132 L ${lx - 24} 70 L ${lx + 24} 70 L ${lx + 56} 132 Z`} fill={i ? COLORS.green : COLORS.blue} />
          <ellipse cx={lx} cy={138} rx={28} ry={10} fill="#FFE7A8" opacity={lamp} />
        </g>
      ))}
      {/* floor */}
      <rect x={0} y={FLOOR} width={W} height={H - FLOOR} fill={floorA} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={540 + (i - 5.5) * 60} y1={FLOOR} x2={540 + (i - 5.5) * 260} y2={H} stroke={floorB} strokeWidth={4} />
      ))}
      {[1500, 1610, 1760].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke={floorB} strokeWidth={4} />)}
      <rect x={0} y={FLOOR - 6} width={W} height={12} fill={wall2} />
    </svg>
  );
};

const WindowFrame: React.FC = () => {
  const { night } = useDay();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <rect x={WIN.x - 14} y={WIN.y - 14} width={WIN.w + 28} height={WIN.h + 28} rx={26} fill="none" stroke={COLORS.navy} strokeWidth={20} />
      <rect x={WIN.x - 30} y={WIN.y + WIN.h} width={WIN.w + 60} height={26} rx={8} fill={interpolateColors(night, [0, 1], ["#C9B79D", "#6E5A43"])} />
      <rect x={WIN.x + WIN.w / 2 - 110} y={WIN.y - 74} width={220} height={52} rx={26} fill={COLORS.green} />
      <text x={WIN.x + WIN.w / 2} y={WIN.y - 38} textAnchor="middle" fontFamily={inter} fontWeight={800} fontSize={28} fill="#fff" letterSpacing={4}>CUISINE</text>
    </svg>
  );
};

const Counter: React.FC = () => {
  const { night } = useDay();
  const top = interpolateColors(night, [0, 1], ["#F1E4D2", "#BFA98E"]);
  const front = interpolateColors(night, [0, 1], [COLORS.navy, "#0D2232"]);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <rect x={330} y={COUNTER_TOP} width={W - 330} height={30} rx={6} fill={top} />
      <rect x={340} y={COUNTER_TOP + 30} width={W - 340} height={FLOOR - COUNTER_TOP - 30} fill={front} />
      <rect x={340} y={COUNTER_TOP + 30} width={W - 340} height={8} fill={COLORS.green} />
      <rect x={340} y={COUNTER_TOP + 38} width={W - 340} height={4} fill={COLORS.blue} />
      <rect x={340} y={FLOOR - 14} width={W - 340} height={14} fill="rgba(0,0,0,0.25)" />
    </svg>
  );
};

// device with a soft highlight frame (no circles)
const Device: React.FC<{ d: typeof KIOSK; glow: number; color?: string }> = ({ d, glow, color = COLORS.blue }) => (
  <div style={{ position: "absolute", left: d.left, top: d.top, width: d.w, height: d.h }}>
    {glow > 0 ? <div style={{ position: "absolute", inset: -14, borderRadius: 26, border: `5px solid ${color}`, opacity: glow,
      boxShadow: `0 0 ${50 * glow}px ${color}88` }} /> : null}
    <Img src={staticFile(d.src)} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 16px 22px rgba(0,0,0,0.25))" }} />
  </div>
);

const Pill: React.FC<{ v: number; x: number; y: number; bg?: string; children: React.ReactNode; size?: number; center?: boolean }> = ({ v, x, y, bg = "#fff", children, size = 34, center }) =>
  v <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, opacity: v, transform: `${center ? "translateX(-50%) " : ""}translateY(${(1 - v) * 20}px) scale(${0.9 + v * 0.1})` }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "12px 26px", borderRadius: 50, whiteSpace: "nowrap",
        background: bg, color: bg === "#fff" ? COLORS.navy : "#fff", fontFamily: inter, fontWeight: 800, fontSize: size,
        boxShadow: "0 14px 34px rgba(20,50,71,0.22)" }}>{children}</div>
    </div>
  );

// ---------- headlines (top area) ----------
const Headline: React.FC<{ f: number }> = ({ f }) => {
  const { minutes, ink, tension } = useDay();
  const timeColor = interpolateColors(tension, [0, 1], [ink, RED]);
  const T: { a: number; b: number; kicker?: string; kc?: string; title: React.ReactNode; size?: number }[] = [
    { a: 4, b: 196, kicker: "FERMETURE", title: "23:30", size: 150 },
    { a: 200, b: 240, kicker: "⏪  REWIND", title: fmt(minutes), size: 150 },
    { a: 244, b: 376, kicker: "09:00", title: "Ouverture." },
    { a: 382, b: 492, kicker: "⚠️  LE VRAI TEST", kc: RED, title: <span style={{ color: timeColor }}>{fmt(minutes)}</span>, size: 150 },
    { a: 498, b: 606, kicker: "13:00", kc: RED, title: "Le rush." },
    { a: 612, b: 834, kicker: "13:00", title: <>Borne <span style={{ color: COLORS.blue }}>→</span> Caisse <span style={{ color: COLORS.blue }}>→</span> KDS</>, size: 64 },
    { a: 840, b: 962, kicker: "21:00", kc: COLORS.navy, title: "Le dîner." },
    { a: 968, b: 1086, kicker: "?", kc: COLORS.green, title: <>La différence <span style={{ color: COLORS.green }}>?</span></> },
    { a: 1086, b: 1138, kicker: "BORNE · CAISSE · KDS", kc: COLORS.green, title: "Tout connecté." },
    { a: 1140, b: 1222, kicker: "23:30", kc: COLORS.green, title: <span style={{ color: COLORS.green }}>Bien fermé. 😌</span> },
  ];
  return (
    <>
      {T.map((t, i) => {
        const v = win(f, t.a, t.b, 10);
        if (v <= 0) return null;
        return (
          <div key={i} style={{ position: "absolute", top: 165, left: 90, right: 90, opacity: v }}>
            {t.kicker ? <div style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: 30, color: "#fff", background: t.kc ?? COLORS.blue,
              borderRadius: 40, padding: "8px 22px", letterSpacing: 2, transform: `translateY(${(1 - v) * 14}px)` }}>{t.kicker}</div> : null}
            <div style={{ marginTop: 14, fontFamily: montserrat, fontWeight: 800, fontSize: t.size ?? 96, lineHeight: 1.04, color: ink, letterSpacing: -2,
              fontVariantNumeric: "tabular-nums", transform: `translateY(${(1 - v) * 26}px)` }}>{t.title}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- order flow ----------
const K_SCREEN: [number, number] = [KIOSK.left + 128, KIOSK.top + 150];
const P_SCREEN: [number, number] = [POS.left + 150, POS.top + 80];
const D_SCREEN: [number, number] = [KDS.left + 145, KDS.top + 100];
const A: Bezier = [K_SCREEN, [K_SCREEN[0] + 150, K_SCREEN[1] - 260], [P_SCREEN[0] - 220, P_SCREEN[1] - 240], P_SCREEN];
const B: Bezier = [P_SCREEN, [P_SCREEN[0] + 40, P_SCREEN[1] - 160], [D_SCREEN[0] + 120, D_SCREEN[1] + 60], D_SCREEN];

export const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const { night, tension } = useDay();
  // device highlights
  const kGlow = Math.max(win(f, 530, 610), win(f, 640, 722), win(f, 1017, 1138, 10));
  const pGlow = Math.max(win(f, 318, 376), win(f, 676, 712), win(f, 878, 960), win(f, 1045, 1138, 10));
  const dGlow = Math.max(win(f, 742, 790), win(f, 1075, 1138, 10));
  const s1 = ramp(f, 630, 46), s2 = ramp(f, 704, 40);
  const tok = f < 690 ? bezierPoint(A, s1) : bezierPoint(B, s2);
  const tokV = win(f, 628, 746, 6);
  const lines = ramp(f, 1080, 26) * (1 - ramp(f, 1130, 12));
  const rewind = win(f, 199, 242, 8);
  return (
    <AbsoluteFill>
      {/* sound: soft and sparse, always under the voice */}
      <Sfx at={140} src="assets/audio/ping.wav" volume={0.1} />
      <Sfx at={201} src="assets/audio/whoosh.wav" volume={0.05} />
      <Sfx at={322} src="assets/audio/click.wav" volume={0.08} />
      <Sfx at={336} src="assets/audio/success.wav" volume={0.1} />
      {[548, 563, 578].map((t) => <Sfx key={t} at={t} src="assets/audio/ping.wav" volume={0.06} />)}
      <Sfx at={678} src="assets/audio/ping.wav" volume={0.08} />
      <Sfx at={744} src="assets/audio/ping.wav" volume={0.08} />
      <Sfx at={778} src="assets/audio/success.wav" volume={0.12} />
      <Sfx at={902} src="assets/audio/success.wav" volume={0.1} />
      {[1017, 1045, 1075].map((t) => <Sfx key={t} at={t} src="assets/audio/click.wav" volume={0.07} />)}
      <Sfx at={1090} src="assets/audio/success.wav" volume={0.1} />

      <AbsoluteFill style={{ filter: rewind > 0 ? `blur(${rewind * 5}px) saturate(${1 - rewind * 0.5})` : undefined }}>
        <Room f={f} />
        {/* kitchen: KDS on the wall + chef, seen through the window */}
        <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, overflow: "hidden", borderRadius: 18 }}>
          <div style={{ position: "absolute", left: -WIN.x, top: -WIN.y, width: W, height: H }}>
            <Device d={KDS} glow={dGlow} color={COLORS.green} />
            <ActorView a={chef} f={f} />
          </div>
        </div>
        <WindowFrame />
        <ActorView a={owner} f={f} />
        <Counter />
        <Device d={POS} glow={pGlow} />
        {/* logo on the counter front, as the restaurant's branding (watermark) */}
        <Img src={staticFile("assets/logo/caisse-pro-maroc-logo-transparent.png")} style={{ position: "absolute", left: 600, top: 1222, width: 340, opacity: 0.16 + night * 0.1,
          filter: "brightness(1.8) saturate(0.6)" }} />
        <Device d={KIOSK} glow={kGlow} />
        {[hijab, cap, grey].map((a, i) => <ActorView key={i} a={a} f={f} />)}
        {/* tension tint at 13:00 */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, transparent 50%, ${RED}55 100%)`, opacity: tension * 0.7 }} />
      </AbsoluteFill>

      {ACTORS.map((a, i) => <RoleTag key={i} a={a} f={f} />)}
      <Headline f={f} />

      {/* hook open loop */}
      <Pill v={win(f, 139, 198)} x={90} y={400} bg={COLORS.green}>1 chose différente… ❓</Pill>
      {/* morning */}
      <Pill v={win(f, 334, 378)} x={POS.left + 170} y={POS.top - 96} center>Caisse prête <span style={{ color: COLORS.green }}>✓</span></Pill>
      {/* rush: orders appear at the kiosk */}
      {["🍔 Burger", "🍟 Frites", "🥤 Soda"].map((t, i) => (
        <Pill key={t} v={win(f, 548 + i * 15, 612)} x={335} y={712 + i * 66} size={28}>{t}</Pill>
      ))}
      <Pill v={win(f, 592, 640)} x={KIOSK.left + 128} y={KIOSK.top + 330} bg={COLORS.blue} size={28} center>Commande #047 ✓</Pill>
      {/* flow */}
      <BlueConnector curve={A} progress={ramp(f, 626, 40) * (1 - ramp(f, 790, 20))} />
      <BlueConnector curve={B} progress={ramp(f, 700, 36) * (1 - ramp(f, 790, 20))} />
      {tokV > 0 ? <OrderToken x={tok[0]} y={tok[1]} scale={0.62 * tokV} opacity={tokV} /> : null}
      <Pill v={win(f, 776, 834)} x={WIN.x + WIN.w / 2} y={WIN.y + 14} bg={COLORS.green} center>
        Commande #047 · Prête <CheckIcon size={26} progress={ramp(f, 780, 12)} />
      </Pill>
      {/* evening */}
      <Pill v={win(f, 896, 962)} x={POS.left + 170} y={POS.top - 96} center>Commande #128 · <span style={{ color: COLORS.green }}>Encaissée ✓</span></Pill>
      {/* reveal: the three devices, one system */}
      <Pill v={win(f, 1017, 1138, 10)} x={KIOSK.left + 128} y={KIOSK.top - 84} bg={COLORS.blue} center>Borne</Pill>
      <Pill v={win(f, 1045, 1138, 10)} x={POS.left + 170} y={POS.top - 96} bg={COLORS.blue} center>Caisse</Pill>
      <Pill v={win(f, 1075, 1138, 10)} x={KDS.left + 145} y={KDS.top - 4} bg={COLORS.green} center>KDS</Pill>
      <BlueConnector curve={A} progress={lines} color={COLORS.green} />
      <BlueConnector curve={B} progress={lines} color={COLORS.green} />
    </AbsoluteFill>
  );
};
