import React from "react";
import { Img, staticFile } from "remotion";
import { assets } from "../config";
import { AR } from "./fonts";
import { OUT, mix, pop, tw } from "./stage";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });

/** Displacement map of a rounded lens: neutral in the middle, bending light only along the rim. */
const lens = (w: number, h: number, r: number, rim: number) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="a"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${rim * 0.42}"/></filter></defs><rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" fill="url(#a)"/><rect width="${w}" height="${h}" fill="url(#b)" style="mix-blend-mode:screen"/><rect x="${rim}" y="${rim}" width="${w - 2 * rim}" height="${h - 2 * rim}" rx="${Math.max(8, r - rim)}" fill="rgb(128,128,0)" filter="url(#s)"/></svg>`);

/** Clear liquid glass: the scene stays visible through it, bends at the rim, and the edge catches light. */
export const LiquidGlass: React.FC<{ id: string; w: number; h: number; r?: number; tint?: number; blur?: number; children?: React.ReactNode }> = ({ id, w, h, r = 62, tint = 0.16, blur = 3.5, children }) => {
  const rim = Math.min(46, h * 0.24), f = `url(#lg-${id}) blur(${blur}px) saturate(1.55) brightness(1.12)`;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: r, boxShadow: "0 34px 70px -18px rgba(2,10,34,.62), 0 8px 22px rgba(2,10,34,.28)" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={`lg-${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={lens(w, h, r, rim)} x="0" y="0" width={w} height={h} result="m" preserveAspectRatio="none" />
          <feDisplacementMap in="SourceGraphic" in2="m" scale={-84} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div style={abs({ inset: 0, borderRadius: r, backdropFilter: f, background: `linear-gradient(165deg, rgba(150,195,255,${tint}), rgba(8,30,78,${tint + 0.1}) 60%, rgba(120,190,255,${tint * 0.7}))` })} />
      <div style={abs({ inset: 0, borderRadius: r, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.30), inset 2px 3px 3px rgba(255,255,255,.55), inset -2px -3px 3px rgba(255,255,255,.30), inset 0 22px 30px -22px rgba(255,255,255,.55), inset 0 -26px 34px -26px rgba(140,200,255,.55), inset 26px 0 34px -28px rgba(255,255,255,.35), inset -26px 0 34px -28px rgba(255,255,255,.35)" })} />
      <div style={abs({ inset: 0 })}>{children}</div>
    </div>
  );
};

/** White app tile with the brand symbol. */
export const AppTile: React.FC<{ s: number; children?: React.ReactNode; bg?: string }> = ({ s, children, bg = "linear-gradient(160deg,#ffffff,#e8f0f8)" }) => {
  const l = assets.logo.symbol, k = (s * 0.68) / l.h;
  return <div style={{ width: s, height: s, borderRadius: s * 0.24, background: bg, display: "grid", placeItems: "center", flexShrink: 0, boxShadow: "0 10px 24px rgba(2,12,40,.32), inset 0 2px 0 rgba(255,255,255,.9)" }}>{children ?? <Img src={staticFile(l.src)} style={{ width: l.w * k, height: l.h * k }} />}</div>;
};

/** iOS-style notification, wider than the phone. It starts as a small chip inside the screen and opens past its edges. */
export const Notification: React.FC<{ t: number; id: string; from: number; to?: number; y: number; w?: number; h?: number; title: React.ReactNode; sub?: React.ReactNode; tag?: React.ReactNode; tile?: React.ReactNode; size?: number; subSize?: number; tint?: number; alarm?: number }> = ({ t, id, from, to = 99, y, w = 960, h = 218, title, sub, tag, tile, size = 66, subSize = size * 0.62, tint, alarm }) => {
  if (t < from || t > to + 0.25) return null;
  const p = pop(t, from, 14, 170), o = tw(t, to, to + 0.22), s = mix(0.52, 1, p) * (1 - 0.12 * o);
  // alarm: the phone "buzzes" twice at this time and a red glow beats around the glass
  const q = alarm === undefined ? -1 : t - alarm, buzz = [0, 0.3].reduce((a, d) => a + (q > d && q < d + 0.24 ? Math.sin((q - d) * 88) * (1 - (q - d) / 0.24) : 0), 0);
  return (
    <div style={abs({ left: 540 - w / 2, top: y - h / 2, width: w, height: h, opacity: tw(t, from, from + 0.1, 0, 1, OUT) * (1 - o), transform: `translateY(${(1 - p) * 70 - o * 60}px) translateX(${buzz * 13}px) rotate(${buzz * 1.1}deg) scale(${s})` })}>
      {alarm === undefined ? null : <div style={abs({ inset: 0, borderRadius: h * 0.34, boxShadow: `0 0 0 5px rgba(255,40,52,${0.75 + 0.2 * Math.abs(buzz)}), 0 0 ${70 + 50 * Math.abs(buzz)}px 10px rgba(255,24,40,${0.55 + 0.35 * Math.abs(buzz)})` })} />}
      <LiquidGlass id={id} w={w} h={h} r={Math.min(70, h * 0.34)} tint={tint}>
        {alarm === undefined ? null : <div style={abs({ inset: 0, borderRadius: h * 0.34, background: "rgba(2,8,30,.5)" })} />}
        <div dir="rtl" style={abs({ inset: 0, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", fontFamily: AR, color: "#fff" })}>
          {tile ?? <AppTile s={h * 0.6} />}
          <div style={{ flex: 1, minWidth: 0, textShadow: "0 2px 14px rgba(2,14,44,.55)" }}>
            <div style={{ fontWeight: 700, fontSize: size, lineHeight: 1.36, whiteSpace: "nowrap" }}>{title}</div>
            {sub ? <div style={{ fontWeight: 600, fontSize: subSize, lineHeight: 1.42, opacity: 0.94, whiteSpace: "nowrap" }}>{sub}</div> : null}
          </div>
          {tag ? <div style={{ alignSelf: "flex-end", marginBottom: 44, fontWeight: 600, fontSize: 30, opacity: 0.8 }}>{tag}</div> : null}
        </div>
      </LiquidGlass>
    </div>
  );
};
