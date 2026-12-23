import { COLORS, COPY } from "../config";
import { AR } from "../fonts";
import { Abs, INOUT, Kinetic, Studio, pop, tw } from "../lib";

// lucide icons (ISC licence)
const ICONS = [
  ["M10 2v2", "M14 2v2", "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1", "M6 2v2"],
  ["M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2", "M7 2v20", "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7"],
  ["M16 10a4 4 0 0 1-8 0", "M3.103 6.034h17.794", "M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"],
  ["M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5", "M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244", "M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"],
];
export const TILE = { cx: 540, cy: 1010, w: 760, h: 520 };
const H = 184, GAP = 24, TOP = 672, W = 860;

/** 444-549 (l = -6..99): cards lock into a stack, a selector walks down it, then the stack folds into one tile. */
export const UseCases: React.FC<{ l: number }> = ({ l }) => {
  const sel = tw(l, 44, 50, 0, 1, INOUT) + tw(l, 52, 58, 0, 1, INOUT) + tw(l, 60, 66, 0, 1, INOUT) + tw(l, 68, 74, 0, 1, INOUT); // 1..4
  const fold = tw(l, 83, 98, 0, 1, INOUT);
  return (
    <Abs style={{ overflow: "hidden" }}>
      <Studio floor={1500} />
      <Kinetic text={COPY.useTitle1} f={l} at={-3} out={86} y={326} size={92} />
      <Kinetic text={COPY.useTitle2} f={l} at={13} out={88} y={452} size={96} color={COLORS.blue} />
      {COPY.useCases.map((t, i) => {
        const p = pop(l, -3 + i * 7, 170, 19), dir = i % 2 ? -1 : 1;
        const y0 = TOP + i * (H + GAP);
        const on = Math.max(0, 1 - Math.abs(sel - (i + 1))) * (i === 3 ? 1 : 1 - fold); // the last, blue card becomes the calendar header
        const press = l >= 3 + i * 7 ? Math.exp(-(l - 3 - i * 7) / 4) : 0;
        const w = W + (TILE.w - W) * fold, h = H + (TILE.h - H) * fold;
        const y = y0 + (TILE.cy - TILE.h / 2 - y0) * fold;
        return (
          <div key={t} dir="rtl" style={{
            position: "absolute", left: 540 - w / 2, top: y, width: w, height: h, borderRadius: 48, zIndex: i,
            transform: `translateX(${dir * (1 - p) * 1150}px) rotate(${dir * (1 - p) * 7}deg) scale(${1 + on * 0.025 * (1 - fold) - press * 0.012 * Math.min(1, p)})`,
            background: "linear-gradient(170deg,#fff,#f8fafc)", boxShadow: `0 ${18 + on * 16}px ${44 + on * 36}px rgba(24,36,62,${0.1 + on * 0.06})`, overflow: "hidden",
          }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h + (132 - h) * fold, background: `linear-gradient(100deg, ${COLORS.blue}, #0a7fce)`, opacity: on }} />
            <div style={{ position: "absolute", inset: 0, height: H, display: "flex", alignItems: "center", padding: "0 52px", gap: 40, opacity: 1 - tw(l, 81, 88) }}>
              <svg width={92} height={92} viewBox="0 0 24 24" fill="none" stroke={on > 0.5 ? "#fff" : COLORS.green} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">{ICONS[i].map((d) => <path key={d} d={d} />)}</svg>
              <span style={{ fontFamily: AR, fontWeight: 700, fontSize: 84, lineHeight: "150px", color: on > 0.5 ? "#fff" : COLORS.ink }}>{t}</span>
            </div>
          </div>
        );
      })}
    </Abs>
  );
};
