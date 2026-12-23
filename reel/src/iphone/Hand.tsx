import React from "react";
import { Img, staticFile } from "remotion";
import hand from "./hand.json";
import { INOUT, OUT, mix, toCanvas, tw, uiToPhoto, Cam } from "./stage";

/** One contact with the glass. A swipe has a second point; `off` = the hand leaves the frame afterwards. */
export type Touch = { at: number; p: number[]; to?: number[]; dur?: number; off?: boolean };
const REST = [470, 1080]; // out of frame, bottom right
const TRAVEL = 0.62;

/** Finger state at time t: point on the screen, height above the glass (0 touching .. 1), press (0..1). */
export const finger = (t: number, list: Touch[]) => {
  let i = -1; while (i + 1 < list.length && t >= list[i + 1].at - 0.08) i++;
  const cur = list[i], next = list[i + 1];
  if (cur) {
    const d = cur.dur ?? 0.13, end = cur.at + d;
    if (t <= end) {
      const k = cur.to ? tw(t, cur.at, end, 0, 1, (n) => 1 - Math.pow(1 - n, 1.7)) : 0, q = cur.to ?? cur.p;
      return { p: [mix(cur.p[0], q[0], k), mix(cur.p[1], q[1], k)], h: 0.12 * (1 - tw(t, cur.at - 0.08, cur.at)), press: tw(t, cur.at - 0.08, cur.at + 0.03) };
    }
    const from = cur.to ?? cur.p;
    // between two touches: lift, drift, come down on the next one
    const nextStart = next ? next.at - 0.08 - Math.min(TRAVEL, (next.at - end) * 0.72) : Infinity;
    const stay = next && next.at - end < 2.1 && !cur.off;
    const hover = [from[0] + 34, from[1] + 52], lift = tw(t, end, end + 0.3, 0, 1, OUT);
    if (!stay && t > end + 0.95 && t < nextStart) return null;
    if (t < nextStart) {
      const a = stay ? hover : REST, k = stay ? tw(t, end, end + 0.5, 0, 1, OUT) : tw(t, end + 0.05, end + 0.8);
      return { p: [mix(from[0], a[0], k), mix(from[1], a[1], k)], h: lift * (stay ? 0.55 : 1), press: 1 - tw(t, end, end + 0.12) };
    }
    const k = tw(t, nextStart, next.at - 0.08), k0 = stay ? tw(nextStart, end, end + 0.5, 0, 1, OUT) : tw(nextStart, end + 0.05, end + 0.8), a = stay ? hover : REST;
    const s = [mix(from[0], a[0], k0), mix(from[1], a[1], k0)], arc = Math.sin(Math.PI * k) * 14;
    return { p: [mix(s[0], next.p[0], k), mix(s[1], next.p[1], k) - arc], h: mix(stay ? 0.55 : 1, 0.12, tw(t, nextStart, next.at - 0.08, 0, 1, INOUT)), press: 0 };
  }
  if (!next) return null;
  const k = tw(t, next.at - 0.08 - 0.85, next.at - 0.08);
  return k <= 0 ? null : { p: [mix(REST[0], next.p[0], k), mix(REST[1], next.p[1], k)], h: mix(1, 0.12, k), press: 0 };
};

const W = 1176, H = 2100, S0 = 0.94; // render size, size on canvas at camera scale 1.24
export const Hand: React.FC<{ t: number; cam: Cam; touches: Touch[] }> = ({ t, cam, touches }) => {
  const f = finger(t, touches); if (!f) return null;
  const [x, y] = toCanvas(cam, uiToPhoto(f.p[0], f.p[1])); if (y > 2050) return null;
  const s = S0 * (cam.s / 1.24) * (1 + f.h * 0.055), rot = -17 + (f.p[0] - 200) * 0.022 + f.h * 2;
  const pose = Math.round(f.press * 3), [tx, ty] = hand.tip;
  const place = (dx: number, dy: number, k = 1): React.CSSProperties => ({ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${x + dx}px,${y + dy}px) rotate(${rot}deg) scale(${s * k}) translate(${-tx}px,${-ty - 26}px)` });
  const o = 8 + f.h * 74;
  return (
    <>
      <Img src={staticFile("iphone/hand_shadow.webp")} style={{ ...place(o * 0.75, o), opacity: 0.5 - f.h * 0.22 }} />
      {[0, 1, 2, 3].map((k) => <Img key={k} src={staticFile(`iphone/hand_${k}.webp`)} style={{ ...place(0, -f.h * 16), opacity: k === pose ? 1 : 0 }} />)}
    </>
  );
};

/** Clean tap feedback inside the interface: a small ring that opens and fades. */
export const Ripple: React.FC<{ t: number; at: number; p: number[]; color?: string }> = ({ t, at, p, color = "42,143,214" }) => {
  if (t < at || t > at + 0.6) return null;
  const k = tw(t, at, at + 0.55, 0, 1, OUT), r = 10 + k * 34;
  return <div style={{ position: "absolute", zIndex: 35, left: p[0] - r, top: p[1] - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `rgba(${color},${0.24 * (1 - k)})`, border: `2.5px solid rgba(${color},${0.75 * (1 - k)})` }} />;
};
