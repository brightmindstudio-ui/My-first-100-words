import React from "react";
import { Easing, Img, interpolate, spring, staticFile } from "remotion";
import { COLORS, Layer, assets, pack } from "./config";
import { AR, LAT } from "./fonts";
import timeline from "./timeline.json";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.7, 0, 0.2, 1);
export const IN = Easing.bezier(0.6, 0, 0.9, 0.4);
/** eased tween a->b between frames s..e */
export const tw = (f: number, s: number, e: number, a = 0, b = 1, easing: (n: number) => number = OUT) =>
  interpolate(f, [s, e], [a, b], { ...clamp, easing });
/** spring 0->1 from frame s, small overshoot */
export const pop = (f: number, s: number, stiffness = 190, damping = 17) =>
  spring({ frame: f - s, fps: 30, config: { stiffness, damping, mass: 0.7 } });
/** critically damped spring, no overshoot */
export const glide = (f: number, s: number, stiffness = 150) => pop(f, s, stiffness, 24);

/** Picture follows the voice: reel seconds -> storyboard seconds ("sync" in timeline.json). Shots and effects are authored in storyboard frames. */
export const synced = (frame: number) =>
  30 * interpolate(frame / 30, timeline.sync.map((k) => k[0]), timeline.sync.map((k) => k[1]), clamp);

export const Abs: React.FC<React.PropsWithChildren<{ style?: React.CSSProperties }>> = ({ style, children }) => (
  <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);

export const Studio: React.FC<{ floor?: number }> = ({ floor = 1250 }) => (
  <Abs
    style={{
      background: `radial-gradient(900px 520px at 50% ${floor}px, rgba(22,32,52,.055), transparent 70%), radial-gradient(1100px 900px at 34% 16%, #ffffff, ${COLORS.bg} 78%)`,
    }}
  />
);

/** Word-by-word kinetic Arabic line. Words stay whole so letters keep joining; direction is native RTL. */
export const Kinetic: React.FC<{
  text: string; f: number; at: number; out?: number; y: number; size: number;
  color?: string; stagger?: number; weight?: number; width?: number; latin?: boolean;
}> = ({ text, f, at, out = 9999, y, size, color = COLORS.ink, stagger = 3, weight = 700, width = 1000, latin }) => {
  if (f < at || f > out + 8) return null;
  const o = tw(f, out, out + 7, 0, 1, IN);
  return (
    <div
      dir={latin ? "ltr" : "rtl"}
      style={{
        position: "absolute", left: 540 - width / 2, width, top: y, textAlign: "center", whiteSpace: "nowrap",
        fontFamily: latin ? LAT : AR, letterSpacing: latin ? "-0.02em" : undefined, fontWeight: weight, fontSize: size, lineHeight: 1.35, color,
        transform: `translateY(${-46 * o}px) scale(${1 - 0.04 * o})`, opacity: 1 - o,
      }}
    >
      {text.split(" ").map((w, i) => {
        const p = pop(f, at + i * stagger);
        return (
          <React.Fragment key={i}>
            {i > 0 ? " " : null}
            <span
              style={{
                display: "inline-block", transformOrigin: "50% 80%",
                transform: `translateY(${(1 - p) * size * 0.55}px) scale(${0.82 + 0.18 * p})`,
                opacity: tw(f, at + i * stagger, at + i * stagger + 4, 0, 1, Easing.linear),
              }}
            >
              {w}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const LayerImg: React.FC<{ l: Layer; style?: React.CSSProperties }> = ({ l, style }) => (
  <Img src={staticFile(l.src)} style={{ position: "absolute", left: l.x, top: l.y, width: l.w, height: l.h, ...style }} />
);

/** Whole pack cut-out with contact shadow (light from top-left) and studio light sweep. */
export const Product: React.FC<{ id: string; cx: number; cy: number; width: number; lift?: number; sweep?: number; tilt?: number; opacity?: number }> = ({
  id, cx, cy, width, lift = 0, sweep, tilt = 0, opacity = 1,
}) => {
  const p = pack(id), l = p.full;
  const h = (width * l.h) / l.w;
  const url = `url(${staticFile(l.src)})`;
  return (
    <div style={{ position: "absolute", left: cx - width / 2, top: cy - h / 2, width, height: h, opacity }}>
      <div
        style={{
          position: "absolute", left: "3%", right: "-1%", bottom: -h * 0.035 - lift * 0.6, height: h * 0.12,
          borderRadius: "50%", background: "rgba(14,20,34,1)", opacity: 0.42 - Math.min(lift, 60) * 0.004,
          filter: `blur(${width * (0.018 + lift * 0.0004)}px)`,
        }}
      />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${-lift}px) rotate(${tilt}deg)` }}>
        <Img src={staticFile(l.src)} style={{ width: "100%", height: "100%", display: "block" }} />
        {sweep !== undefined && sweep > 0 && sweep < 1 ? (
          <div
            style={{
              position: "absolute", inset: 0, WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "100% 100%", maskSize: "100% 100%",
              background: `linear-gradient(105deg, transparent ${sweep * 150 - 42}%, rgba(127,193,54,.10) ${sweep * 150 - 32}%, rgba(255,255,255,.34) ${sweep * 150 - 24}%, rgba(80,160,230,.14) ${sweep * 150 - 16}%, transparent ${sweep * 150 - 6}%)`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

export const zigzag = (w: number, h: number, tooth: number, bottom = false) => {
  const n = Math.max(6, Math.round(w / tooth)), s = w / n, d = Math.min(s * 0.55, 26);
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(`${i * s}px ${d}px`, `${Math.min(w, (i + 0.5) * s)}px 0px`);
  if (bottom) for (let i = n; i >= 0; i--) pts.push(`${i * s}px ${h - d}px`, `${Math.max(0, (i - 0.5) * s)}px ${h}px`);
  else pts.push(`${w}px ${h}px`, `0px ${h}px`);
  return `polygon(${pts.join(",")})`;
};

/** Thermal receipt: skeleton lines only, never digits. */
export const Receipt: React.FC<{ x: number; y: number; w: number; h: number; bottom?: boolean; scroll?: number; lines?: number; tooth?: number }> = ({
  x, y, w, h, bottom, scroll = 0, lines = 1, tooth = 30,
}) => {
  const u = w / 100;
  const rows = Math.ceil(h / (u * 11)) + 2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, filter: "drop-shadow(0 -6px 26px rgba(20,30,50,.20))" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: zigzag(w, h, tooth, bottom), background: "linear-gradient(90deg,#f1f3f6,#ffffff 14%,#ffffff 86%,#eff1f4)", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: lines, transform: `translateY(${scroll}px)` }}>
          {Array.from({ length: rows }).map((_, i) =>
            i % 6 === 5 ? (
              <div key={i} style={{ position: "absolute", left: u * 9, right: u * 9, top: u * (9 + i * 11), borderTop: `${Math.max(1.5, u * 0.7)}px dashed #c3cad4` }} />
            ) : (
              <React.Fragment key={i}>
                <div style={{ position: "absolute", left: u * 9, top: u * (7 + i * 11), width: u * [36, 26, 42, 31][i % 4], height: u * 4, borderRadius: u * 2, background: "#cdd4dd" }} />
                <div style={{ position: "absolute", right: u * 9, top: u * (7 + i * 11), width: u * 17, height: u * 4, borderRadius: u * 2, background: "#dfe4ea" }} />
              </React.Fragment>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

/** Logo lock-up (transparent). `draw` 0..1 traces the symbol with one route line. */
export const Logo: React.FC<{ cx: number; cy: number; width: number; draw?: number; drawOpacity?: number }> = ({ cx, cy, width, draw = 0, drawOpacity = 0 }) => {
  const L = assets.logo, s = width / L.w;
  return (
    <div style={{ position: "absolute", left: cx - width / 2, top: cy - (L.h * s) / 2, width: L.w, height: L.h, transform: `scale(${s})`, transformOrigin: "0 0" }}>
      <LayerImg l={L.symbol} />
      <LayerImg l={L.wordmark} />
      {draw > 0 && drawOpacity > 0 ? (
        <svg width={L.w} height={L.h} style={{ position: "absolute", overflow: "visible", opacity: drawOpacity }}>
          {L.route.map((d, i) => (
            <path key={i} d={d} pathLength={1} fill="none" stroke={COLORS.blue} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 1.1" strokeDashoffset={1 - draw} />
          ))}
        </svg>
      ) : null}
    </div>
  );
};

/** Fine green/blue scanner light. */
export const ScanLine: React.FC<{ x: number; y: number; w: number; opacity: number; trail?: number }> = ({ x, y, w, opacity, trail = 130 }) => (
  <div style={{ position: "absolute", left: x, top: y - trail, width: w, height: trail, opacity }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent, rgba(60,150,220,.20))", maskImage: "linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: -2, height: 4, borderRadius: 2, background: `linear-gradient(90deg, transparent, ${COLORS.greenLight} 18%, #2f9be0 82%, transparent)`, boxShadow: "0 0 22px rgba(60,160,220,.65)" }} />
  </div>
);
