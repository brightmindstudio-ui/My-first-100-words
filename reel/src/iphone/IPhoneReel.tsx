import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { COLORS, PUBLISH_DATE, daysLeft } from "../config";
import { Logo } from "../lib";
import { CATEGORIES, TXT } from "./copy";
import { AR } from "./fonts";
import { LiquidGlass, Notification } from "./Glass";
import { RESULT, SEARCH_KEY, SafariBar, SafariGoogleSearch, StatusBar } from "./SafariGoogleSearch";
import { EndCard, LockScreen, Offer, PackCarousel, PackHeadline, Smear } from "./scenes";
import { FPS, INOUT, OUT, SCREEN, SH, SW, T, U, hump, mix, toCanvas, tw } from "./stage";
import { PITCH, Website, scrollY } from "./Website";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });

/** What the iPhone shows at time t. */
const Screen: React.FC<{ t: number }> = ({ t }) => {
  const web = tw(t, T.result + 0.1, T.result + 0.32, 0, 1, OUT), kb = 1 - tw(t, T.search + 0.1, T.search + 0.35), lock = t < T.unlock + 0.2;
  const dim = tw(t, T.burst - 0.06, T.burst + 0.2);
  return (
    <div style={abs({ left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: SCREEN.r, overflow: "hidden", isolation: "isolate", background: "#04102a" })}>
      <div style={abs({ left: 0, top: 0, width: SW, height: SH, zoom: U, overflow: "hidden", background: "#fff" })}>
                  {t < T.result + 0.4 ? <><SafariGoogleSearch t={t} /><SafariBar url={t < T.result + 0.06 ? "google.com" : "caissepromaroc.com"} hide={kb} /></> : null}
          {web > 0 ? <div style={abs({ inset: 0, opacity: web, transform: `scale(${0.9 + 0.1 * web})` })}><Website t={t} /></div> : null}
          <LockScreen t={t} />
        <div style={abs({ inset: 0, zIndex: 50, opacity: dim, background: `linear-gradient(180deg, rgba(4,18,50,.95), rgba(4,20,56,${0.88 + 0.08 * tw(t, T.offer, T.end)}) 50%, rgba(3,14,40,.97))` })} />
        <div style={abs({ inset: 0, zIndex: 60 })}><StatusBar color={dim > 0.5 || lock ? "#fff" : COLORS.ink} time={!lock} /></div>
        <div style={abs({ left: SW / 2 - 56, top: 12, width: 112, height: 33, borderRadius: 17, background: "#000", zIndex: 61 })}><i style={abs({ right: 10, top: 10.5, width: 12, height: 12, borderRadius: 6, background: "radial-gradient(circle at 35% 35%, #26355f, #0a0f1d 65%)" })} /></div>
      </div>
      <div style={abs({ inset: 0, borderRadius: SCREEN.r, background: "linear-gradient(118deg, rgba(255,255,255,.10), rgba(255,255,255,.03) 26%, transparent 26.4%)" })} />
    </div>
  );
};

/** Small light touch point, instead of a hand that hides the screen. */
const TouchDot: React.FC<{ t: number; at: number; p: number[]; to?: number[]; dur?: number }> = ({ t, at, p, to, dur = 0.12 }) => {
  if (t < at - 0.12 || t > at + dur + 0.25) return null;
  const k = to ? tw(t, at, at + dur, 0, 1, (n) => 1 - Math.pow(1 - n, 1.6)) : 0, q = to ?? p, a = tw(t, at - 0.12, at), o = tw(t, at + dur, at + dur + 0.22), r = 44 * (1.35 - 0.35 * a) * (1 + 0.5 * o);
  return <div style={abs({ left: mix(p[0], q[0], k) - r, top: mix(p[1], q[1], k) - r, width: 2 * r, height: 2 * r, borderRadius: "50%", opacity: a * (1 - o), background: "radial-gradient(circle, rgba(3,102,172,.42), rgba(3,102,172,.20) 70%)", border: "4px solid rgba(255,255,255,.95)", boxShadow: "0 6px 22px rgba(3,30,80,.45)" })} />;
};

/** Glass label that follows the scroll: name of the category in view. */
const CategoryTag: React.FC<{ t: number }> = ({ t }) => {
  const from = T.result + 0.42, to = T.tap + 0.12; if (t < from || t > to + 0.2) return null;
  const f = Math.max(0, Math.min(2, scrollY(t) / (PITCH * 1.083))), i = Math.round(f), d = f - i, W = 820, H = 150;
  const a = tw(t, from, from + 0.35, 0, 1, OUT), o = tw(t, to, to + 0.18);
  return (
    <div style={abs({ left: 540 - W / 2, top: 1568 - H / 2 + (1 - a) * 120 + o * 40, width: W, height: H, opacity: a * (1 - o) })}>
      <LiquidGlass id="cat" w={W} h={H} r={75} tint={0.5} blur={11}>
        <div style={abs({ inset: 0, overflow: "hidden", borderRadius: 75 })}>
          <Smear id="cat" y={Math.abs(d) * 14} style={abs({ inset: 0, display: "grid", placeItems: "center", transform: `translateY(${-d * 170}px)`, opacity: 1 - Math.abs(d) * 1.5 })}>
            <div dir="rtl" style={{ fontFamily: AR, fontWeight: 700, fontSize: 70, lineHeight: 1.4, color: "#fff", textShadow: "0 2px 12px rgba(2,14,44,.6)", whiteSpace: "nowrap" }}>{CATEGORIES[i].ar}</div>
          </Smear>
        </div>
      </LiquidGlass>
    </div>
  );
};

export const IPhoneReel: React.FC<{ audio?: string | null; guides?: boolean; publishDate?: string }> = ({ audio, guides, publishDate = PUBLISH_DATE }) => {
  const left = daysLeft(publishDate);
  const t = useCurrentFrame() / FPS, end = T.durationInFrames / FPS;
  const z = 1 + 0.05 * (1 - tw(t, 0, 0.7, 0, 1, OUT)) + 0.055 * (tw(t, 1.9, 2.4) - tw(t, 3.7, 4.2)) + 0.03 * hump(t, T.tap, T.tap + 0.5) + 0.02 * hump(t, T.offer, T.offer + 0.4) + 0.02 * hump(t, T.end, T.end + 0.5) + 0.012 * tw(t, T.end + 0.6, end - 0.5, 0, 1, INOUT);
  const g = T.unlock, C = (x: number, y: number) => toCanvas(x, y);
  return (
    <AbsoluteFill style={{ background: "#0b2a5b", overflow: "hidden" }}>
      <div style={abs({ inset: 0, transform: `scale(${z})`, transformOrigin: "540px 940px" })}>
        <Img src={staticFile("iphone/plate.jpg")} style={abs({ inset: 0, width: 1080, height: 1920 })} />
        <Logo cx={540} cy={150} width={450} />
        <Screen t={t} />
        <TouchDot t={t} at={g - 0.04} p={C(195, 760)} to={C(195, 420)} dur={0.2} />
        <TouchDot t={t} at={T.search} p={C(SEARCH_KEY[0], SEARCH_KEY[1])} />
        <TouchDot t={t} at={T.result} p={C(RESULT[0], RESULT[1])} />
        {T.scrolls.map((s) => <TouchDot key={s.at} t={t} at={s.at} p={C(300, 590)} to={C(300, 300)} dur={0.18} />)}
        <TouchDot t={t} at={T.tap} p={C(195, 400)} dur={0.14} />
        <CategoryTag t={t} />
        <PackHeadline t={t} />
        <PackCarousel t={t} />
        {T.swipes.map((s) => <TouchDot key={s} t={t} at={s - 0.05} p={[800, 1130]} to={[330, 1130]} dur={0.24} />)}
        <Offer t={t} />
        <EndCard t={t} />
        <Notification t={t} id="hook" from={-0.2} to={T.hook} y={1020} w={984} h={284} size={98} subSize={49} alarm={0.3} sub={TXT.hook}
          title={<span style={{ display: "flex", alignItems: "center", gap: 22 }}>{left.lead}<b style={{ color: COLORS.red, background: "#fff", borderRadius: 30, padding: "4px 30px 6px", fontWeight: 700, lineHeight: 1.3, textShadow: "none", transform: `scale(${1 + 0.09 * hump(t, 0.3, 0.6) + 0.09 * hump(t, 0.6, 0.9)})` }}>{left.value}</b></span>} />
      </div>
      {guides ? <div style={abs({ left: 60, top: 110, width: 960, height: 1490, border: "3px dashed magenta" })} /> : null}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
