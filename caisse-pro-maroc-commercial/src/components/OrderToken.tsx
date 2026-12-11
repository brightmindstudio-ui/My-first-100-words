import React from "react";
import { COLORS } from "../data/brand";
import { ReceiptIcon } from "./Icons";

// The blue "order" object that travels through the whole film.
export const OrderToken: React.FC<{ x: number; y: number; scale?: number; opacity?: number; glow?: number }> = ({
  x, y, scale = 1, opacity = 1, glow = 1,
}) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: 96, height: 96, marginLeft: -48, marginTop: -48,
      transform: `scale(${scale})`, opacity, borderRadius: 30,
      background: `linear-gradient(140deg, #22B3E3 0%, ${COLORS.blue} 60%, #05729A 100%)`,
      boxShadow: `0 0 ${60 * glow}px rgba(7,143,190,${0.55 * glow}), 0 18px 40px rgba(7,143,190,0.35), inset 0 2px 0 rgba(255,255,255,0.4)`,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}
  >
    <ReceiptIcon size={46} />
  </div>
);
