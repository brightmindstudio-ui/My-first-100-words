import React from "react";
import { COLORS } from "../data/brand";
import { inter, montserrat } from "../fonts";
import { CheckIcon } from "./Icons";
import { GlassPanel } from "./GlassPanel";

// Digital order ticket. No prices on purpose.
export const OrderCard: React.FC<{
  title: string; subtitle: string; rows: string[]; rowsP: number[]; status: string; statusDone: number;
  headerColor?: string; progress?: number; style?: React.CSSProperties;
}> = ({ title, subtitle, rows, rowsP, status, statusDone, headerColor = COLORS.blue, progress, style }) => (
  <GlassPanel style={{ overflow: "hidden", padding: 0, ...style }}>
    <div style={{ background: headerColor, padding: "26px 36px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 40, color: "#fff" }}>{title}</div>
      <div style={{ fontFamily: inter, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.9)" }}>{subtitle}</div>
    </div>
    <div style={{ padding: "18px 36px 30px" }}>
      {rows.map((r, i) => (
        <div key={r} style={{
          fontFamily: inter, fontWeight: 600, fontSize: 36, color: COLORS.navy, padding: "16px 0",
          borderBottom: `1.5px solid ${COLORS.grey}`, opacity: rowsP[i], transform: `translateX(${(1 - rowsP[i]) * 30}px)`,
        }}>{r}</div>
      ))}
      {progress !== undefined ? (
        <div style={{ marginTop: 26, height: 12, borderRadius: 6, background: COLORS.pale, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${progress * 100}%`, background: statusDone > 0.5 ? COLORS.green : COLORS.blue, borderRadius: 6 }} />
        </div>
      ) : null}
      <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 40,
          background: statusDone > 0.5 ? COLORS.green : COLORS.pale, color: statusDone > 0.5 ? "#fff" : COLORS.blue,
          fontFamily: inter, fontWeight: 700, fontSize: 30, transform: `scale(${1 + Math.sin(Math.min(1, statusDone) * Math.PI) * 0.12})`,
        }}>
          {statusDone > 0.5 ? <CheckIcon size={30} progress={(statusDone - 0.5) * 2} /> : <span style={{ width: 14, height: 14, borderRadius: 7, background: COLORS.blue, display: "inline-block" }} />}
          {status}
        </div>
      </div>
    </div>
  </GlassPanel>
);
