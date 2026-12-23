import React from "react";
import { Img, staticFile } from "remotion";
import { assets, COLORS, COPY, LINEUP, PACK_01_IMAGE, PACK_02_IMAGE, PACK_03_IMAGE, PACK_04_IMAGE, pack } from "../config";
import { TXT } from "./copy";
import { AR, IOS, LAT } from "./fonts";
import { AppTile, LiquidGlass, Notification } from "./Glass";
import { Icon } from "./Icon";
import { INOUT, OUT, SCREEN, SH, T, U, hump, mix, pop, toCanvas, tw } from "./stage";
import { cardRect } from "./Website";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });
const LIME = "#9be04a";

/** Directional motion blur, in pixels. */
export const Smear: React.FC<{ id: string; x?: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ id, x = 0, y = 0, style, children }) => {
  const on = Math.abs(x) > 0.6 || Math.abs(y) > 0.6;
  return (
    <div style={{ ...style, filter: on ? `url(#sm-${id})` : undefined }}>
      {on ? <svg width="0" height="0" style={{ position: "absolute" }}><filter id={`sm-${id}`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={`${Math.abs(x).toFixed(2)} ${Math.abs(y).toFixed(2)}`} /></filter></svg> : null}
      {children}
    </div>
  );
};

/** One line of type that slams in from a side and leaves fast. */
const Slam: React.FC<{ t: number; id: string; at: number; out: number; y: number; dx?: number; dy?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, id, at, out, y, dx = 0, dy = 0, children, style }) => {
  if (t < at || t > out + 0.2) return null;
  const p = pop(t, at, 16, 230), v = 1 - tw(t, at, at + 0.26, 0, 1, OUT), o = tw(t, out, out + 0.16);
  return (
    <Smear id={id} x={dx ? v * 34 + o * 20 : 0} y={dy ? v * 30 : 0} style={abs({ left: 0, right: 0, top: y, transform: `translate(${(1 - p) * dx - o * dx * 0.7}px,${(1 - p) * dy}px) rotate(${(1 - p) * (dx ? -5 : 0)}deg)`, opacity: Math.min(1, tw(t, at, at + 0.08)) * (1 - o), textAlign: "center", ...style })}>{children}</Smear>
  );
};

// ---------------------------------------------------------------- lock screen (inside the phone): the approved wallpaper, swiped up
export const LockScreen: React.FC<{ t: number }> = ({ t }) => {
  const up = tw(t, T.unlock, T.unlock + 0.36, 0, 1, INOUT); if (up >= 1) return null;
  return (
    <div style={abs({ inset: 0, zIndex: 40, transform: `translateY(${-up * SH * 1.02}px)`, borderRadius: 52 * Math.min(1, up * 8), overflow: "hidden", boxShadow: "0 20px 60px rgba(2,10,30,.5)" })}>
      <Img src={staticFile("iphone/wallpaper.jpg")} style={abs({ inset: 0, width: "100%", height: "100%", transform: `scale(${1.06 - 0.06 * tw(t, 0, 1.4, 0, 1, OUT)})` })} />
      <div style={abs({ left: 0, right: 0, top: 92, textAlign: "center", fontFamily: IOS, fontWeight: 500, fontSize: 108, letterSpacing: "-.055em", lineHeight: 1, color: "#fff" })}>9:41</div>
      <div style={abs({ left: "50%", bottom: 9, width: 122, height: 5, marginLeft: -61, borderRadius: 3, background: "#fff" })} />
    </div>
  );
};

// ---------------------------------------------------------------- packs leave the phone
const CARDS = [
  { id: PACK_03_IMAGE, copy: COPY.packs[2], room: 3 }, // the scanner pack, on the minimarket that was tapped
  { id: PACK_02_IMAGE, copy: COPY.packs[1], room: 1 },
  { id: PACK_04_IMAGE, copy: COPY.packs[3], room: 4 },
  { id: PACK_01_IMAGE, copy: COPY.packs[0], room: 2 },
];
const CW = 610, CH = 580, CY = 978, STEP = 452;
const position = (t: number) => T.swipes.reduce((p, s) => p + pop(t, s, 17, 165), 0);

const PackCard: React.FC<{ i: number; focus: number }> = ({ i, focus }) => {
  const c = CARDS[i], l = pack(c.id).full, w = Math.min(CW * 1.0, (CH * 0.80 * l.w) / l.h), h = (w * l.h) / l.w;
  return (
    <>
      <div style={abs({ inset: 0, borderRadius: 74, overflow: "hidden", background: "#e9f0f7", boxShadow: "0 46px 80px -20px rgba(1,8,28,.75), 0 10px 26px rgba(1,8,28,.35)" })}>
        <Img src={staticFile(`iphone/cat${c.room}.webp`)} style={abs({ left: "-22%", top: "-30%", width: "144%", filter: "blur(9px) saturate(1.15) brightness(1.22)" })} />
        <div style={abs({ inset: 0, background: "radial-gradient(78% 62% at 50% 56%, rgba(255,255,255,.90), rgba(255,255,255,.42) 62%, rgba(255,255,255,.10))" })} />
        <div style={abs({ inset: 0, borderRadius: 74, boxShadow: "inset 0 0 0 3px rgba(255,255,255,.75), inset 0 3px 8px rgba(255,255,255,.9)" })} />
      </div>
      <div style={abs({ left: (CW - w) / 2, top: CH * 0.53 - h / 2, width: w, height: h, transform: `scale(${1 + 0.07 * focus})` })}>
        <div style={abs({ left: "4%", right: "2%", bottom: -h * 0.03, height: h * 0.1, borderRadius: "50%", background: "#0b1c3a", opacity: 0.45, filter: "blur(13px)" })} />
        <Img src={staticFile(l.src)} style={abs({ inset: 0, width: w, height: h })} />
      </div>
    </>
  );
};

export const PackCarousel: React.FC<{ t: number }> = ({ t }) => {
  const at = T.burst, out = T.offer - 0.12; if (t < at || t > out + 0.3) return null;
  const p = position(t), v = (position(t + 1 / 60) - position(t - 1 / 60)) * STEP, o = tw(t, out, out + 0.24);
  const r = cardRect(2), [x0, y0] = toCanvas(r.x, r.y), w0 = r.w * U, h0 = r.h * U;
  const k = pop(t, at, 13, 120), fan = pop(t, at + 0.16, 15, 130), leap = hump(t, at, at + 0.5);
  const order = CARDS.map((_, i) => ({ i, d: ((((i - p + 2) % 4) + 4) % 4) - 2 })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  const cur = ((Math.round(p) % 4) + 4) % 4, last = [at + 0.42, ...T.swipes.map((s) => s + 0.1)].filter((s) => t >= s).pop() ?? 99;
  const n = tw(t, last, last + 0.3, 0, 1, OUT);
  return (
    <>
      <Smear id="swipe" x={v * 0.17} y={leap * 9 + o * 22} style={abs({ inset: 0, opacity: 1 - o, transform: `translateY(${o * 260}px) scale(${1 - 0.25 * o})`, transformOrigin: "540px 978px" })}>
        {order.map(({ i, d }) => {
          const a = Math.abs(d), main = i === 0 && t < T.swipes[0], q = main ? k : 1, dd = d * (main ? 1 : fan);
          if (!main && t < at + 0.16) return null;
          const s = mix(1, 0.78, Math.min(1, a)), cx = 540 + dd * STEP, cy = CY + Math.min(1, a) * 34, sx = main ? mix(w0 / CW, s, q) : s, sy = main ? mix(h0 / CH, s, q) : s;
          const X = main ? mix(x0 + w0 / 2, cx, q) : cx, Y = main ? mix(y0 + h0 / 2, cy, q) - leap * 60 : cy;
          return <div key={i} style={abs({ left: X - CW / 2, top: Y - CH / 2, width: CW, height: CH, opacity: 1 - tw(a, 1.35, 1.8), transform: `rotate(${dd * 6.5 + (main ? leap * -4 : 0)}deg) scale(${sx},${sy})` })}>
            <PackCard i={i} focus={Math.max(0, 1 - a) * (main ? k : 1)} />
            <div style={abs({ inset: 0, borderRadius: 74, background: "#071a40", opacity: 0.34 * Math.min(1, a) })} />
          </div>;
        })}
      </Smear>
      <Notification t={t} id="pack" from={at + 0.34} to={out} y={1408} w={948} h={206} size={62}
        title={<div style={{ opacity: n, transform: `translateX(${(1 - n) * 60}px)` }}>{CARDS[cur].copy.title}</div>}
        sub={<div style={{ opacity: n, transform: `translateX(${(1 - n) * 100}px)` }}>{CARDS[cur].copy.parts}</div>} />
    </>
  );
};

/** Headline in the darkened screen while the packs go by. */
export const PackHeadline: React.FC<{ t: number }> = ({ t }) => {
  const at = T.burst + 0.3, out = T.offer - 0.12, f: React.CSSProperties = { fontFamily: AR, fontWeight: 700, fontSize: 73, lineHeight: 1.3 };
  return (
    <>
      <Slam t={t} id="h1" at={at} out={out} y={512} dx={420} style={{ ...f, color: "#fff" }}>{TXT.ready1} <span style={{ color: LIME }}>{TXT.ready2}</span></Slam>
    </>
  );
};

// ---------------------------------------------------------------- offer
export const Offer: React.FC<{ t: number }> = ({ t }) => {
  const at = T.offer, out = T.end - 0.14; if (t < at || t > out + 0.25) return null;
  const p = pop(t, at + 0.02, 12, 210), v = 1 - tw(t, at, at + 0.24, 0, 1, OUT), o = tw(t, out, out + 0.18), f: React.CSSProperties = { fontFamily: AR, fontWeight: 700, color: "#fff" };
  const w = 590, h = 640, y = 1000;
  return (
    <div style={{ opacity: 1 - o }}>
      <Smear id="box" x={v * 10} y={v * 26} style={abs({ left: 540 - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${1.5 - 0.5 * p})`, opacity: tw(t, at, at + 0.1) })}>
        <div style={abs({ inset: 0, borderRadius: 60, border: "5px solid rgba(255,255,255,.92)" })} />
      </Smear>
      <Slam t={t} id="o1" at={at + 0.05} out={out} y={690} dx={-420} style={{ ...f, fontSize: 112, lineHeight: 1.3 }}>{TXT.offer1}</Slam>
      <Slam t={t} id="o2" at={at + 0.13} out={out} y={830} dx={420} style={{ ...f, fontSize: 116, lineHeight: 1.3, color: LIME }}>{TXT.offer2}</Slam>
      <Slam t={t} id="o3" at={at + 0.24} out={out} y={1010} dy={120} style={{ ...f, fontSize: 62, lineHeight: 1.4 }}>{TXT.offer3}</Slam>
      <Slam t={t} id="o4" at={at + 0.34} out={out} y={1112} dy={140} style={{ fontFamily: LAT, fontWeight: 800, fontSize: 98, lineHeight: 1.25, letterSpacing: "-.035em", color: "#fff" }}>{TXT.date}</Slam>
    </div>
  );
};

// ---------------------------------------------------------------- end card
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const at = T.end; if (t < at) return null;
  const p = pop(t, at, 14, 150), W = 940, cw = W / 2 - 20;
  return (
    <>
      <Slam t={t} id="site" at={at + 0.75} out={99} y={1512} dy={70} style={{ fontFamily: LAT, fontWeight: 800, fontSize: 60, letterSpacing: "-.02em", color: "#fff" }}>{TXT.site}</Slam>
      <div style={abs({ left: 540 - W / 2, top: 505, width: W, height: 560, borderRadius: 66, background: "linear-gradient(170deg,#ffffff,#dfeaf5)", boxShadow: "0 40px 80px -20px rgba(1,8,28,.7), inset 0 3px 0 #fff", opacity: tw(t, at, at + 0.1), transform: `scale(${0.45 + 0.55 * p})` })}>
        {LINEUP.map((id, i) => {
          const q = pop(t, at + 0.05 + i * 0.07, 13, 170), l = pack(id).full, w = Math.min(cw - 40, (238 * l.w) / l.h), h = (w * l.h) / l.w;
          return <div key={id} style={abs({ left: 20 + (i % 2) * cw, top: 22 + Math.floor(i / 2) * 264 + 238 - h, width: cw, height: h, display: "grid", placeItems: "end center", opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 110}px) scale(${0.7 + 0.3 * q})` })}>
            <i style={abs({ left: 14, right: 14, bottom: -8, height: 18, borderRadius: "50%", background: "#0b1c3a", opacity: 0.35, filter: "blur(8px)" })} />
            <Img src={staticFile(l.src)} style={{ position: "relative", width: w, height: h }} />
          </div>;
        })}
      </div>
      <Notification t={t} id="cta" from={at + 0.4} y={1204} w={980} h={228} size={72} title={TXT.cta1} sub={<span style={{ color: LIME, fontWeight: 700, fontSize: 52 }}>{TXT.cta2}</span>} />
      <ContactBar t={t} at={at + 0.62} />
    </>
  );
};
const ContactBar: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  if (t < at) return null;
  const p = pop(t, at, 13, 170), W = 860, H = 158, beat = 1 + 0.05 * hump((t - at - 0.8) % 1, 0, 0.36) * (t > at + 0.8 && t < T.durationInFrames / T.fps - 0.75 ? 1 : 0);
  return (
    <div style={abs({ left: 540 - W / 2, top: 1416 - H / 2, width: W, height: H, opacity: tw(t, at, at + 0.1), transform: `translateY(${(1 - p) * 90}px) scale(${0.7 + 0.3 * p})` })}>
      <LiquidGlass id="tel" w={W} h={H} r={79}>
        <div style={abs({ inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 32, fontFamily: LAT, fontWeight: 800, fontSize: 67, letterSpacing: "-.025em", color: "#fff", textShadow: "0 2px 14px rgba(2,14,44,.55)" })}>
          <div style={{ transform: `scale(${beat})` }}><AppTile s={98} bg="linear-gradient(150deg,#77cf3c,#3f9a22)"><span style={{ color: "#fff" }}><Icon n="phone" s={54} w={2.2} /></span></AppTile></div>{TXT.phone}
        </div>
      </LiquidGlass>
    </div>
  );
};
export { SCREEN };
