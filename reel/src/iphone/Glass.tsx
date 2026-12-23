import React from "react";
import { COLORS } from "../config";
import { AR } from "./fonts";
import { Icon } from "./Icon";
import { OUT, pop, tw } from "./stage";

/** The one glass material used by every floating element. */
export const glass = (o = 0.72, blur = 24): React.CSSProperties => ({
  background: `linear-gradient(160deg, rgba(255,255,255,${o + 0.12}), rgba(240,247,253,${o + 0.02}))`,
  backdropFilter: `blur(${blur}px) saturate(1.6) brightness(1.18)`, WebkitBackdropFilter: `blur(${blur}px) saturate(1.6) brightness(1.18)`,
  border: "1.5px solid rgba(255,255,255,.62)",
  boxShadow: "inset 0 1.5px 0 rgba(255,255,255,.95), inset 0 -10px 22px rgba(3,102,172,.05), 0 22px 50px -10px rgba(11,42,91,.34), 0 4px 12px rgba(11,42,91,.12), 0 0 46px rgba(80,165,120,.16)",
});
export type Motion = "rise" | "focus" | "scale";

/** Floating notification: icon, short Arabic line, status dot. x/y is the centre. */
export const GlassNotificationWidget: React.FC<{
  t: number; from: number; to?: number; x: number; y: number; icon: string; text: string; motion?: Motion; size?: number; green?: boolean; seed?: number; width?: number;
}> = ({ t, from, to = 99, x, y, icon, text, motion = "rise", size = 41, green, seed = 0, width }) => {
  if (t < from || t > to + 0.45) return null;
  const p = pop(t, from), a = tw(t, from, from + 0.28), o = tw(t, to, to + 0.4, 0, 1);
  const fy = Math.sin((t + seed) * 1.35) * 5, fx = Math.sin((t + seed) * 0.8 + 1) * 3.5;
  const enter = motion === "rise" ? `translateY(${(1 - p) * 90}px) scale(${0.94 + 0.06 * p})` : motion === "scale" ? `scale(${0.8 + 0.2 * p})` : `scale(${1.05 - 0.05 * tw(t, from, from + 0.6, 0, 1, OUT)})`;
  const blur = (motion === "focus" ? 16 * (1 - tw(t, from, from + 0.55, 0, 1, OUT)) : 0) + 8 * o;
  const u = size / 41;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translate(${fx}px,${fy - 26 * o}px)`, opacity: a * (1 - o), filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
      <div style={{ transform: enter }}>
        <div dir="rtl" style={{ ...glass(), borderRadius: 28 * u, display: "flex", alignItems: "center", gap: 20 * u, padding: `${15 * u}px ${18 * u}px ${15 * u}px ${28 * u}px`, whiteSpace: "nowrap", width, justifyContent: "flex-start", boxSizing: "border-box" }}>
          <div style={{ width: 62 * u, height: 62 * u, borderRadius: 18 * u, color: "#fff", display: "grid", placeItems: "center", background: green ? "linear-gradient(150deg,#7fc136,#4a9c28)" : "linear-gradient(150deg,#2a8fd6,#0366ac)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.5), 0 6px 14px rgba(3,102,172,.25)" }}>
            <Icon n={icon} s={34 * u} w={2.2} />
          </div>
          <span style={{ fontFamily: AR, fontWeight: 700, fontSize: size, lineHeight: 1.4, color: COLORS.ink }}>{text}</span>
          <span style={{ width: 13 * u, height: 13 * u, borderRadius: 9, marginInlineStart: "auto", background: green ? "#2a8fd6" : "#6cbf2c", boxShadow: `0 0 0 ${5 * u + 3 * Math.sin(t * 5)}px ${green ? "rgba(42,143,214,.2)" : "rgba(108,191,44,.22)"}` }} />
        </div>
      </div>
    </div>
  );
};
