import { interpolate } from "remotion";
import { COLORS, COPY, assets } from "../config";
import { Abs, INOUT, Kinetic, LayerImg, ScanLine, Studio, glide, pop, tw } from "../lib";
import { REST } from "./Carousel";

const [CWID, CHEI] = assets.packs.IMG_7875.canvas;
const full = assets.packs.IMG_7875.full, L = assets.layers;
const Z0 = REST.width / full.w;

/** Camera keys in pack-canvas units: which point (x,y) sits at which screen y, and at what zoom. */
const CAM = [
  { x: full.x + full.w / 2, y: full.y + full.h / 2, sy: REST.cy, z: Z0 },
  { x: 1890, y: 40, sy: 590, z: 0.8 },
  { x: 2950, y: 1240, sy: 700, z: 0.9 },
  { x: 800, y: 1434, sy: 740, z: 0.8 },
];
const cam = (l: number) => {
  const m = [tw(l, 78, 96, 0, 1, INOUT), tw(l, 111, 122, 0, 1, INOUT), tw(l, 139, 150, 0, 1, INOUT)];
  const mix = (k: "x" | "y" | "sy" | "z") => {
    const g = (v: number) => (k === "z" ? Math.log(v) : v);
    const v = m.reduce((acc, t, i) => acc + (g(CAM[i + 1][k]) - g(CAM[i][k])) * t, g(CAM[0][k]));
    return k === "z" ? Math.exp(v) : v;
  };
  const push = 1 + 0.028 * (tw(l, 94, 114, 0, 1, (n) => n) - m[1] + tw(l, 120, 142, 0, 1, (n) => n) - m[2] + tw(l, 148, 180, 0, 1, (n) => n));
  return { x: mix("x"), y: mix("y"), sy: mix("sy"), z: mix("z") * push };
};
/** Point on the drawer slot, on screen, where the next scene opens. */
export const SLOT = () => {
  const c = cam(176);
  return c.sy + (2056 - c.y) * c.z;
};

/** 270-450 (l = 0-180): magnetic assembly, then one continuous camera move over three real details. */
export const Stage: React.FC<{ l: number }> = ({ l }) => {
  const c = cam(l), p = cam(l - 1);
  const vx = Math.min(26, Math.abs((c.x - p.x) * c.z) * 0.11), vy = Math.min(20, Math.abs((c.y - p.y) * c.z - (c.sy - p.sy)) * 0.08);
  const zb = Math.min(5, Math.abs(c.z / p.z - 1) * 34);

  // --- magnetic assembly: 1 = apart, 0 = home. x and y ease differently so the path is a short curve ---
  const part = (t0: number, home: number) => ({
    x: tw(l, t0, t0 + 17) * (1 - tw(l, home - 9, home, 0, 1, (n) => n * n * n)),
    y: tw(l, t0, t0 + 15) * (1 - tw(l, home - 11, home, 0, 1, (n) => n * n)),
  });
  const D = part(2, 41), S = part(0, 48), P = part(4, 55);
  const bob = (ph: number, a: number) => Math.sin((l + ph) / 7) * a;
  const shake = l >= 61 ? Math.exp(-(l - 61) / 3.2) * Math.sin((l - 61) * 1.6) : 0;
  const apart = Math.max(D.y, S.y, P.y);
  const rig = 1 - 0.13 * tw(l, 0, 16) * (1 - tw(l, 44, 60, 0, 1, INOUT)) + shake * 0.012;

  const liftOff = tw(l, 137, 149, 0, 1, INOUT); // screen lifts out of the way for the drawer shot
  const feed = tw(l, 119, 126) * 0.42 + tw(l, 127, 134) * 0.38;
  const paperH = L.paper.h, base = 0.59; // resting paper = supplied image; feed adds blank paper
  const out = l < 112 ? base : Math.min(1, base - 0.4 * tw(l, 112, 118) + feed * 1.02);
  const tap = l >= 103 && l < 114 ? Math.sin(Math.PI * tw(l, 103, 111, 0, 1, (n) => n)) : 0;

  const at = (o: { x: number; y: number }, dx: number, dy: number, rot: number, b: number) => `translate(${dx * o.x}px, ${dy * o.y + b * apart}px) rotate(${rot * o.y}deg)`;
  const sTr = at(S, 90, -600, -2.2, bob(0, 26)) + ` translateY(${-1500 * liftOff}px)`;
  const dTr = at(D, -60, 520, 1.2, bob(9, 20));
  const pTr = at(P, 200, 40, 3, bob(17, 30));
  const BTN = { x: 1978, y: 884, w: 456, h: 206 };
  const scr = tw(l, 12, 36, 0, 1, INOUT);

  return (
    <Abs style={{ overflow: "hidden" }}>
      <Studio floor={1300} />
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="whip" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${(vx + zb).toFixed(2)} ${(vy + zb).toFixed(2)}`} /></filter></svg>
      <Abs style={{ filter: vx + vy + zb > 0.6 ? "url(#whip)" : undefined }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: CWID, height: CHEI, transformOrigin: "0 0", transform: `translate(${540 - c.x * c.z}px, ${c.sy - c.y * c.z}px) scale(${c.z})` }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${rig})`, transformOrigin: "50% 60%" }}>
            {/* floor shadows follow the parts */}
            <div style={{ position: "absolute", left: 40, top: 2215, width: 2520, height: 210, borderRadius: "50%", background: "#0e1422", opacity: 0.4 - 0.16 * D.y, filter: `blur(${58 + 50 * D.y}px)`, transform: `translate(${-60 * D.x}px, ${470 * D.y}px)` }} />
            <div style={{ position: "absolute", left: 2520, top: 2240, width: 960, height: 190, borderRadius: "50%", background: "#0e1422", opacity: 0.42 - 0.24 * P.y, filter: `blur(${52 + 60 * P.y}px)`, transform: `translate(${230 * P.x}px, ${200 * P.y}px)` }} />
            <div style={{ position: "absolute", inset: 0, transform: pTr, transformOrigin: "2950px 1800px" }}>
              <LayerImg l={L.printer} />
              <div style={{ position: "absolute", left: L.paper.x - 60, top: assets.slot_y - paperH - 200, width: L.paper.w + 120, height: paperH + 200, overflow: "hidden" }}>
                <LayerImg l={{ ...L.paper, x: 60 + 26 * (1 - out) * 0.9, y: 200 + paperH * (1 - out) }} style={{ filter: "drop-shadow(0 0 5px rgba(30,40,60,.28))" }} />
              </div>
            </div>
            <div style={{ position: "absolute", inset: 0, transform: dTr, transformOrigin: "1290px 1900px" }}>
              <LayerImg l={L.drawer} />
              <div style={{ position: "absolute", left: 800, top: 1590, width: 1060, height: 150, borderRadius: "50%", background: "#000", opacity: 0.75 * (1 - S.y) * (1 - liftOff), filter: `blur(${26 + 60 * S.y}px)` }} />
              {/* studio sweep across the drawer front in the third macro */}
              <div style={{ position: "absolute", left: 90, top: 1790, width: 2390, height: 500, overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -80, height: 700, width: 420, left: interpolate(l, [146, 172], [-700, 2300]), transform: "skewX(-18deg)", background: "linear-gradient(90deg,transparent,rgba(127,193,54,.13),rgba(255,255,255,.17),rgba(70,160,230,.14),transparent)" }} />
              </div>
            </div>
            <div style={{ position: "absolute", inset: 0, transform: sTr, transformOrigin: "1420px 700px" }}>
              <LayerImg l={L.screen} />
              {tap > 0 ? (
                <div style={{ position: "absolute", left: BTN.x, top: BTN.y, width: BTN.w, height: BTN.h, overflow: "hidden", borderRadius: 30, background: "#eef2fb" }}>
                  <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 34, transform: `scale(${1 - 0.05 * tap})`, filter: `brightness(${1 - 0.1 * tap})` }}>
                    <LayerImg l={{ ...L.screen, x: L.screen.x - BTN.x, y: L.screen.y - BTN.y }} />
                  </div>
                </div>
              ) : null}
              {/* soft reflection moving over the glass */}
              <div style={{ position: "absolute", left: 214, top: 128, width: 2246, height: 990, overflow: "hidden", clipPath: "polygon(0.2% 0, 96.4% 0.4%, 100% 100%, 7.4% 100%)" }}>
                <div style={{ position: "absolute", top: -100, height: 1300, width: 520, left: interpolate(l, [84, 118], [300, 2500]), transform: "skewX(-20deg)", background: "linear-gradient(90deg,transparent,rgba(255,255,255,.42),rgba(130,200,240,.16),transparent)" }} />
              </div>
            </div>
          </div>
        </div>
      </Abs>
      {/* scanner light 1: over the floating parts */}
      <ScanLine x={40} y={interpolate(scr, [0, 1], [560, 1480])} w={1000} opacity={scr > 0 && scr < 1 ? Math.sin(Math.PI * scr) : 0} />
      {/* touch indicator */}
      {l >= 93 && l < 116 ? (() => {
        const t = tw(l, 93, 103, 0, 1), bx = 540 + (2370 - c.x) * c.z, by = c.sy + (1030 - c.y) * c.z, r = tw(l, 105, 115);
        return (
          <>
            <div style={{ position: "absolute", left: bx - 95 * r - 20, top: by - 95 * r - 20, width: 190 * r + 40, height: 190 * r + 40, borderRadius: "50%", border: `5px solid ${COLORS.blue}`, opacity: l >= 105 ? 0.8 * (1 - r) : 0 }} />
            <div style={{ position: "absolute", left: bx - 34 + (1 - t) * 190, top: by - 34 + (1 - t) * 330, width: 68, height: 68, borderRadius: "50%", background: "rgba(3,102,172,.38)", border: "4px solid #fff", boxShadow: "0 8px 22px rgba(10,30,60,.35)", transform: `scale(${1 - 0.22 * tap})`, opacity: t }} />
          </>
        );
      })() : null}
      <Kinetic text={COPY.assembly1} f={l} at={24} out={52} y={326} size={108} />
      <Kinetic text={COPY.assembly2} f={l} at={60} out={86} y={326} size={112} color={COLORS.blue} />
      {/* سهلة. منظمة. واجدة. build up, one word per detail */}
      {l < 164 ? (
        <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top: 330, display: "flex", justifyContent: "center", gap: 28, opacity: 1 - tw(l, 152, 158) }}>
          {COPY.macro.map((w, i) => {
            const s = [91, 117, 145][i], on = tw(l, s, s + 9), g = pop(l, s);
            return on > 0 ? (
              <div key={w} style={{ position: "relative", width: undefined, overflow: "visible", marginInlineStart: i ? -28 * (1 - on) : 0 }}>
                <span style={{ display: "inline-block", fontFamily: "'Plex Arabic', Jakarta", fontWeight: 700, fontSize: 94 * (0.6 + 0.4 * on), lineHeight: "150px", whiteSpace: "nowrap", color: i === 2 || l < [117, 145, 999][i] ? COLORS.ink : "#9aa3b0", opacity: on, transform: `translateY(${(1 - g) * 50}px)` }}>{w}</span>
              </div>
            ) : null;
          })}
        </div>
      ) : null}
      <Kinetic text={COPY.macroEnd} f={l} at={160} y={318} size={124} color={COLORS.blue} stagger={2} />
      {l > 166 ? <ScanLine x={540 - 600 * glide(l, 167)} y={SLOT()} w={1200 * glide(l, 167)} opacity={1} trail={0} /> : null}
    </Abs>
  );
};
