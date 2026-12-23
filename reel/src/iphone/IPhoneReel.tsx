import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import "./fonts";
import { CATEGORIES, TXT } from "./copy";
import { GlassNotificationWidget as Widget, glass } from "./Glass";
import { Hand, Ripple, Touch } from "./Hand";
import { FIELD, LockScreen, RESULT, SEARCH_KEY, SafariBar, SafariGoogleSearch, StatusBar } from "./SafariGoogleSearch";
import { CaisseProEndCard, CalendarMorph, ProductExtraction, ReelLogo } from "./scenes";
import { BURGER, Website, rowPoint } from "./Website";
import { COLORS } from "../config";
import { AR } from "./fonts";
import { Cam, FPS, INOUT, MIRROR_CSS, OUT, PH, PW, RASTER, SCREEN_CSS, SH, SW, T, camera, mix, plate, tw, uiToCanvas } from "./stage";

const abs = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });

/** Everything the finger touches, in order. */
const TOUCHES: Touch[] = [
  { at: T.unlock, p: [196, 800], to: [204, 480], dur: 0.32 },
  { at: T.field, p: FIELD, off: true },
  { at: T.search, p: SEARCH_KEY },
  { at: T.result, p: RESULT, off: true },
  ...T.scrolls.map((s) => ({ at: s.at, p: [236, 640], to: [246, 640 - s.by * 0.34], dur: 0.3 })),
  { at: T.menu, p: BURGER },
  ...T.categories.map((at, i) => ({ at, p: rowPoint(i), off: i === 4 })),
];

/** What the iPhone displays at time t (390 x 880 units). */
export const Screen: React.FC<{ t: number; taps?: boolean }> = ({ t, taps }) => {
  const web = tw(t, T.result + 0.16, T.result + 0.5, 0, 1, OUT);
  const kb = tw(t, T.keyboard, T.keyboard + 0.3) * (1 - tw(t, T.search + 0.2, T.search + 0.5));
  return (
    <div style={abs({ left: 0, top: 0, width: SW, height: SH, overflow: "hidden", background: "#fff", zoom: RASTER })}>
      {t < T.result + 0.6 ? <><SafariGoogleSearch t={t} /><SafariBar url="google.com" hide={kb} /></> : null}
      {web > 0 ? <div style={abs({ inset: 0, opacity: web, transform: `translateX(${(1 - web) * 60}px)` })}><Website t={t} /></div> : null}
      <StatusBar />
      <LockScreen t={t} />
      {taps ? TOUCHES.filter((x) => !x.to).map((x) => <Ripple key={x.at} t={t} at={x.at} p={x.p} color={x.at > T.menu ? "255,255,255" : undefined} />) : null}
    </div>
  );
};

/** The approved room, sharp at first, falling out of focus as the camera reaches the phone. */
const RealBackgroundScene: React.FC<{ t: number }> = ({ t }) => {
  const b = tw(t, 3.6, 7.6) + 0.55 * tw(t, 31.4, 33) - 0.3 * tw(t, 35.8, 37) + 0.45 * tw(t, 43.8, 45.4);
  const full = abs({ left: 0, top: 0, width: PW, height: PH });
  return <><Img src={staticFile("iphone/bg.jpg")} style={full} /><Img src={staticFile("iphone/bg_b1.jpg")} style={{ ...full, opacity: Math.min(1, b) }} /><Img src={staticFile("iphone/bg_b2.jpg")} style={{ ...full, opacity: Math.min(1, Math.max(0, b - 1)) }} /></>;
};

const IPhoneCloseUp: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const [x0, y0, x1, y1] = plate.phone, on = tw(t, T.wake, T.wake + 0.6), near = tw(t, 3, 7.3), box = abs({ left: 0, top: 0, width: SW * RASTER, height: SH * RASTER, transformOrigin: "0 0", backfaceVisibility: "hidden" });
  const soft = 3.2 * tw(t, T.extract + 0.2, T.extract + 1.1) * (1 - tw(t, T.dock, T.dock + 0.6)) + 1.6 * tw(t, T.trio[0] - 0.3, T.trio[0] + 0.5) - 1.6 * tw(t, 43.9, 45);
  const glare = -30 + (cam.x - 790) * 1.2 + (cam.y - 1400) * 0.28 + t * 0.35;
  return (
    <div style={abs({ inset: 0, filter: soft > 0.1 ? `blur(${soft}px)` : undefined })}>
      <div style={abs({ left: 430, top: 2322, width: 760, height: PH - 2322, overflow: "hidden", opacity: 0.2 * on * (1 - 0.35 * near), maskImage: "linear-gradient(#000,rgba(0,0,0,.35))" })}>
        <div style={abs({ left: -430, top: -2322, width: PW, height: PH, filter: "blur(2.5px)" })}><div style={{ ...box, transform: MIRROR_CSS }}><Screen t={t} /></div></div>
      </div>
      <div style={abs({ inset: 0, transformOrigin: "805px 2290px", transform: `scale(${1 + 0.018 * near})` })}>
        <div style={abs({ left: x0 - 60, top: y0 - 60, width: x1 - x0 + 120, height: y1 - y0 + 120, borderRadius: 200, background: "radial-gradient(closest-side, rgba(120,190,255,.5), rgba(120,220,120,.16) 60%, transparent)", opacity: 0.5 * on * (1 - on * 0.55), filter: "blur(30px)" })} />
        <div style={{ ...box, transform: SCREEN_CSS }}>
          <Screen t={t} taps />
          <div style={abs({ inset: 0, background: `linear-gradient(112deg, transparent ${glare}%, rgba(255,255,255,.13) ${glare + 9}%, rgba(255,255,255,.05) ${glare + 24}%, transparent ${glare + 25}%), linear-gradient(200deg, rgba(150,60,60,.055), transparent 40%)` })} />
          <div style={abs({ inset: 0, background: "#e9e2e2", mixBlendMode: "multiply", opacity: 0.55 })} />
        </div>
        <Img src={staticFile("iphone/phone.webp")} style={abs({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 })} />
      </div>
    </div>
  );
};

/** The tapped Google result leaves the screen and becomes the "site is open" notification. */
const ResultMorph: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const a = T.result + 0.12, b = a + 0.85; if (t < a || t > b + 0.3) return null;
  const [x0, y0] = uiToCanvas(cam, 8, 204), [x1, y1] = uiToCanvas(cam, 382, 400), k = tw(t, a, b, 0, 1, INOUT), W = 480, H = 96;
  const w = mix(x1 - x0, W, k), h = mix(y1 - y0, H, k), g = glass(mix(0.5, 0.72, k), mix(6, 24, k)), s = Math.sin(k * Math.PI);
  return (
    <div style={abs({ left: mix((x0 + x1) / 2, 540, k) - w / 2, top: mix((y0 + y1) / 2, WY, k) - h / 2, width: w, height: h, ...g, borderRadius: mix(16, 28, k), opacity: tw(t, a, a + 0.12) * (1 - tw(t, b, b + 0.3)), overflow: "hidden" })}>
      <div style={abs({ inset: 0, background: `linear-gradient(105deg, transparent ${k * 130 - 40}%, rgba(42,143,214,.35) ${k * 130 - 22}%, rgba(255,255,255,.7) ${k * 130 - 14}%, rgba(127,193,54,.35) ${k * 130 - 6}%, transparent ${k * 130 + 10}%)`, opacity: s })} />
    </div>
  );
};
const WY = 338;

export const IPhoneReel: React.FC<{ audio?: string | null; guides?: boolean }> = ({ audio, guides }) => {
  const t = useCurrentFrame() / FPS, cam = camera(t);
  let cur = -1; T.categories.forEach((c, i) => { if (t >= c) cur = i; });
  return (
    <AbsoluteFill style={{ background: "#c9cbc9", overflow: "hidden" }}>
      <div style={abs({ left: 0, top: 0, width: PW, height: PH, transformOrigin: "0 0", transform: `translate(${540 - cam.x * cam.s}px,${960 - cam.y * cam.s}px) scale(${cam.s})` })}>
        <RealBackgroundScene t={t} />
        <IPhoneCloseUp t={t} cam={cam} />
      </div>
      <ResultMorph t={t} cam={cam} />
      <Hand t={t} cam={cam} touches={TOUCHES} />
      <AbsoluteFill style={{ background: "radial-gradient(1200px 1500px at 50% 48%, transparent 62%, rgba(10,20,40,.20))" }} />
      <AbsoluteFill style={{ background: "rgba(236,242,248,.16)", opacity: tw(t, T.endcard - 0.3, T.endcard + 0.6) }} />

      <Widget t={t} from={1.3} to={4.3} x={540} y={560} icon="store" text={TXT.ask} motion="rise" size={46} green />
      <Widget t={t} from={7.1} to={8.75} x={540} y={WY} icon="search" text={TXT.search} motion="focus" />
      <Widget t={t} from={T.result + 0.8} to={16.7} x={540} y={WY} icon="globe" text={TXT.open} motion="focus" green seed={2} />
      <Widget t={t} from={19.0} to={22.7} x={540} y={WY} icon="box" text={TXT.ready} motion="rise" seed={4} />
      {T.categories.map((at, i) => cur >= i ? <CatLabel key={at} t={t} from={at + 0.14} to={(T.categories[i + 1] ?? 31.1) - 0.04} text={CATEGORIES[i].ar} /> : null)}
      <ProductExtraction t={t} cam={cam} />
      <Widget t={t} from={T.trio[0]} to={39.75} x={640} y={412} icon="layers" text={TXT.choose} motion="rise" size={50} />
      <Widget t={t} from={T.trio[1]} to={39.85} x={350} y={1010} icon="calendar" text={TXT.organised} motion="focus" size={50} green seed={3} />
      <Widget t={t} from={T.trio[2]} to={39.95} x={690} y={1500} icon="check" text={TXT.start} motion="scale" size={50} seed={5} />
      <CalendarMorph t={t} />
      <CaisseProEndCard t={t} />
      <ReelLogo t={t} />
      {guides ? <div style={abs({ left: 110, top: 190, width: 860, height: 1500, border: "3px dashed magenta" })} /> : null}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};

/** Arabic name of the selected category, above the phone. */
const CatLabel: React.FC<{ t: number; from: number; to: number; text: string }> = ({ t, from, to, text }) => {
  if (t < from || t > to + 0.2) return null;
  const a = tw(t, from, from + 0.3, 0, 1, OUT), o = tw(t, to, to + 0.18);
  return <div dir="rtl" style={abs({ left: 540, top: WY, transform: `translate(-50%,-50%) translateY(${(1 - a) * 34 - o * 22}px)`, opacity: a * (1 - o), ...glass(0.76), borderRadius: 32, padding: "8px 46px 14px", whiteSpace: "nowrap", fontFamily: AR, fontWeight: 700, fontSize: 56, lineHeight: 1.45, color: COLORS.ink })}>{text}</div>;
};
