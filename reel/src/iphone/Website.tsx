import React from "react";
import { Img, staticFile } from "remotion";
import { CATEGORIES } from "./copy";
import { SITE } from "./fonts";
import { Icon } from "./Icon";
import { SafariBar } from "./SafariGoogleSearch";
import { OUT, T, hump, tw } from "./stage";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });
const BLUE = "#3f86c6", INK = "#24344c";
export const HEAD = 116, INTRO = 222, IMG_H = 300, PITCH = 372;

/** Fast flicks: they follow the finger, then glide out. */
export const scrollY = (t: number) => T.scrolls.reduce((y, s) => {
  const u = t - s.at; if (u <= 0) return y;
  const d = 0.42, k = u < 0.17 ? d * (1 - Math.pow(1 - u / 0.17, 1.5)) : d + (1 - d) * (1 - Math.exp(-(u - 0.17) * 9));
  return y + s.by * (u > 0.85 ? 1 : k);
}, 0);
/** Card of category i on the screen at rest after the last flick (screen units). */
export const cardRect = (i: number, y = scrollY(99)) => ({ x: 20, y: HEAD + INTRO + i * PITCH - y, w: 350, h: IMG_H });

export const Website: React.FC<{ t: number }> = ({ t }) => {
  const y = scrollY(t), c = tw(y, 20, 150, 0, 1, (n) => n), load = tw(t, T.result + 0.1, T.result + 0.6, 0.1, 1, OUT);
  return (
    <div style={abs({ inset: 0, background: "#fff", overflow: "hidden", fontFamily: SITE, textAlign: "center" })}>
      <div style={abs({ left: 0, right: 0, top: HEAD - y })}>
        <div style={{ padding: "12px 16px 0", fontSize: 22, lineHeight: 1.32, color: "#2c6bb0" }}>Pack caisse enregistreuse POS au Maroc – Solutions pour cafés, restaurants et magasins | Caisse Pro Maroc</div>
        <div style={{ padding: "7px 14px 0", fontSize: 14, lineHeight: 1.4, color: "#55637a" }}>Des packs POS prêts à l'emploi pour booster vos ventes, disponibles pour restaurants, cafés, boutiques et points de vente.</div>
      </div>
      {CATEGORIES.map((k, i) => {
        const r = cardRect(i, y), press = i === 2 ? hump(t, T.tap - 0.06, T.tap + 0.22) : 0;
        return (
          <div key={k.id} style={abs({ left: r.x, top: r.y, width: r.w, height: IMG_H + 54, background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 2px 14px rgba(20,50,90,.16)", transform: `scale(${1 - 0.05 * press})` })}>
            <Img src={staticFile(`iphone/cat${i + 1}.webp`)} style={abs({ left: 0, top: -6, width: 350, height: 350 })} />
            <div style={abs({ left: 0, right: 0, bottom: 0, height: 54, lineHeight: "54px", background: "#fff", fontSize: 17, fontWeight: 700, color: INK })}>{k.label}</div>
          </div>
        );
      })}
      <div style={abs({ left: 0, right: 0, top: 0, height: 55, background: "#fff", zIndex: 13 })} />
      <div style={abs({ left: 0, right: 0, top: 55, height: HEAD - 55, background: BLUE, color: "#fff", zIndex: 12, boxShadow: "0 2px 8px rgba(10,40,80,.14)" })}>
        <div style={abs({ left: 25, top: 19 })}><Icon n="menu" s={24} w={2} /></div>
        <Img src={staticFile("iphone/site_logo.webp")} style={abs({ left: 58, top: 10, height: 42 })} />
        <div style={abs({ right: 64, top: 19 })}><Icon n="search" s={23} w={1.9} /></div>
        <div style={abs({ right: 23, top: 19 })}><Icon n="cart" s={24} w={1.8} /></div>
      </div>
      <SafariBar url="caissepromaroc.com" c={c} load={load} />
    </div>
  );
};
