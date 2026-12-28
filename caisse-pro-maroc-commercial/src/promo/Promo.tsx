import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { arabic, montserrat } from "../fonts";

// 15 s vertical year-end promo. All times are in seconds; music is 120 BPM, so cuts sit on 0.5 s steps.
export const PROMO_FPS = 60, PROMO_SECONDS = 15;

const BLUE = "#078FBE", GREEN = "#7BCB55", NAVY = "#143247", RED = "#E0202B", YELLOW = "#FFD21F";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1), IN = Easing.bezier(0.7, 0, 0.84, 0), IO = Easing.bezier(0.76, 0, 0.24, 1);
const BACK = Easing.bezier(0.34, 1.4, 0.5, 1);
const go = (t: number, a: number, d: number, e = EXPO) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: e });
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

type Pack = { img: string; ar: number; who: string; name: string; parts: string; old: number; now: number; c1: string; c2: string };
// Prices, contents and sectors exactly as on the supplied posters.
const PACKS: Pack[] = [
  { img: "pack1", ar: 1409 / 967, who: "ملابس · ميني ماركت · بارافارماسي", name: "باك كيس تاكتيل", parts: "شاشة + سكانير + طابعة + درج النقود", old: 7200, now: 6490, c1: "#4FB6FF", c2: "#A5F06B" },
  { img: "pack2", ar: 1394 / 948, who: "مطاعم · مخابز · فاست فود", name: "باك كيس تاكتيل لاسلكي", parts: "شاشة + طابعة + درج النقود", old: 7000, now: 6400, c1: "#86E05A", c2: "#FFE066" },
  { img: "pack3", ar: 1185 / 884, who: "حلويات · مقاهي · حلاقة وسبا", name: "باك كيس تاكتيل", parts: "شاشة + طابعة + درج النقود", old: 5400, now: 4990, c1: "#FF7A85", c2: "#FFC36B" },
  { img: "pack4", ar: 1433 / 943, who: "مقاهي · صالونات شاي · سناك", name: "باك كيس تابليت تاكتيل", parts: "تابليت + طابعة + درج النقود", old: 3200, now: 2990, c1: "#4FB6FF", c2: "#7BE0D0" },
];
const START = [4, 6, 8, 10], END = 12;

const Words: React.FC<{ t: number; at: number; text: string; step?: number; style?: React.CSSProperties }> = ({ t, at, text, step = 0.07, style }) => (
  <div style={{ direction: "rtl", fontFamily: arabic, fontWeight: 800, textAlign: "center", ...style }}>
    {text.split(" ").map((w, i) => {
      const p = go(t, at + i * step, 0.45);
      return (
        <React.Fragment key={i}>
          <span style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 60}px) rotate(${(1 - p) * -5}deg)`, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined }}>{w}</span>{" "}
        </React.Fragment>
      );
    })}
  </div>
);

const Num: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ fontFamily: montserrat, fontWeight: 800, fontVariantNumeric: "tabular-nums", direction: "ltr", display: "inline-block", ...style }}>{children}</span>
);

// ---------- 0.0 – 1.5  hook ----------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (t > 1.7) return null;
  const out = go(t, 1.3, 0.3, IN), three = go(t, 0.45, 0.4, BACK);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.5})`, filter: out > 0 ? `blur(${out * 16}px)` : undefined }}>
      <Words t={t} at={-0.12} text="باقي غير" style={{ position: "absolute", top: 480, width: "100%", fontSize: 150, color: NAVY }} />
      <div style={{ position: "absolute", top: 690, width: "100%", textAlign: "center", opacity: Math.min(1, three * 2), transform: `scale(${lerp(three, 2.2, 1)})`, filter: three < 1 ? `blur(${Math.max(0, 1 - three) * 18}px)` : undefined }}>
        <Num style={{ fontSize: 560, lineHeight: 1, color: RED, letterSpacing: -20 }}>3</Num>
      </div>
      <Words t={t} at={0.7} text="أيام !" style={{ position: "absolute", top: 1230, width: "100%", fontSize: 170, color: NAVY }} />
    </AbsoluteFill>
  );
};

// ---------- 1.5 – 3.6  widgets around the logo ----------
const tile: React.CSSProperties = { width: "100%", height: "100%", borderRadius: 64, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 70px rgba(20,50,71,0.20)", direction: "rtl", fontFamily: arabic, fontWeight: 800 };
const Product: React.FC<{ i: number; w: number }> = ({ i, w }) => <Img src={staticFile(`assets/promo/${PACKS[i].img}.png`)} style={{ width: w, height: w / PACKS[i].ar }} />;
const WIDGETS: { x: number; y: number; w: number; h: number; el: React.ReactNode }[] = [
  { x: 215, y: 330, w: 350, h: 350, el: <div style={{ ...tile, background: "#fff" }}><Product i={0} w={296} /></div> },
  { x: 575, y: 230, w: 270, h: 270, el: <div style={{ ...tile, background: RED, color: "#fff", fontSize: 58, lineHeight: 1.15 }}><Num style={{ fontSize: 120, lineHeight: 1 }}>3</Num>أيام</div> },
  { x: 890, y: 380, w: 340, h: 340, el: <div style={{ ...tile, background: "#fff" }}><Product i={1} w={288} /></div> },
  { x: 160, y: 690, w: 240, h: 240, el: <div style={{ ...tile, background: YELLOW, color: NAVY, fontSize: 44, lineHeight: 1.2 }}>وفر<Num style={{ fontSize: 84, lineHeight: 1, color: RED }}>710</Num>درهم</div> },
  { x: 915, y: 690, w: 240, h: 250, el: <div style={{ ...tile, background: NAVY, color: "#fff", fontSize: 44 }}>إلى<Num style={{ fontSize: 62, lineHeight: 1.2 }}>31/12</Num></div> },
  { x: 200, y: 1400, w: 350, h: 350, el: <div style={{ ...tile, background: "#fff" }}><Product i={2} w={280} /></div> },
  { x: 530, y: 1620, w: 250, h: 250, el: (
    <div style={{ ...tile, background: `linear-gradient(150deg, #93DD6C, ${GREEN})` }}>
      <svg width={130} height={130} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h3l2.6 12.2h11L21 7H6.2" /><circle cx={9} cy={20} r={1.3} /><circle cx={17} cy={20} r={1.3} /></svg>
    </div>) },
  { x: 860, y: 1420, w: 360, h: 360, el: <div style={{ ...tile, background: "#fff" }}><Product i={3} w={304} /></div> },
];

const Swarm: React.FC<{ t: number }> = ({ t }) => {
  if (t < 1.3 || t > 3.9) return null;
  const logo = go(t, 1.6, 0.5), out = go(t, 3.2, 0.42, IN);
  return (
    <AbsoluteFill>
      {WIDGETS.map((w, i) => {
        const p = go(t, 1.35 + i * 0.045, 0.75), o = go(t, 3.1 + (i % 4) * 0.03, 0.45, IN);
        const s = lerp(p, 3, 1) + o * 1.6, k = lerp(p, 3.2, 1) + (t - 2) * 0.035 + o * 2.6; // fly in from outside, then back out past the camera
        const x = 540 + (w.x - 540) * k, y = 960 + (w.y - 960) * k + Math.sin(t * 2.4 + i * 1.7) * 12;
        return (
          <div key={i} style={{ position: "absolute", left: x - w.w / 2, top: y - w.h / 2, width: w.w, height: w.h, opacity: Math.min(1, p * 3),
            transform: `scale(${s}) rotate(${(1 - p) * (i % 2 ? 40 : -40) + Math.sin(t * 1.6 + i) * 2.5}deg)`, filter: p < 0.97 ? `blur(${(1 - p) * 16}px)` : o > 0 ? `blur(${o * 8}px)` : undefined }}>{w.el}</div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `scale(${1 - out * 0.35})` }}>
        <Img src={staticFile("assets/logo/caisse-pro-maroc-logo-transparent.png")} style={{ position: "absolute", left: 190, top: 700, width: 700, opacity: logo, transform: `scale(${lerp(logo, 0.7, 1)})`, filter: logo < 1 ? `blur(${(1 - logo) * 12}px)` : undefined }} />
        <Words t={t} at={2.05} text="تخفيضات نهاية السنة" style={{ position: "absolute", top: 1040, width: "100%", fontSize: 84, color: BLUE }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3.5 – 4.0  the dot that becomes the first card ----------
const Dot: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.45 || t > 4.12) return null;
  const at = (q: number): [number, number] => [lerp(q, 1000, 540) - Math.sin(q * Math.PI) * 330, lerp(q, 330, 960) + Math.sin(q * Math.PI) * 60];
  const e = (s: number) => go(s, 3.5, 0.5, Easing.bezier(0.5, 0, 0.3, 1));
  const [x, y] = at(e(t));
  return (
    <AbsoluteFill>
      {Array.from({ length: 34 }).map((_, i) => {
        const [px, py] = at(e(t - 0.02 - (i % 17) * 0.012)), a = i * 2.4, r = 8 + (i % 7) * 9 * (1 + (i % 17) * 0.05);
        return <div key={i} style={{ position: "absolute", left: px + Math.cos(a) * r - 5, top: py + Math.sin(a) * r - 5, width: 4 + (i % 4) * 3, height: 4 + (i % 4) * 3, borderRadius: 9, background: i % 3 ? BLUE : GREEN, opacity: (1 - (i % 17) / 19) * go(t, 3.5, 0.1) }} />;
      })}
      <div style={{ position: "absolute", left: x - 27, top: y - 27, width: 54, height: 54, borderRadius: 27, background: BLUE, boxShadow: `0 0 60px ${BLUE}`, transform: `scale(${go(t, 3.45, 0.2, BACK)})` }} />
    </AbsoluteFill>
  );
};

// ---------- 4 – 12  one card, four packs ----------
const Blobs: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const k = PACKS[i], l = t - START[i], v = go(t, START[i], 0.5) * (1 - go(t, (START[i + 1] ?? END) - 0.15, 0.4));
  if (v <= 0) return null;
  return (
    <AbsoluteFill style={{ opacity: v }}>
      {[[-160, 180, 760, k.c1], [560, 60, 700, k.c2], [520, 1250, 780, k.c1], [-200, 1330, 720, k.c2]].map(([x, y, s, c], j) => (
        <div key={j} style={{ position: "absolute", left: (x as number) + Math.sin(l * 1.8 + j * 1.6) * 110, top: (y as number) + Math.cos(l * 1.5 + j) * 90, width: s as number, height: s as number, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, ${c}00 68%)`, opacity: 0.85 }} />
      ))}
    </AbsoluteFill>
  );
};

const CardFace: React.FC<{ k: Pack; l: number }> = ({ k, l }) => {
  const img = go(l, 0.02, 0.6), roll = go(l, 0.5, 0.5, IO), strike = go(l, 0.38, 0.22, IO), save = go(l, 0.92, 0.35, BACK), pr = go(l, 0.3, 0.4);
  const w = Math.min(810, 575 * k.ar);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 920, height: 1130, direction: "rtl", fontFamily: arabic, color: NAVY }}>
      <Words t={l} at={0.12} step={0.05} text={k.name} style={{ position: "absolute", top: 52, width: "100%", fontSize: 66, lineHeight: 1.3 }} />
      <div style={{ position: "absolute", top: 146, width: "100%", textAlign: "center", fontSize: 39, fontWeight: 700, color: "#50687A", opacity: go(l, 0.3, 0.35) }}>{k.parts}</div>
      <Img src={staticFile(`assets/promo/${k.img}.png`)} style={{ position: "absolute", left: (920 - w) / 2, top: 232 + (575 - w / k.ar) / 2, width: w, height: w / k.ar,
        transform: `scale(${lerp(img, 1.35, 1) + l * 0.012}) rotate(${(1 - img) * 5}deg)`, filter: `${img < 1 ? `blur(${(1 - img) * 12}px) ` : ""}drop-shadow(0 26px 26px rgba(20,50,71,0.22))` }} />
      <div style={{ position: "absolute", top: 838, right: 64, left: 64, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: pr, transform: `translateY(${(1 - pr) * 50}px)` }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, color: RED }}>
          <Num style={{ fontSize: 160, lineHeight: 1, letterSpacing: -7 }}>{Math.round(lerp(roll, k.old, k.now))}</Num>
          <span style={{ fontSize: 50, fontWeight: 800 }}>درهم</span>
        </div>
        <div style={{ position: "relative" }}>
          <Num style={{ fontSize: 66, lineHeight: 1, color: "#5E7485" }}>{k.old}</Num>
          <div style={{ position: "absolute", left: -8, right: -8, top: "46%", height: 9, borderRadius: 5, background: RED, transform: `rotate(-9deg) scaleX(${strike})`, transformOrigin: "left" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, save * 2), transform: `scale(${lerp(save, 0.4, 1)})` }}>
        <div style={{ background: YELLOW, borderRadius: 60, padding: "6px 50px", fontSize: 52, fontWeight: 800, lineHeight: 1.5 }}>وفر <Num style={{ color: RED }}>{k.old - k.now}</Num> درهم</div>
      </div>
    </div>
  );
};

const Cards: React.FC<{ t: number }> = ({ t }) => {
  if (t < 3.95 || t > 12.35) return null;
  const i = t < 6 ? 0 : t < 8 ? 1 : t < 10 ? 2 : 3;
  const l = t - START[i], outAt = (START[i + 1] ?? END) - START[i];
  const inn = go(l, 0, 0.5), o = i === 3 ? go(l, outAt - 0.1, 0.4, IN) : go(l, outAt - 0.2, 0.2, IN);
  let W = 920, H = 1130, r = 90, rot = 0, ry = 0, x = 0, y = 0, s = 1, content = 1;
  if (i === 0) { const b = go(l, -0.05, 0.6); W = lerp(b, 54, 920); H = lerp(go(l, 0.08, 0.62), 54, 1130); r = lerp(b, 27, 90); content = go(l, 0.12, 0.3); }
  if (i === 1) { rot = (1 - inn) * -100; s = lerp(inn, 0.55, 1); content = go(l, 0.05, 0.25); }   // spin
  if (i === 2) { ry = (1 - inn) * -90; s = lerp(inn, 0.85, 1); }                                     // flip
  if (i === 3) { y = (1 - inn) * 1500; rot = (1 - inn) * 10; }                                       // slide up
  if (i === 0) { rot = o * 100; s *= 1 - o * 0.45; content *= 1 - o; }
  if (i === 1) { ry = o * 90; s *= 1 - o * 0.15; }
  if (i === 2) { y = -o * 1500; rot = -o * 10; }
  if (i === 3) { s *= 1 - o * 0.96; content *= 1 - o; r = lerp(o, 90, 460); H = lerp(o, 1130, 920); }
  y += Math.sin(l * 2) * 8;
  const who = go(l, 0.2, 0.4) * (1 - go(l, outAt - 0.25, 0.2));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 232, width: "100%", textAlign: "center", direction: "rtl", fontFamily: arabic, fontWeight: 800, fontSize: 56, color: NAVY, opacity: who, transform: `translateY(${(1 - who) * 30}px)` }}>{PACKS[i].who}</div>
      <AbsoluteFill style={{ perspective: 2200 }}>
        <div style={{ position: "absolute", left: 540 - W / 2 + x, top: 935 - H / 2 + y, width: W, height: H, borderRadius: r, overflow: "hidden",
          background: i === 0 && content < 1 && l < 1 ? `color-mix(in srgb, #fff ${content * 100}%, ${BLUE})` : i === 3 && o > 0 ? `color-mix(in srgb, #3AA9FF ${o * 100}%, #fff)` : "#fff",
          boxShadow: "0 50px 120px rgba(20,50,71,0.28), 0 6px 20px rgba(20,50,71,0.10)", transform: `scale(${s}) rotate(${rot}deg) rotateY(${ry}deg)` }}>
          <div style={{ position: "absolute", left: (W - 920) / 2, top: (H - 1130) / 2, width: 920, height: 1130, opacity: content }}><CardFace k={PACKS[i]} l={l} /></div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 12 – 15  dark beat, then the logo ----------
const Ending: React.FC<{ t: number }> = ({ t }) => {
  if (t < 11.9) return null;
  const wipe = go(t, 12.95, 0.5, IO), logo = go(t, 13.1, 0.55), b = go(t, 13.4, 0.45, BACK), c = go(t, 13.55, 0.45), d = go(t, 13.68, 0.45);
  const glow = go(t, 12.15, 0.4) * (1 - go(t, 12.85, 0.15));
  return (
    <AbsoluteFill>
      {t < 13.5 ? (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 90, top: 660, width: 900, height: 560, background: "radial-gradient(ellipse, rgba(20,130,255,0.42), rgba(20,130,255,0) 68%)", opacity: glow }} />
          <Words t={t} at={12.12} step={0.09} text="ما تضيعش الفرصة" style={{ position: "absolute", top: 860, width: "100%", fontSize: 106, color: "#46B4FF", textShadow: "0 0 50px rgba(40,150,255,0.75)" }} />
        </AbsoluteFill>
      ) : null}
      {wipe > 0 ? (
        <AbsoluteFill style={{ background: "#fff", clipPath: `circle(${wipe * 1150}px at 50% 50%)` }}>
          <div style={{ position: "absolute", left: -200, right: -200, bottom: -420, height: 900, background: "radial-gradient(ellipse, rgba(7,143,190,0.32), rgba(123,203,85,0.16) 45%, transparent 70%)" }} />
          <Img src={staticFile("assets/logo/caisse-pro-maroc-logo-transparent.png")} style={{ position: "absolute", left: 90, top: 440, width: 900, opacity: logo, transform: `scale(${lerp(logo, 0.75, 1)})` }} />
          <div style={{ position: "absolute", top: 1010, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, b * 2), transform: `scale(${lerp(b, 0.6, 1) * (1 + Math.max(0, Math.sin((t - 14) * 6)) * 0.02)})` }}>
            <div style={{ background: "#3E9A22", color: "#fff", borderRadius: 60, padding: "26px 80px 32px", textAlign: "center", boxShadow: "0 30px 60px rgba(62,154,34,0.35)" }}>
              <div style={{ fontFamily: arabic, fontWeight: 800, fontSize: 80, lineHeight: 1.35 }}>اطلب الآن</div>
              <Num style={{ fontSize: 50, fontWeight: 700 }}>caissepromaroc.com</Num>
            </div>
          </div>
          <div style={{ position: "absolute", top: 1300, width: "100%", textAlign: "center", opacity: c, transform: `translateY(${(1 - c) * 40}px)` }}><Num style={{ fontSize: 68, color: NAVY }}>+212 660 29 23 16</Num></div>
          <div style={{ position: "absolute", top: 1410, width: "100%", textAlign: "center", direction: "rtl", fontFamily: arabic, fontWeight: 700, fontSize: 48, color: RED, opacity: d, transform: `translateY(${(1 - d) * 40}px)` }}>صالح إلى <Num>31/12/2026</Num></div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export const Promo: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const haze = 1 - go(t, 3.4, 0.6);
  return (
    <AbsoluteFill style={{ background: "#F6F8FA", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -300, right: -300, bottom: -500 + Math.sin(t * 2) * 40, height: 1300, opacity: haze, background: "radial-gradient(ellipse, rgba(45,150,255,0.75), rgba(90,180,255,0.35) 42%, transparent 70%)" }} />
      {PACKS.map((_, i) => <Blobs key={i} t={t} i={i} />)}
      <Hook t={t} />
      <Swarm t={t} />
      <Dot t={t} />
      {/* dark beat sits behind the last card, which shrinks into a glowing dot */}
      <AbsoluteFill style={{ background: "#0B1016", opacity: go(t, 11.85, 0.3, IO) }} />
      <Cards t={t} />
      <Ending t={t} />
      <Audio src={staticFile("assets/audio/promo-music.wav")} volume={0.85} />
    </AbsoluteFill>
  );
};
