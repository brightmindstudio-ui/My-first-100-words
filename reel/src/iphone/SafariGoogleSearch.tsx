import React from "react";
import { Img, staticFile } from "remotion";
import { assets } from "../config";
import { AR, GOOGLE, IOS } from "./fonts";
import { Icon } from "./Icon";
import { INOUT, OUT, SH, SW, T, mix, tw } from "./stage";

const q = T.type.text;
export const typed = (t: number) => Math.max(0, Math.min(q.length, Math.floor((t - T.type.from) / T.type.step) + 1));
const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });

/** Real position of the iPhone status row in the photo (left and right of the notch). */
export const StatusBar: React.FC<{ color?: string }> = ({ color = "#16202f" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 49, color, fontFamily: IOS, fontWeight: 600, zIndex: 30 }}>
    <span style={abs({ left: 28, top: 15, fontSize: 16.5, letterSpacing: "-.02em" })}>12:29</span>
    <div style={abs({ right: 22, top: 18, display: "flex", gap: 5, alignItems: "center" })}>
      <svg width="17" height="12">{[4, 6.5, 9, 11.5].map((h, i) => <rect key={i} x={i * 4.5} y={12 - h} width="3" height={h} rx="1" fill="currentColor" />)}</svg>
      <span style={{ fontSize: 12.5 }}>5G</span>
      <svg width="26" height="13"><rect x=".6" y=".6" width="21.800" height="11.800" rx="3.600" fill="none" stroke="currentColor" strokeOpacity=".45" /><rect x="2.200" y="2.200" width="15.500" height="8.600" rx="2.200" fill="currentColor" /><path d="M24 4.500v4c1-.400 1.500-1.100 1.500-2S25 4.900 24 4.500Z" fill="currentColor" opacity=".5" /></svg>
    </div>
  </div>
);

/** iOS Safari bottom bar. c = 0 full, 1 collapsed while scrolling (as in the approved photo). */
export const SafariBar: React.FC<{ url: string; c?: number; load?: number; hide?: number }> = ({ url, c = 0, load = 0, hide = 0 }) => {
  const h = mix(134, 62, c);
  return (
    <div style={abs({ left: 0, right: 0, bottom: 0, height: h, zIndex: 20, transform: `translateY(${hide * 140}px)`, background: "rgba(246,247,249,.94)", borderTop: "0.7px solid rgba(20,40,70,.18)", fontFamily: IOS })}>
      <div style={abs({ left: mix(10, 90, c), right: mix(10, 90, c), top: mix(8, 6, c), height: mix(46, 28, c), borderRadius: 13, background: `rgba(255,255,255,${1 - c})`, boxShadow: c < 0.9 ? `0 1px 8px rgba(10,30,60,${0.14 * (1 - c)})` : undefined, display: "flex", alignItems: "center", justifyContent: "center", color: "#1b2738", overflow: "hidden" })}>
        <span style={abs({ left: 13, fontSize: 17, fontWeight: 500, opacity: 1 - c * 2 })}>AA</span>
        <span style={{ display: "flex", gap: 5, alignItems: "center", fontSize: mix(16, 13, c) }}><Icon n="lock" s={mix(12, 10, c)} w={2.4} color="#5b6777" />{url}</span>
        <Icon n="reload" s={18} w={2.1} style={abs({ right: 13, opacity: 1 - c * 2 })} />
        {load > 0 && load < 1 ? <div style={abs({ left: 0, bottom: 0, height: 2.6, width: `${load * 100}%`, background: "#1683e0" })} /> : null}
      </div>
      <div style={abs({ left: 22, right: 22, top: 66, display: "flex", justifyContent: "space-between", color: "#1378d6", opacity: 1 - c * 2.2 })}>
        <Icon n="left" s={25} w={2.1} /><Icon n="right" s={25} w={2.1} color="#b6c0cc" /><Icon n="share" s={24} w={1.8} /><Icon n="book" s={24} w={1.8} /><Icon n="tabs" s={24} w={1.8} />
      </div>
      <div style={abs({ left: "50%", bottom: 7, width: 134, height: 5, marginLeft: -67, borderRadius: 3, background: "#16202f" })} />
    </div>
  );
};

const G: [string, string][] = [["G", "#4285f4"], ["o", "#ea4335"], ["o", "#fbbc05"], ["g", "#4285f4"], ["l", "#34a853"], ["e", "#ea4335"]];
const GoogleWord: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ fontFamily: GOOGLE, fontWeight: 500, fontSize: size, letterSpacing: "-.045em" }}>{G.map(([c, k], i) => <span key={i} style={{ color: k }}>{c}</span>)}</span>
);

const ROWS = ["azertyuiop", "qsdfghjklm", "wxcvbn"];
/** Which key is down at time t (index of the character being typed). */
const Keyboard: React.FC<{ t: number }> = ({ t }) => {
  const up = tw(t, T.keyboard, T.keyboard + 0.42, 0, 1, OUT) * (1 - tw(t, T.search + 0.12, T.search + 0.45));
  if (up <= 0) return null;
  const i = Math.floor((t - T.type.from) / T.type.step), ph = (t - T.type.from) / T.type.step - i;
  const cur = i >= 0 && i < q.length && ph < 0.86 ? q[i].toLowerCase() : "", shift = i < 0 || (i + 1 < q.length && q[i + 1] !== q[i + 1].toLowerCase());
  const go = t > T.search - 0.03 && t < T.search + 0.16;
  const key = (c: string, x: number, y: number, w = 33.4) => {
    const on = cur === c;
    return (
      <div key={c} style={abs({ left: x, top: y, width: w, height: 43, borderRadius: 5.5, background: "#fff", boxShadow: "0 1.200px 0 #8d939c", display: "grid", placeItems: "center", fontSize: 22, color: "#142033", zIndex: on ? 5 : 1 })}>
        {on ? <div style={abs({ left: -8, right: -8, top: -56, height: 100, borderRadius: 12, background: "#fff", boxShadow: "0 5px 16px rgba(10,25,50,.32)", display: "flex", justifyContent: "center", paddingTop: 8, fontSize: 35 })}>{shift || q[i] !== c ? c.toUpperCase() : c}</div> : shift ? c.toUpperCase() : c}
      </div>
    );
  };
  const util = (x: number, y: number, w: number, ch: React.ReactNode, s: React.CSSProperties = {}) => (
    <div style={abs({ left: x, top: y, width: w, height: 43, borderRadius: 5.5, background: "#aeb5c0", boxShadow: "0 1.200px 0 #868c96", display: "grid", placeItems: "center", fontSize: 15.5, color: "#142033", ...s })}>{ch}</div>
  );
  return (
    <div style={abs({ left: 0, right: 0, bottom: 0, height: 312, zIndex: 25, transform: `translateY(${(1 - up) * 320}px)`, background: "#d2d6dd", fontFamily: IOS })}>
      <div style={abs({ left: 0, right: 0, top: 0, height: 44, display: "flex", alignItems: "center", color: "#142033", fontSize: 16 })}>
        {["Caisse", "Caisse Pro", "Maroc"].map((w, k) => <span key={w} style={{ flex: 1, textAlign: "center", borderLeft: k ? "1px solid #b3b9c3" : undefined, opacity: typed(t) > 1 ? 1 : 0 }}>{w}</span>)}
      </div>
      {ROWS.map((r, j) => [...r].map((c, k) => key(c, 3.5 + k * 38.5 + (j === 2 ? 77 : 0), 50 + j * 54)))}
      {util(3.5, 158, 52, <Icon n="up" s={20} w={2} />, shift ? { background: "#fff" } : {})}
      {util(334.5, 158, 52, <Icon n="left" s={20} w={2} />)}
      {util(3.5, 212, 92, "123")}
      <div style={abs({ left: 101, top: 212, width: 186, height: 43, borderRadius: 5.5, background: cur === " " ? "#b9c0cb" : "#fff", boxShadow: "0 1.200px 0 #8d939c", display: "grid", placeItems: "center", fontSize: 15.5, color: "#142033" })}>espace</div>
      {util(293, 212, 93.5, "rechercher", { background: go ? "#0a5cc0" : "#1683f5", color: "#fff", fontSize: 15 })}
      <Icon n="globe" s={24} w={1.6} color="#4a5568" style={abs({ left: 26, bottom: 12 })} /><Icon n="mic" s={24} w={1.6} color="#4a5568" style={abs({ right: 26, bottom: 12 })} />
    </div>
  );
};

/** Position of the elements the finger touches (screen units). */
export const FIELD = [150, 338], SEARCH_KEY = [336, 804], RESULT = [170, 262];

const Pill: React.FC<{ y: number; x: number; focus: number; t: number }> = ({ y, x, focus, t }) => {
  const n = typed(t), blink = t < T.type.from ? Math.floor((t - T.field) * 2.4) % 2 === 0 : t < T.search;
  return (
    <div style={abs({ left: x, right: x, top: y, height: 50, borderRadius: 25, background: "#fff", border: "1px solid #dfe3e8", boxShadow: `0 1px 7px rgba(30,50,90,${0.12 + 0.1 * focus})`, display: "flex", alignItems: "center", padding: "0 16px", gap: 12, fontFamily: GOOGLE, fontSize: 18.5, color: "#1c2c44" })}>
      <Icon n="search" s={20} w={2} color="#7b8798" />
      <span style={{ whiteSpace: "pre", flex: 1 }}>{q.slice(0, n)}{focus > 0 && blink ? <span style={{ display: "inline-block", width: 2, height: 22, background: "#1a73e8", verticalAlign: "-4px", marginLeft: 1 }} /> : null}{n === 0 && focus === 0 ? <span style={{ color: "#8b96a5" }}>Rechercher</span> : null}</span>
      {n > 0 ? <Icon n="close" s={19} w={2} color="#7b8798" /> : <Icon n="mic" s={20} w={2} color="#4285f4" />}
    </div>
  );
};

export const Favicon: React.FC<{ s?: number }> = ({ s = 28 }) => {
  const l = assets.logo.symbol, k = (s * 0.66) / Math.max(l.w, l.h);
  return <span style={{ width: s, height: s, borderRadius: "50%", background: "#fff", border: "1px solid #dde3ea", display: "grid", placeItems: "center", flexShrink: 0 }}><Img src={staticFile(l.src)} style={{ width: l.w * k, height: l.h * k }} /></span>;
};

/** Google home -> typing -> one plain result. No ratings, no figures. */
export const SafariGoogleSearch: React.FC<{ t: number }> = ({ t }) => {
  const f = tw(t, T.field + 0.06, T.field + 0.5, 0, 1, INOUT), r = tw(t, T.search + 0.25, T.search + 0.6, 0, 1, OUT);
  const press = t > T.result - 0.04 && t < T.result + 0.3;
  return (
    <div style={abs({ inset: 0, background: "#fff", overflow: "hidden" })}>
      <div style={abs({ inset: 0, opacity: 1 - r })}>
        <div style={abs({ left: 18, right: 18, top: 66, display: "flex", justifyContent: "space-between", color: "#5b6777", opacity: 1 - f })}><Icon n="menu" s={23} /><span style={{ width: 30, height: 30, borderRadius: 15, background: "linear-gradient(140deg,#7fc136,#0366ac)" }} /></div>
        <div style={abs({ left: 0, right: 0, top: 218 - f * 60, textAlign: "center", opacity: 1 - f * 1.6 })}><GoogleWord size={66} /></div>
        <Pill y={mix(314, 66, f)} x={mix(20, 14, f)} focus={f} t={t} />
        {f > 0.9 && typed(t) > 2 ? (
          <div style={abs({ left: 28, right: 24, top: 134, fontFamily: GOOGLE, fontSize: 17, color: "#24344c" })}>
            {["caisse pro maroc", "caisse enregistreuse maroc", "caisse tactile restaurant"].map((s) => <div key={s} style={{ display: "flex", gap: 16, alignItems: "center", height: 46 }}><Icon n="search" s={18} color="#93a0b1" />{s}</div>)}
          </div>
        ) : null}
      </div>
      {r > 0 ? (
        <div style={abs({ inset: 0, opacity: r, transform: `translateY(${(1 - r) * 26}px)`, fontFamily: GOOGLE, color: "#24344c" })}>
          <div style={abs({ left: 0, right: 0, top: 54, textAlign: "center" })}><GoogleWord size={29} /></div>
          <Pill y={98} x={14} focus={0} t={99} />
          <div style={abs({ left: 18, right: 0, top: 164, display: "flex", gap: 24, fontSize: 14.5, color: "#5f6b7c" })}>{["Tous", "Images", "Vidéos", "Maps", "Web"].map((s, i) => <span key={s} style={{ paddingBottom: 9, color: i ? undefined : "#16335f", borderBottom: i ? undefined : "3px solid #1a73e8", fontWeight: 500 }}>{s}</span>)}</div>
          <div style={abs({ left: 0, right: 0, top: 195, borderTop: "1px solid #e6eaef" })} />
          <div style={abs({ left: 8, right: 8, top: 204, padding: "10px 10px 14px", borderRadius: 14, background: press ? "#e3eefb" : "#fff" })}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Favicon s={31} /><div style={{ lineHeight: 1.25 }}><div style={{ fontSize: 15.5, color: "#1c2c44" }}>Caisse Pro Maroc</div><div style={{ fontSize: 13, color: "#5f6b7c" }}>https://caissepromaroc.com</div></div><Icon n="dots" s={18} color="#7b8798" style={{ marginLeft: "auto" }} /></div>
            <div style={{ fontSize: 20.5, lineHeight: 1.28, color: "#1a4fb4", marginTop: 9 }}>Caisse Pro Maroc – Pack caisse enregistreuse POS au Maroc</div>
            <div style={{ fontSize: 14.5, lineHeight: 1.42, marginTop: 6, color: "#4b586b" }}>Solutions pour cafés, restaurants et magasins. Des packs POS prêts à l'emploi, disponibles pour restaurants, cafés, boutiques…</div>
          </div>
          {["CAFE/SNACK/RESTAURANT", "MINIMARKET/EPICERIE", "PARAPHARMACIE"].map((s, i) => <div key={s} style={abs({ left: 18, right: 18, top: 412 + i * 49, height: 49, borderTop: "1px solid #e6eaef", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 15.5, color: "#1a4fb4" })}>{s}<Icon n="right" s={17} color="#93a0b1" /></div>)}
          <div style={abs({ left: 0, right: 0, top: 562, height: 8, background: "#eff2f5" })} />
          {[0, 1].map((k) => <div key={k} style={abs({ left: 18, top: 590 + k * 128 })}><div style={{ display: "flex", gap: 10 }}><i style={{ width: 28, height: 28, borderRadius: 14, background: "#e8ecf1" }} /><i style={{ width: 128, height: 11, marginTop: 8, borderRadius: 6, background: "#e8ecf1" }} /></div>{[300, 332, 236].map((w, i) => <i key={i} style={{ display: "block", width: w, height: i ? 10 : 15, marginTop: 11, borderRadius: 6, background: i ? "#eff2f5" : "#dfe6f1" }} />)}</div>)}
        </div>
      ) : null}
      <Keyboard t={t} />
    </div>
  );
};

/** Lock screen shown when the phone wakes, swiped away to reveal Safari. */
export const LockScreen: React.FC<{ t: number }> = ({ t }) => {
  const on = tw(t, T.wake, T.wake + 0.55, 0, 1, OUT), up = tw(t, T.unlock + 0.12, T.unlock + 0.72, 0, 1, INOUT), l = assets.logo;
  if (up >= 1) return null;
  return (
    <div style={abs({ inset: 0, zIndex: 40, transform: `translateY(${-up * SH * 1.02}px)`, background: "#05080d", overflow: "hidden", borderRadius: up > 0 ? 40 : 0 })}>
      <div style={abs({ inset: 0, opacity: on, transform: `scale(${1.09 - 0.09 * on})`, background: "radial-gradient(420px 380px at 82% 12%, #7fc136 0%, rgba(127,193,54,0) 70%), radial-gradient(520px 520px at 10% 88%, #0a3f86, rgba(10,63,134,0) 75%), linear-gradient(165deg,#0f7fcb,#0b4a93 55%,#0b2a5b)" })} />
      <div style={{ opacity: on }}>
        <StatusBar color="#fff" />
        <div style={abs({ left: 0, right: 0, top: 118, textAlign: "center", fontFamily: IOS, fontWeight: 600, fontSize: 86, letterSpacing: "-.04em", lineHeight: 1, color: "#fff" })}>12:29</div>
        <div style={abs({ left: SW / 2 - 62, top: 392, width: 124, height: 124, borderRadius: 32, background: "rgba(255,255,255,.94)", display: "grid", placeItems: "center", boxShadow: "0 14px 40px rgba(4,20,50,.35)" })}><Img src={staticFile(l.symbol.src)} style={{ height: 84, width: (84 * l.symbol.w) / l.symbol.h }} /></div>
        <div style={abs({ left: "50%", bottom: 9, width: 134, height: 5, marginLeft: -67, borderRadius: 3, background: "#fff" })} />
      </div>
    </div>
  );
};
export { AR };
