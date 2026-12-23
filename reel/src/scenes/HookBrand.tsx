import { interpolate } from "remotion";
import { COLORS, COPY, assets } from "../config";
import { Abs, INOUT, Kinetic, Logo, OUT, Receipt, Studio, glide, pop, tw } from "../lib";

const SIL_W = 860, SIL_S = SIL_W / 3480, SIL_X = 110, SIL_Y = 1010;
const SLOT_X = SIL_X + 2978 * SIL_S, SLOT_Y = SIL_Y + 1520 * SIL_S;

/** 0-66: headline over an empty, dashed till outline (the thing the viewer has not found yet). */
export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const feed = 70 + 70 * tw(f, 0, 9) + 80 * tw(f, 12, 21) + 80 * tw(f, 24, 33) + 60 * tw(f, 38, 47); // prints in steps
  const g = tw(f, 51, 66, 0, 1, INOUT);
  const w = 118 + (1240 - 118) * g, h = feed + (2160 - feed) * g;
  const x = interpolate(g, [0, 1], [SLOT_X - 59, -80]);
  const bottom = interpolate(g, [0, 1], [SLOT_Y, 2060]);
  const ghost = (d: number) => ({ x: x - d * 0.5, w: w + d, y: bottom - h - d * 1.1, h: h + d * 1.1 });
  const b = ghost(150 * Math.sin(Math.PI * Math.min(1, g * 1.05)));
  return (
    <Abs>
      <Studio floor={1560} />
      <Abs style={{ transform: `scale(${1 + f * 0.0007})`, transformOrigin: "540px 300px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(${SIL_X} ${SIL_Y}) scale(${SIL_S})`} fill="none" strokeLinejoin="round">
            {assets.outline.map((d) => (
              <path key={d.length} d={d} fill="#f1f5fa" stroke={COLORS.blue} strokeWidth={15} strokeLinecap="round" strokeDasharray="46 44" strokeDashoffset={-f * 9} />
            ))}
            <path d={assets.screen_outline} stroke={COLORS.blue} strokeWidth={10} strokeLinecap="round" strokeDasharray="30 36" strokeDashoffset={f * 7} opacity={0.5} />
          </g>
        </svg>
        <Kinetic text={COPY.hook1} f={f} at={-14} y={284} size={118} />
        <Kinetic text={COPY.hook2} f={f} at={2} y={438} size={74} weight={800} latin />
        <Kinetic text={COPY.hook3} f={f} at={11} y={528} size={134} />
        <Kinetic text={COPY.hookAccent} f={f} at={22} y={722} size={104} color={COLORS.blue} stagger={2} />
        <div style={{ position: "absolute", right: 150, top: 870, width: 780 * tw(f, 34, 46), height: 12, borderRadius: 6, background: COLORS.greenLight }} />
      </Abs>
      {g > 0 ? (
        <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, background: `linear-gradient(120deg, ${COLORS.blue}, #0a7fce)`, borderRadius: 60 * (1 - g) + 8 }} />
      ) : null}
      <Receipt x={x} y={bottom - h} w={w} h={h} tooth={interpolate(g, [0, 1], [16, 62])} />
    </Abs>
  );
};

/** 66-126: the paper that just wiped through; the persistent logo (BrandLogo) lands on it. */
export const Brand: React.FC<{ l: number }> = ({ l }) => {
  return (
    <Abs style={{ background: "linear-gradient(90deg,#f1f3f6,#ffffff 14%,#ffffff 86%,#eff1f4)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - tw(l, 4, 13), transform: `translateY(${-tw(l, 0, 13, 0, 1500, OUT)}px)` }}>
        <Receipt x={-80} y={-140} w={1240} h={2200} tooth={62} />
      </div>
      <Kinetic text={COPY.tagline} f={l} at={9} out={46} y={1090} size={90} color={COLORS.ink} stagger={3} />
      <div style={{ position: "absolute", left: 540 - 60 * glide(l, 16), width: 120 * glide(l, 16), top: 1240, height: 10, borderRadius: 5, background: COLORS.greenLight, opacity: 1 - tw(l, 46, 52) }} />
    </Abs>
  );
};
/** Ring centre of the settled logo, used as the match-cut origin into the carousel. */
export const RING = (() => {
  const s = 860 / assets.logo.w;
  return { x: 110 + (assets.logo.symbol.x + assets.logo.symbol.w / 2) * s, y: 860 - (assets.logo.h * s) / 2 + 272 * s, r: 92 * s };
})();

const SMALL = { w: 340, cy: 232 }, BIG = { w: 860, cy: 860 }, END = { w: 720, cy: 400 };
/** The one logo of the film: on screen from first to last frame, transparent, in its own colours. */
export const BrandLogo: React.FC<{ f: number }> = ({ f }) => {
  const up = pop(f, 57, 130, 16) * (1 - tw(f, 118, 131, 0, 1, INOUT));
  const end = tw(f, 631, 648, 0, 1, INOUT);
  const w = SMALL.w + (BIG.w - SMALL.w) * up + (END.w - SMALL.w) * end;
  const cy = SMALL.cy + (BIG.cy - SMALL.cy) * up + (END.cy - SMALL.cy) * end;
  const settle = f < 675 ? 0 : Math.exp(-(f - 675) / 5) * Math.cos((f - 675) / 3.2) * 0.05;
  return (
    <Abs style={{ transform: `scale(${1 + settle})`, transformOrigin: `540px ${cy}px` }}>
      <Logo cx={540} cy={cy} width={w} draw={tw(f, 642, 672, 0, 1, INOUT)} drawOpacity={1 - tw(f, 675, 687)} />
    </Abs>
  );
};
