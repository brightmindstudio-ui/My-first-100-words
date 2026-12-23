import React from "react";
import { Img, staticFile } from "remotion";
import { pack } from "../config";
import { CATEGORIES } from "./copy";
import { SITE } from "./fonts";
import { Icon } from "./Icon";
import { SafariBar } from "./SafariGoogleSearch";
import { PACKS, PRODUCT_RECT } from "./scenes";
import { INOUT, OUT, T, pop, tw } from "./stage";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });
const BLUE = "#3f86c6", INK = "#24344c";
export const BURGER = [37, 80], ROW0 = 148, ROW = 40;
export const rowPoint = (i: number) => [150, ROW0 + i * ROW + ROW / 2];

/** iOS-like flick: follows the finger, then decelerates; the last one ends with a small rubber-band settle. */
export const scrollY = (t: number) => T.scrolls.reduce((y, s, i) => {
  const u = t - s.at; if (u <= 0) return y;
  const drag = 0.3, d = 0.34, k = u < drag ? d * (1 - Math.pow(1 - u / drag, 1.7)) : d + (1 - d) * (1 - Math.exp(-(u - drag) * 4.6));
  const settle = i === T.scrolls.length - 1 && u > 1 ? Math.sin((u - 1) * 13) * Math.exp(-(u - 1) * 6) * 7 : 0;
  return y + s.by * Math.min(1, k) + settle;
}, 0);

const Header: React.FC<{ open: number }> = ({ open }) => (
  <div style={abs({ left: 0, right: 0, top: 49, height: 61, background: BLUE, color: "#fff", zIndex: 12, boxShadow: "0 2px 8px rgba(10,40,80,.14)" })}>
    <div style={abs({ left: 25, top: 19 })}><Icon n={open > 0.5 ? "close" : "menu"} s={24} w={2} /></div>
    <Img src={staticFile("iphone/site_logo.webp")} style={abs({ left: 58, top: 10, height: 42 })} />
    <div style={abs({ right: 64, top: 19 })}><Icon n="search" s={23} w={1.9} /></div>
    <div style={abs({ right: 23, top: 19 })}><Icon n="cart" s={24} w={1.8} /></div>
  </div>
);

/** Home page of caissepromaroc.com: its own title, text, photos and category names. */
export const Home: React.FC<{ y: number }> = ({ y }) => (
  <div style={abs({ left: 0, right: 0, top: 110 - y, fontFamily: SITE, textAlign: "center" })}>
    <div style={{ padding: "14px 18px 0", fontSize: 23.5, lineHeight: 1.36, color: "#2c6bb0" }}>Pack caisse enregistreuse POS au Maroc – Solutions pour cafés, restaurants et magasins | Caisse Pro Maroc</div>
    <div style={{ padding: "8px 14px 0", fontSize: 15.2, lineHeight: 1.45, color: "#55637a" }}>Des packs POS prêts à l'emploi pour booster vos ventes, avec performance élevée et support continu — disponibles pour restaurants, cafés, boutiques, salons de beauté et points de vente.</div>
    {CATEGORIES.map((c, i) => (
      <div key={c.id} style={{ margin: "18px 20px 0", background: "#fff", boxShadow: "0 1px 10px rgba(20,50,90,.10)" }}>
        <Img src={staticFile(`iphone/cat${i + 1}.webp`)} style={{ width: 350, height: 350, display: "block" }} />
        <div style={{ height: 62, lineHeight: "62px", fontSize: 16.5, color: INK }}>{c.label}</div>
      </div>
    ))}
    <div style={{ height: 300 }} />
  </div>
);

/** Collections list in the site's navigation. The tapped row lights up and the page below changes. */
export const CategorySelector: React.FC<{ t: number }> = ({ t }) => {
  const open = tw(t, T.menu + 0.08, T.menu + 0.5, 0, 1, OUT); if (open <= 0) return null;
  let cur = -1; T.categories.forEach((c, i) => { if (t >= c + 0.03) cur = i; });
  const pos = T.categories.reduce((p, c, i) => (i === 0 ? 0 : p + tw(t, c + 0.03, c + 0.3, 0, 1, INOUT)), 0), on = tw(t, T.categories[0] + 0.03, T.categories[0] + 0.22, 0, 1, OUT);
  const R = PRODUCT_RECT;
  return (
    <>
      {T.categories.map((at, i) => {
        const c = CATEGORIES[i], k = tw(t, at + 0.12, at + 0.5, 0, 1, OUT), gone = i < 4 ? T.categories[i + 1] + 0.55 : 99;
        if (k <= 0 || t > gone) return null;
        const p = pop(t, at + 0.22, 16, 150), l = pack(PACKS[c.pack]).full, h = R.h - 22, w = Math.min(R.w - 40, (h * l.w) / l.h), lifted = i === 4 && ((t >= T.extract && t < T.dock + 0.7));
        return (
          <div key={c.id} style={abs({ left: 0, right: 0, top: 110, bottom: 0, background: "#f5f8fb", zIndex: 3 + i, opacity: k, fontFamily: SITE })}>
            <div style={abs({ left: 24, width: 342, top: 246, height: 206, overflow: "hidden", borderRadius: 6 })}><Img src={staticFile(`iphone/cat${i + 1}.webp`)} style={abs({ left: 0, top: -[104, 118, 92, 116, 108][i], width: 342, height: 342, transform: `scale(${1.08 - 0.08 * k})` })} /></div>
            <div style={abs({ left: R.x, top: R.y - 110, width: R.w, height: R.h, background: "#fff", borderRadius: 6, boxShadow: "0 2px 14px rgba(20,50,90,.13)", opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 46}px)`, display: "grid", placeItems: "center" })}>
              <Img src={staticFile(l.src)} style={{ width: w, height: (w * l.h) / l.w, opacity: lifted ? 0 : 1, filter: "drop-shadow(0 7px 7px rgba(10,25,50,.26))" }} />
            </div>
            <div style={abs({ left: 24, right: 24, top: R.y + R.h - 110 + 8, textAlign: "center", fontSize: 15, color: INK })}>{c.label}</div>
          </div>
        );
      })}
      <div style={abs({ left: 0, right: 0, top: 110, height: 246 * open, overflow: "hidden", zIndex: 11, background: "#fff", boxShadow: "0 12px 26px rgba(12,40,80,.2)", fontFamily: SITE })}>
        <div style={abs({ left: 0, right: 0, top: 0, height: 38, lineHeight: "38px", paddingLeft: 24, fontSize: 13.5, color: "#71809a", borderBottom: "1px solid #e4eaf1" })}>Toutes les Collections</div>
        <div style={abs({ left: 10, right: 10, top: ROW0 - 110 + 3 + pos * ROW, height: ROW - 6, borderRadius: 10, opacity: on, background: "linear-gradient(90deg,#0f6fbd,#2f97cf 62%,#62b336)", boxShadow: "0 5px 14px rgba(20,110,170,.32)" })} />
        {CATEGORIES.map((c, i) => {
          const a = tw(t, T.menu + 0.14 + i * 0.05, T.menu + 0.5 + i * 0.05, 0, 1, OUT), near = on * Math.max(0, 1 - Math.abs(pos - i) * 1.6);
          return <div key={c.id} style={abs({ left: 24, right: 22, top: ROW0 - 110 + i * ROW, height: ROW, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 16, fontWeight: near > 0.5 ? 700 : 400, color: near > 0.5 ? "#fff" : INK, opacity: a, transform: `translateX(${(1 - a) * -18}px)` })}>{c.label}<Icon n={i === cur ? "check" : "right"} s={18} w={i === cur ? 2.6 : 1.8} /></div>;
        })}
      </div>
    </>
  );
};

export const Website: React.FC<{ t: number }> = ({ t }) => {
  const y = scrollY(t), open = tw(t, T.menu + 0.05, T.menu + 0.35), c = tw(y, 20, 150, 0, 1, (n) => n), load = tw(t, T.result + 0.12, T.result + 1.25, 0.08, 1, OUT);
  return (
    <div style={abs({ inset: 0, background: "#fff", overflow: "hidden" })}>
      <Home y={y} />
      <CategorySelector t={t} />
      <div style={abs({ left: 0, right: 0, top: 0, height: 49, background: "#fff", zIndex: 13 })} />
      <Header open={open} />
      <SafariBar url="caissepromaroc.com" c={c} load={load} />
    </div>
  );
};
