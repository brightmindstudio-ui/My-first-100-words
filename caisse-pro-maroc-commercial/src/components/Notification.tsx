import React from "react";
import { COLORS } from "../data/brand";
import { inter } from "../fonts";
import { CheckIcon, ReceiptIcon } from "./Icons";
import { GlassPanel } from "./GlassPanel";

export const Notification: React.FC<{ title: string; text: string; tone?: "blue" | "green"; style?: React.CSSProperties; check?: number }> = ({
  title, text, tone = "blue", style, check = 1,
}) => (
  <GlassPanel style={{ display: "flex", alignItems: "center", gap: 26, padding: "28px 34px", borderRadius: 40, ...style }}>
    <div style={{
      width: 84, height: 84, borderRadius: 24, flexShrink: 0,
      background: tone === "blue" ? COLORS.blue : COLORS.green,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {tone === "blue" ? <ReceiptIcon size={44} /> : <CheckIcon size={50} progress={check} />}
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontSize: 24, fontWeight: 600, color: COLORS.muted, letterSpacing: 1 }}>
        <span>CAISSE PRO</span><span style={{ fontWeight: 500 }}>maintenant</span>
      </div>
      <div style={{ fontFamily: inter, fontSize: 38, fontWeight: 700, color: COLORS.navy, marginTop: 6 }}>{text}</div>
      {title ? <div style={{ fontFamily: inter, fontSize: 26, color: COLORS.muted, marginTop: 4 }}>{title}</div> : null}
    </div>
  </GlassPanel>
);
