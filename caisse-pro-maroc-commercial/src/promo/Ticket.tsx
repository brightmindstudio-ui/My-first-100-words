import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { arabic, marker, montserrat } from "../fonts";

// "Le ticket": the whole offer is printed by the shop's own printer, in one continuous shot.
export const TICKET_FPS = 60, TICKET_SECONDS = 15;
const B = 0.4375; // beat of the music, in seconds
const INK = "#1B1C20", RED = "#D8131F", BLUE = "#078FBE", NAVY = "#143247";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1), IO = Easing.bezier(0.65, 0, 0.3, 1), BACK = Easing.bezier(0.34, 1.4, 0.5, 1), IN = Easing.bezier(0.6, 0, 0.9, 0.3);
const go = (t: number, a: number, d: number, e = OUT) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: e });
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

// Names, contents and prices exactly as on the supplied posters.
const PACKS = [
  { img: "pack1", ar: 1409 / 967, name: "باك كيس تاكتيل", parts: "شاشة + سكانير + طابعة + درج", old: 7200, now: 6490 },
  { img: "pack2", ar: 1394 / 948, name: "باك تاكتيل لاسلكي", parts: "شاشة + طابعة + درج النقود", old: 7000, now: 6400 },
  { img: "pack3", ar: 1185 / 884, name: "باك كيس تاكتيل", parts: "شاشة + طابعة + درج النقود", old: 5400, now: 4990 },
  { img: "pack4", ar: 1433 / 943, name: "باك تابليت تاكتيل", parts: "تابليت + طابعة + درج النقود", old: 3200, now: 2990 },
];
const ITEM_AT = PACKS.map((_, i) => (6 + i * 4) * B);
const FOOT_AT = 22 * B, STAMP = 24 * B, TEAR = 26 * B;

// ---- paper, in its own units (620 wide) ----
const PW = 620, HOOK = 505, HEAD = 270, ITEM = 410, FOOT = 470, TOTAL = HOOK + HEAD + ITEM * 4 + FOOT;
// how much paper is out at time t; every feed runs in small motor steps
const FEEDS: [number, number, number][] = [[0.35, 0.5, HOOK - 336], [4 * B, 0.35, HEAD], ...ITEM_AT.map((a) => [a, 0.42, ITEM] as [number, number, number]), [FOOT_AT, 0.45, FOOT]];
const printed = (t: number) => FEEDS.reduce((s, [a, d, h]) => {
  const p = interpolate(t, [a, a + d], [0, 1], cl), n = Math.max(3, Math.round(h / 62)), k = p * n;
  return s + ((Math.floor(k) + go(k % 1, 0, 0.75, IO)) / n) * h * (p < 1 ? 1 : 0) + (p >= 1 ? h : 0);
}, 336);

const Num: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ fontFamily: montserrat, fontWeight: 800, direction: "ltr", display: "inline-block", ...style }}>{children}</span>
);
const Dash: React.FC<{ y: number }> = ({ y }) => <div style={{ position: "absolute", left: 30, right: 30, top: y, borderTop: `5px dashed ${INK}`, opacity: 0.5 }} />;
// red pen line, drawn left to right
const Pen: React.FC<{ d: string; p: number; w: number; h: number; sw?: number; style?: React.CSSProperties }> = ({ d, p, w, h, sw = 11, style }) =>
  p <= 0 ? null : (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", overflow: "visible", ...style }}>
      <path d={d} fill="none" stroke={RED} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );

const Paper: React.FC<{ t: number }> = ({ t }) => {
  const st = go(t, STAMP, 0.16, IN);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: TOTAL, direction: "rtl", fontFamily: arabic, fontWeight: 800, color: INK, textAlign: "center" }}>
      {/* hook */}
      <div style={{ position: "absolute", top: 34, width: "100%", fontSize: 92, lineHeight: 1.35 }}>هاد التيكي</div>
      <div style={{ position: "absolute", top: 160, width: "100%", fontSize: 92, lineHeight: 1.35 }}>صالح غير</div>
      <div style={{ position: "absolute", top: 302, width: "100%", fontSize: 122, lineHeight: 1.3 }}><Num style={{ fontSize: 150, lineHeight: 1 }}>3</Num> أيام</div>
      <Pen d="M 8 20 C 120 4, 260 30, 392 10" p={go(t, 1.0, 0.3, IO)} w={400} h={40} sw={13} style={{ left: 110, top: 460 }} />
      <Dash y={HOOK - 2} />
      {/* shop header */}
      <Img src={staticFile("assets/logo/caisse-pro-maroc-logo-transparent.png")} style={{ position: "absolute", left: 120, top: HOOK - 28, width: 380 }} />
      <div style={{ position: "absolute", top: HOOK + 172, width: "100%", fontSize: 48, lineHeight: 1.4 }}>تخفيضات نهاية السنة</div>
      {/* the four packs, as ticket lines */}
      {PACKS.map((k, i) => {
        const y = HOOK + HEAD + i * ITEM, l = t - ITEM_AT[i], w = 256, nw = go(l, 0.82, 0.34, IO);
        return (
          <div key={i} style={{ position: "absolute", top: y, left: 0, width: PW, height: ITEM }}>
            <Dash y={0} />
            <div style={{ position: "absolute", top: 18, right: 34, fontSize: 56, lineHeight: 1.35 }}>{k.name}</div>
            <div style={{ position: "absolute", top: 94, right: 34, fontSize: 32, lineHeight: 1.4, fontWeight: 700, color: "#4A4C52" }}>{k.parts}</div>
            <Img src={staticFile(`assets/promo/${k.img}.png`)} style={{ position: "absolute", left: 22, top: 168 + (210 - w / k.ar) / 2, width: w, height: w / k.ar }} />
            <div style={{ position: "absolute", top: 152, right: 34, width: 250 }}>
              <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 10, fontSize: 30 }}><Num style={{ fontSize: 66, lineHeight: 1.2 }}>{k.old}</Num>درهم</div>
              <Pen d="M 2 56 C 60 46, 120 24, 186 12" p={go(l, 0.55, 0.24, IO)} w={190} h={64} sw={9} style={{ right: -4, top: 8 }} />
            </div>
            <div style={{ position: "absolute", top: 232, right: 22, direction: "ltr", fontFamily: marker, fontWeight: 400, fontSize: 114, lineHeight: 1.2, color: RED, letterSpacing: -3, transform: "rotate(-4deg)", clipPath: `inset(-20% ${(1 - nw) * 104 - 4}% -20% -4%)` }}>{k.now}</div>
          </div>
        );
      })}
      {/* footer + stamp */}
      <Dash y={TOTAL - FOOT} />
      <div style={{ position: "absolute", top: TOTAL - FOOT + 26, width: "100%", fontSize: 58, lineHeight: 1.4 }}>وفر حتى لـ <Num style={{ fontSize: 78, lineHeight: 1 }}>710</Num> درهم</div>
      {st > 0 ? (
        <div style={{ position: "absolute", top: TOTAL - FOOT + 168, left: 60, width: 500, height: 200, transform: `rotate(-8deg) scale(${lerp(st, 2.6, 1)})`, opacity: st * 0.93, border: `12px solid ${RED}`, borderRadius: 26, color: RED, display: "flex", alignItems: "center", justifyContent: "center", mixBlendMode: "multiply" }}>
          <div style={{ position: "absolute", inset: 8, border: `4px solid ${RED}`, borderRadius: 14 }} />
          <div style={{ fontSize: 62, lineHeight: 1.2, whiteSpace: "nowrap" }}>باقي غير <Num>3</Num> أيام</div>
        </div>
      ) : null}
    </div>
  );
};

const zigzag = ((torn: boolean) => { // torn edge on both ends of the paper
  const n = 31, a = Array.from({ length: n + 1 }, (_, i) => `${(i / n) * 100}% ${i % 2 ? 12 : 0}px`), b = Array.from({ length: n + 1 }, (_, i) => `${100 - (i / n) * 100}% calc(100% - ${torn && i % 2 ? 12 : 0}px)`);
  return `polygon(${[...a, ...b].join(",")})`;
});
const ATTACHED = zigzag(false), TORN = zigzag(true);

// ---- photo of the pack: 2868 px wide; the paper slot sits at SX,SY and is SW wide ----
const IW = 2868, IH = 1888, SX = 603, SY = 292, SW = 508;

export const Ticket: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const L = printed(t);
  const push = go(t, 1.5, 1.4, IO), back = go(t, TEAR + 0.12, 1.05, IO), lit = go(t, TEAR + 0.2, 0.7, IO);
  // camera: z = zoom, (cx, cy) = where the slot is on screen
  const Z1 = 0.318;
  const z = lerp(back, lerp(push, 1.34 + t * 0.02, 1.46 + t * 0.005), Z1);
  const cx = lerp(back, 540, 540 + (SX - IW / 2) * Z1), cy = lerp(back, lerp(push, 1130, 1470), 880 + (SY - IH / 2) * Z1);
  const feeding = FEEDS.some(([a, d]) => t > a && t < a + d);
  const hit = t >= STAMP + 0.14 ? Math.exp(-(t - STAMP - 0.14) * 9) * Math.sin((t - STAMP) * 70) * 9 : 0;
  const jx = feeding ? (random(`j${Math.floor(t * 30)}`) - 0.5) * 2.4 : 0;
  const u = SW / PW, tear = go(t, TEAR, 0.6, IN), tug = go(t, TEAR - 0.14, 0.14, IO);
  const logo = go(t, 12.0, 0.6), sub = go(t, 12.2, 0.5), btn = go(t, 12.4, 0.45, BACK), tel = go(t, 12.6, 0.5), date = go(t, 12.75, 0.5);
  return (
    <AbsoluteFill style={{ background: "#0A1322", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -260, top: cy - 900, width: 1600, height: 1700, background: "radial-gradient(ellipse at 50% 50%, rgba(24,132,196,0.75), rgba(16,74,120,0.4) 38%, transparent 68%)", transform: `scale(${1 + Math.sin(t * 1.3) * 0.03})` }} />
      {/* the lights come on */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, #FFFFFF 0%, #F4F8FB 55%, #DCEAF3 100%)", opacity: lit }} />
      <div style={{ position: "absolute", left: 90, top: 880 + (IH / 2) * Z1 - 60, width: 900, height: 100, background: "radial-gradient(ellipse, rgba(20,50,71,0.38), transparent 68%)", opacity: lit * back }} />

      <AbsoluteFill style={{ transform: `translate(${jx}px, ${hit}px)` }}>
        <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0, transform: `scale(${z})`, transformOrigin: "0 0" }}>
          <Img src={staticFile("assets/promo/pack4-hd.png")} style={{ position: "absolute", left: -SX, top: -SY, width: IW, height: IH, maxWidth: "none", filter: push > 0 && back < 1 ? `blur(${push * (1 - back) * 1.8}px)` : undefined }} />
          <Img src={staticFile("assets/promo/pack4.png")} style={{ position: "absolute", left: -SX, top: -SY, width: IW, height: IH, maxWidth: "none", opacity: go(t, TEAR + 0.5, 0.5, IO) }} />
          {tear < 1 ? (
            <div style={{ position: "absolute", left: -SW / 2, top: -2600, width: SW, height: 2600, perspective: 2600, perspectiveOrigin: "50% 100%",
              transform: `translateY(${-tug * 14 - tear * 2600}px) rotate(${tear * 9}deg)`, transformOrigin: "50% 100%" }}>
              <div style={{ position: "absolute", inset: 0, transform: `rotateX(${-7 + Math.sin(t * 1.7) * 0.8}deg) rotateZ(${Math.sin(t * 1.1) * 0.35}deg)`, transformOrigin: "50% 100%" }}>
                <div style={{ position: "absolute", left: 0, bottom: 0, width: SW, height: L * u, filter: "drop-shadow(0 14px 26px rgba(0,0,0,0.45))" }}>
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #E9EAEC, #FFFFFF 9%, #FFFFFF 90%, #E4E6E9)", clipPath: t < TEAR - 0.14 ? ATTACHED : TORN, overflow: "hidden" }}>
                    <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${u})`, transformOrigin: "0 0" }}><Paper t={t} /></div>
                    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 62, background: "linear-gradient(0deg, rgba(10,19,34,0.5), transparent)", opacity: 1 - tug }} />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </AbsoluteFill>

      {/* end card: the pack, the logo, the order button */}
      <Img src={staticFile("assets/logo/caisse-pro-maroc-logo-transparent.png")} style={{ position: "absolute", left: 140, top: 60, width: 800, opacity: logo, transform: `translateY(${(1 - logo) * -40}px)` }} />
      <div style={{ position: "absolute", top: 440, width: "100%", textAlign: "center", direction: "rtl", fontFamily: arabic, fontWeight: 800, fontSize: 68, color: RED, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>باقي غير <Num>3</Num> أيام</div>
      <div style={{ position: "absolute", top: 1225, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, btn * 2), transform: `scale(${lerp(btn, 0.6, 1) * (1 + Math.max(0, Math.sin((t - 13.2) * 6)) * (t > 13.2 ? 0.02 : 0))})` }}>
        <div style={{ background: "#3A921F", color: "#fff", borderRadius: 60, padding: "20px 76px 28px", textAlign: "center", boxShadow: "0 24px 50px rgba(58,146,31,0.35)" }}>
          <div style={{ fontFamily: arabic, fontWeight: 800, fontSize: 74, lineHeight: 1.35 }}>اطلب الآن</div>
          <Num style={{ fontSize: 48, fontWeight: 700 }}>caissepromaroc.com</Num>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1470, width: "100%", textAlign: "center", opacity: tel }}><Num style={{ fontSize: 64, color: NAVY }}>+212 660 29 23 16</Num></div>
      <div style={{ position: "absolute", top: 1556, width: "100%", textAlign: "center", direction: "rtl", fontFamily: arabic, fontWeight: 700, fontSize: 42, color: BLUE, opacity: date }}>صالح إلى <Num>31/12/2026</Num></div>
      <Audio src={staticFile("assets/audio/ticket-music.wav")} volume={0.85} />
    </AbsoluteFill>
  );
};
