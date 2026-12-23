import React from "react";
import { Img, staticFile } from "remotion";
import { COLORS, COPY, LINEUP, PACK_01_IMAGE, PACK_02_IMAGE, PACK_03_IMAGE, PACK_04_IMAGE, pack } from "../config";
import { Logo } from "../lib";
import { TXT } from "./copy";
import { AR, LAT } from "./fonts";
import { glass } from "./Glass";
import { Icon } from "./Icon";
import { Cam, INOUT, LIN, OUT, T, mix, pop, tw, uiToCanvas } from "./stage";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });
export const PACKS = [PACK_01_IMAGE, PACK_02_IMAGE, PACK_03_IMAGE, PACK_04_IMAGE];
/** Where the product picture sits on the website page when it is lifted out (screen units). */
export const PRODUCT_RECT = { x: 24, y: 572, w: 342, h: 216 };

const Cut: React.FC<{ id: string; w: number; sweep?: number; shadow?: number }> = ({ id, w, sweep = -1, shadow = 1 }) => {
  const l = pack(id).full, h = (w * l.h) / l.w, u = `url(${staticFile(l.src)})`;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={abs({ left: "4%", right: "2%", bottom: -h * 0.03, height: h * 0.1, borderRadius: "50%", background: "#0b1c3a", opacity: 0.4 * shadow, filter: `blur(${w * 0.02}px)` })} />
      <Img src={staticFile(l.src)} style={abs({ inset: 0, width: w, height: h })} />
      {sweep > 0 && sweep < 1 ? <div style={abs({ inset: 0, WebkitMaskImage: u, maskImage: u, WebkitMaskSize: "100% 100%", maskSize: "100% 100%", background: `linear-gradient(105deg, transparent ${sweep * 150 - 42}%, rgba(127,193,54,.22) ${sweep * 150 - 32}%, rgba(255,255,255,.5) ${sweep * 150 - 24}%, rgba(60,150,230,.28) ${sweep * 150 - 16}%, transparent ${sweep * 150 - 6}%)` })} /> : null}
    </div>
  );
};

/** The scanner pack lifts out of the website, floats, then docks back. During the calendar scene the same card returns beside the tag. */
export const ProductExtraction: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const first = t < 38, at = first ? T.extract : T.tag - 0.35, out = first ? T.dock : T.endcard - 0.35;
  if (t < at || t > out + 0.75) return null;
  const r = PRODUCT_RECT, [x0, y0] = uiToCanvas(cam, r.x, r.y), [x1, y1] = uiToCanvas(cam, r.x + r.w, r.y + r.h);
  const k = first ? tw(t, at, at + 1.25, 0, 1, INOUT) * (1 - tw(t, out, out + 0.7, 0, 1, INOUT)) : 1;
  const show = first ? 1 : tw(t, at, at + 0.35) * (1 - tw(t, out, out + 0.4));
  const enter = first ? 1 : pop(t, at, 17, 110);
  const W = 890, Hh = 800, w = mix(x1 - x0, W, k), h = mix(y1 - y0, Hh, k), cx = mix((x0 + x1) / 2, 540, k), cy = mix((y0 + y1) / 2, first ? 1010 : 985, k) + (1 - enter) * 120 + Math.sin(t * 1.3) * 5 * k;
  const rz = -2.6 * Math.sin(Math.min(1, Math.max(0, (t - at) / 2.4)) * Math.PI) * (first ? 1 : 0.4), sep = tw(k, 0.45, 1, 0, 1, LIN);
  const sweep = first ? tw(t, T.extract + 1.1, T.extract + 2.5, 0, 1, INOUT) : tw(t, T.tag + 0.5, T.tag + 1.7, 0, 1, INOUT);
  const g = glass(mix(0.98, 0.74, k), 26);
  return (
    <div style={abs({ left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: show, perspective: 1900 })}>
      <div style={abs({ left: "7%", right: "7%", bottom: -34 * k, height: 80, borderRadius: "50%", background: "#0a1730", opacity: 0.42 * k, filter: "blur(34px)" })} />
      <div style={abs({ inset: 0, transform: `rotateX(${5 * Math.sin(k * Math.PI)}deg) rotateY(${mix(0, -3, k) + Math.sin(t * 0.9) * 1.4 * k}deg) rotateZ(${rz}deg)`, transformStyle: "flat" })}>
        <div style={abs({ inset: 0, ...g, borderRadius: mix(8, 46, k), boxShadow: k > 0.02 ? g.boxShadow : "none" })} />
        <div style={abs({ left: "50%", top: `${mix(50, 42, k)}%`, transform: `translate(-50%,-50%) translateY(${-14 * sep}px) scale(${1 + 0.035 * sep})` })}><Cut id={PACK_03_IMAGE} w={w * mix(0.9, 0.87, k)} sweep={sweep} shadow={1 + 0.2 * sep} /></div>
        <div dir="rtl" style={abs({ left: 0, right: 0, bottom: 44, textAlign: "center", fontFamily: AR, opacity: tw(k, 0.82, 1, 0, 1, LIN) })}>
          <div style={{ fontWeight: 700, fontSize: 60, lineHeight: 1.35, color: COLORS.ink }}>{COPY.packs[2].title}</div>
          <div style={{ fontWeight: 600, fontSize: 33, lineHeight: 1.5, color: COLORS.mute }}>{COPY.packs[2].parts}</div>
        </div>
      </div>
    </div>
  );
};

/** December 2026 on glass; it closes into a green tag next to the product. */
export const CalendarMorph: React.FC<{ t: number }> = ({ t }) => {
  const at = T.calendar, end = T.endcard - 0.35;
  if (t < at || t > end + 0.4) return null;
  const p = pop(t, at + 0.05, 16, 130), k = tw(t, T.tag, T.tag + 0.7, 0, 1, INOUT), o = tw(t, end, end + 0.35);
  const w = mix(640, 410, k), h = mix(600, 104, k), cx = mix(540, 762, k), cy = mix(860, 578, k), g = glass(0.8, 26);
  const mark = pop(t, at + 0.75, 12, 170), days = Array.from({ length: 31 }, (_, i) => i + 1); // 1 December 2026 is a Tuesday
  const l1 = tw(t, T.tag + 0.55, T.tag + 0.95, 0, 1, OUT);
  return (
    <div style={{ opacity: 1 - o }}>
      <div style={abs({ left: cx - w / 2, top: cy - h / 2 + (1 - p) * 90, width: w, height: h, opacity: tw(t, at, at + 0.3), transform: `scale(${0.96 + 0.04 * p}) rotate(${-3 * k * 1}deg)` })}>
        <div style={abs({ inset: 0, ...g, borderRadius: mix(44, 30, k), overflow: "hidden" })} />
        <div style={abs({ inset: 0, borderRadius: mix(44, 30, k), background: "linear-gradient(150deg,#5fb332,#3f8f22)", opacity: k, boxShadow: "inset 0 2px 0 rgba(255,255,255,.5), 0 18px 40px rgba(50,120,30,.4)" })} />
        <div style={abs({ left: 0, right: 0, top: 0, height: h, overflow: "hidden", opacity: 1 - tw(k, 0, 0.5, 0, 1, LIN) })}>
          <div style={abs({ left: 40, right: 40, top: 150, display: "grid", gridTemplateColumns: "repeat(7,1fr)", rowGap: 4, fontFamily: LAT, fontWeight: 700, fontSize: 30, textAlign: "center", color: COLORS.mute })}>
            <span />
            {days.map((d) => <span key={d} style={{ height: 78, lineHeight: "78px", position: "relative", color: d === 31 && mark > 0.4 ? "#fff" : undefined }}>{d === 31 ? <i style={abs({ left: "50%", top: "50%", width: 74, height: 74, margin: -37, borderRadius: 37, background: "linear-gradient(150deg,#6cbf2c,#3f8f22)", transform: `scale(${mark})`, boxShadow: "0 8px 20px rgba(60,140,30,.45)" })} /> : null}<b style={{ position: "relative" }}>{d}</b></span>)}
          </div>
        </div>
        <div style={abs({ left: 0, right: 0, top: mix(34, 0, k), height: mix(100, h, k), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LAT, fontWeight: 800, fontSize: mix(76, 62, k), letterSpacing: "-.03em", color: k > 0.5 ? "#fff" : COLORS.ink })}>{TXT.date}</div>
      </div>
      <div dir="rtl" style={abs({ left: 90, right: 90, top: 1440, height: 216, borderRadius: 40, ...glass(0.78), opacity: l1, transform: `translateY(${(1 - l1) * 50}px)`, textAlign: "center", fontFamily: AR, fontWeight: 700, color: COLORS.ink, lineHeight: 1.4, display: "grid", alignContent: "center" })}>
        <div style={{ fontSize: 60 }}>{TXT.offer1}</div>
        <div style={{ fontSize: 50, color: COLORS.blue }}>{TXT.offer2} <span dir="ltr" style={{ fontFamily: LAT, fontWeight: 800, letterSpacing: "-.02em" }}>{TXT.date}</span></div>
      </div>
    </div>
  );
};

/** Persistent transparent logo; on the end card it is traced once and grows. */
export const ReelLogo: React.FC<{ t: number }> = ({ t }) => {
  const k = tw(t, T.endcard - 0.1, T.endcard + 0.8), a = tw(t, 0, 0.6, 0, 1, OUT), d = tw(t, T.logo, T.logo + 1.1, 0, 1, INOUT);
  return (
    <div style={{ opacity: a, filter: "drop-shadow(0 0 2px rgba(255,255,255,.9)) drop-shadow(0 0 14px rgba(255,255,255,.8)) drop-shadow(0 0 30px rgba(255,255,255,.75))" }}>
      <Logo cx={540} cy={mix(228, 300, k)} width={mix(350, 560, k)} draw={d} drawOpacity={1 - tw(t, T.logo + 1.15, T.logo + 1.6)} />
    </div>
  );
};

/** 44-50 s: four packs, call to action, site and phone on one sheet of glass, in front of the real phone. */
export const CaisseProEndCard: React.FC<{ t: number }> = ({ t }) => {
  const at = T.endcard; if (t < at) return null;
  const p = tw(t, at, at + 0.9, 0, 1, OUT), c = T.cta, L = (d: number) => { const k = tw(t, c + d, c + d + 0.55, 0, 1, OUT); return { opacity: k, transform: `translateY(${(1 - k) * 34}px)` }; };
  const cell = 218;
  return (
    <div style={abs({ left: 80, width: 920, top: 868, height: 822, borderRadius: 56, ...glass(0.78, 30), opacity: tw(t, at, at + 0.35), transform: `translateY(${(1 - p) * 220}px)`, fontFamily: AR, color: COLORS.ink })}>
      {LINEUP.map((id, i) => {
        const k = pop(t, at + 0.45 + i * 0.14, 17, 120), l = pack(id).full, w = Math.min(cell - 8, (178 * l.w) / l.h);
        return <div key={id} style={abs({ left: 24 + i * cell, top: 34, width: cell, height: 190, display: "grid", placeItems: "end center", opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 90}px) scale(${0.9 + 0.1 * k})` })}><Cut id={id} w={w} sweep={tw(t, at + 2.8 + i * 0.12, at + 3.8 + i * 0.12, 0, 1, INOUT)} /></div>;
      })}
      <div dir="rtl" style={abs({ left: 0, right: 0, top: 250, textAlign: "center", fontWeight: 700 })}>
        <div style={{ fontSize: 82, lineHeight: 1.4, ...L(0) }}>{TXT.cta1}</div>
        <div style={{ ...L(0.22), display: "inline-block", marginTop: 8, padding: "8px 56px 15px", borderRadius: 60, fontSize: 58, lineHeight: 1.45, color: "#fff", background: "linear-gradient(150deg,#58ab2e,#43911f)", boxShadow: "inset 0 2px 0 rgba(255,255,255,.45), 0 16px 34px rgba(60,140,30,.36)" }}>{TXT.cta2}</div>
      </div>
      <div style={abs({ left: 0, right: 0, top: 536, textAlign: "center", fontFamily: LAT, fontWeight: 800, letterSpacing: "-.02em" })}>
        <div style={{ ...L(0.44), fontSize: 58, lineHeight: 1.3, color: COLORS.blue }}>{TXT.site}</div>
        <div style={{ ...L(0.62), fontSize: 68, lineHeight: 1.2, marginTop: 28, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}><span style={{ width: 78, height: 78, borderRadius: 24, background: "linear-gradient(150deg,#2a8fd6,#0366ac)", color: "#fff", display: "grid", placeItems: "center" }}><Icon n="phone" s={42} w={2.2} /></span>{TXT.phone}</div>
      </div>
    </div>
  );
};
