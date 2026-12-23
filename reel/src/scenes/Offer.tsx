import { interpolateColors } from "remotion";
import { COLORS, COPY, LINEUP, PACK_01_IMAGE, daysLeft, pack } from "../config";
import { AR, LAT } from "../fonts";
import { Abs, INOUT, Kinetic, Product, Studio, glide, pop, tw } from "../lib";
import { TILE } from "./UseCases";

const PILL = { cx: 540, cy: 1262, w: 640, h: 136 };
const TAG = { cx: 500, cy: 846, w: 640, h: 172, rot: -5 };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 549-750 (l = 0-201): calendar tile -> tag on the product card -> CTA button -> end card. */
export const Offer: React.FC<{ l: number; publishDate: string }> = ({ l, publishDate }) => {
  const left = daysLeft(publishDate);
  const band = pop(l, -2, 200, 16);
  const m1 = tw(l, 46, 62, 0, 1, INOUT); // tile -> tag
  const m2 = tw(l, 82, 97, 0, 1, INOUT); // tag -> button
  const sway = l > 60 ? Math.exp(-(l - 60) / 9) * Math.sin((l - 60) / 2.6) * 4 * (1 - m2) : 0;
  const cx = mix(mix(TILE.cx, TAG.cx, m1), PILL.cx, m2), cy = mix(mix(TILE.cy, TAG.cy, m1), PILL.cy, m2) - 46 * Math.sin(Math.PI * m1);
  const w = mix(mix(TILE.w, TAG.w, m1), PILL.w, m2), h = mix(mix(TILE.h, TAG.h, m1), PILL.h, m2);
  const rot = TAG.rot * m1 * (1 - m2) + sway;
  const pulse = 1 - 0.05 * Math.sin(Math.PI * tw(l, 153, 161, 0, 1, (n) => n));
  const call = 1 + 0.08 * Math.sin(Math.PI * tw(l, 167, 175, 0, 1, (n) => n)); // the voice reads the number here
  const card = glide(l, 47, 120), gone = tw(l, 80, 96, 0, 1, INOUT);

  const slots = [{ x: 306, y: 582, w: 360, z: 1 }, { x: 774, y: 582, w: 360, z: 1 }, { x: 306, y: 866, w: 360, z: 2 }, { x: 774, y: 866, w: 360, z: 2 }];
  // 2 x 2 grid so every pack stays readable; each row shares one floor line
  const slotCy = (i: number) => slots[i].y + 150 - (slots[i].w * pack(LINEUP[i]).full.h) / pack(LINEUP[i]).full.w / 2;
  const heroSlot = LINEUP.indexOf(PACK_01_IMAGE);
  const hero = { cx: mix(560, slots[heroSlot].x, gone), cy: mix(1180, slotCy(heroSlot), gone) + (1 - card) * 1250, w: mix(760, slots[heroSlot].w, gone) };

  return (
    <Abs style={{ overflow: "hidden" }}>
      <Studio floor={mix(1450, 1000, gone)} />
      <Kinetic text={COPY.offer1} f={l} at={-2} out={41} y={318} size={120} />
      <Kinetic text={COPY.offer2} f={l} at={7} out={42} y={486} size={104} color={COLORS.blue} />
      {/* time left until the end of the year, computed from the publish date */}
      <Kinetic text={left.lead} f={l} at={49} out={81} y={308} size={108} />
      <Kinetic text={left.value} f={l} at={53} out={82} y={440} size={172} color={COLORS.red} />

      {/* product card that receives the tag */}
      <div style={{ position: "absolute", left: 110, top: 790 + (1 - card) * 1250, width: 860, height: 700, borderRadius: 60, background: "linear-gradient(170deg,#fff,#f7f9fb)", boxShadow: "0 40px 90px rgba(24,36,62,.13)", opacity: 1 - gone, transform: `scale(${1 - 0.3 * gone})` }} />

      {/* line-up */}
      {LINEUP.map((id, i) => {
        if (i === heroSlot) return null;
        const p = pop(l, 81 + i * 3, 170, 18), from = slots[i].x < 540 ? -700 : slots[i].x > 540 ? 700 : 0;
        return (
          <div key={id} style={{ position: "absolute", inset: 0, zIndex: slots[i].z, opacity: tw(l, 81 + i * 3, 86 + i * 3) }}>
            <Product id={id} cx={slots[i].x + (1 - p) * from} cy={slotCy(i) + (from ? 0 : (1 - p) * 260)} width={slots[i].w} sweep={(l - 122 - i * 3) / 24} />
          </div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, zIndex: 1 }}>
        <Product id={PACK_01_IMAGE} cx={hero.cx} cy={hero.cy} width={hero.w} lift={18 * card * (1 - gone)} sweep={l < 90 ? (l - 56) / 24 : (l - 125) / 24} />
      </div>

      {/* string of the tag */}
      <svg width={1080} height={1920} style={{ position: "absolute", zIndex: 3, opacity: tw(l, 58, 64) * (1 - tw(l, 80, 84)) }}>
        <path d={`M ${cx + w / 2 - 44} ${cy - 26} C ${cx + w / 2 + 40} ${cy - 90}, 900 ${cy - 80}, 912 ${cy + 30}`} fill="none" stroke={COLORS.ink} strokeWidth={5} strokeLinecap="round" />
        <circle cx={912} cy={cy + 32} r={10} fill={COLORS.ink} />
      </svg>

      {/* calendar tile = tag = button: one element all the way */}
      <div style={{
        position: "absolute", zIndex: 4, left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: mix(mix(48, 40, m1), 68, m2),
        background: interpolateColors(m1, [0, 1], ["#ffffff", COLORS.green]), transform: `rotate(${rot}deg) scale(${pulse})`, transformOrigin: m1 > 0.5 && m2 < 0.5 ? "92% 40%" : "50% 50%",
        boxShadow: `0 ${mix(34, 22, m2)}px ${mix(80, 46, m1)}px rgba(24,36,62,${mix(0.16, 0.26, m1)})`,
      }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", overflow: "hidden", opacity: 1 - m1 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 132 * (1 - m1), background: `linear-gradient(100deg, ${COLORS.blue}, #0a7fce)`, }} />
          {[0.27, 0.73].map((x) => <div key={x} style={{ position: "absolute", left: `${x * 100}%`, marginLeft: -19, top: 47, width: 38, height: 38, borderRadius: "50%", background: "#fff", transform: `scale(${band})` }} />)}
          <div style={{ position: "absolute", left: 60, right: 60, bottom: 62, height: 10, borderRadius: 5, background: "#e4e9ef" }} />
          <div style={{ position: "absolute", right: 60, width: (TILE.w - 120) * tw(l, 12, 42), bottom: 62, height: 10, borderRadius: 5, background: COLORS.greenLight }} />
        </div>
        <div style={{ position: "absolute", right: 26, top: "50%", width: 36, height: 36, marginTop: -18, borderRadius: "50%", background: "#fff", boxShadow: "inset 0 3px 6px rgba(0,0,0,.3)", opacity: tw(l, 54, 60) * (1 - tw(l, 80, 86)) }} />
        <div style={{ position: "absolute", left: 0, right: 46 * m1 * (1 - m2), top: mix(196, 0, m1), height: mix(190, h, m1), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LAT, fontWeight: 800, letterSpacing: "-0.02em", fontSize: mix(124, 94, m1), color: interpolateColors(m1, [0, 1], [COLORS.ink, "#ffffff"]), transform: `scale(${0.7 + 0.3 * pop(l, 4, 220, 14)})`, opacity: tw(l, 4, 7) * (1 - tw(l, 84, 90)), fontVariantNumeric: "tabular-nums", direction: "ltr" }}>
          {COPY.offerDate}
        </div>
        <div dir="rtl" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: AR, fontWeight: 700, fontSize: 68, color: "#fff", opacity: tw(l, 87, 93), transform: `scale(${0.85 + 0.15 * pop(l, 87)})`, whiteSpace: "nowrap" }}>{COPY.cta2}</div>
      </div>

      <Kinetic text={COPY.cta1} f={l} at={98} y={1048} size={88} stagger={3} />
      {([[COPY.website, 1350, 50, COLORS.blue, 112], [COPY.phone, 1420, 58, COLORS.ink, 117]] as const).map(([t, y, s, c, at]) => (
        <div key={t} dir="ltr" style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: LAT, fontWeight: 800, fontSize: s, lineHeight: 1.3, color: c, letterSpacing: "-0.01em", opacity: tw(l, at, at + 6), transform: `translateY(${(1 - pop(l, at)) * 34}px) scale(${t === COPY.phone ? call : 1})` }}>{t}</div>
      ))}
    </Abs>
  );
};
