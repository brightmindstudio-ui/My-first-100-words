import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ASSETS, COLORS } from "./data/brand";
import { arabic, inter, montserrat } from "./fonts";
import { OrderToken } from "./components/OrderToken";
import { CheckIcon } from "./components/Icons";

// YouTube thumbnail 1280×720. Real product photos and the official logo, untouched.
// `h` + cover: only trims empty studio background around the product, never the product itself.
const Shot: React.FC<{ src: string; w: number; aspect: number; h?: number; style: React.CSSProperties }> = ({ src, w, aspect, h, style }) => (
  <div style={{
    position: "absolute", width: w, height: h ?? w / aspect, borderRadius: 26, overflow: "hidden", background: "#fff",
    boxShadow: "0 30px 70px rgba(20,50,71,0.28), 0 6px 18px rgba(7,143,190,0.15)", border: "4px solid #fff", ...style,
  }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: h ? "cover" : "contain", display: "block" }} />
  </div>
);

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: `linear-gradient(115deg, #FFFFFF 0%, #FFFFFF 42%, ${COLORS.ice} 60%, ${COLORS.pale} 100%)` }}>
    {/* soft brand light behind the products */}
    <div style={{ position: "absolute", left: 700, top: -60, width: 760, height: 760, borderRadius: 380,
      background: `radial-gradient(circle, ${COLORS.blue}40 0%, ${COLORS.blue}10 45%, transparent 70%)` }} />
    <div style={{ position: "absolute", left: 560, top: 380, width: 560, height: 560, borderRadius: 280,
      background: `radial-gradient(circle, ${COLORS.green}30 0%, transparent 65%)` }} />

    {/* Products — the kiosk in front, fully visible */}
    <Shot src={ASSETS.kds} w={330} aspect={1344 / 756} style={{ left: 618, top: 92, transform: "rotate(-3deg)" }} />
    <Shot src={ASSETS.pos} w={330} aspect={1152 / 864} style={{ left: 612, top: 330, transform: "rotate(-1.5deg)" }} />
    <Shot src={ASSETS.kiosk} w={300} h={600} aspect={1664 / 2496} style={{ left: 955, top: 58 }} />
    <OrderToken x={960} y={606} scale={0.95} glow={1.3} />

    {/* Logo, as supplied */}
    <Img src={staticFile(ASSETS.logo)} style={{ position: "absolute", left: 6, top: -38, width: 400, height: 225, mixBlendMode: "multiply" }} />

    {/* Headline */}
    <div style={{ position: "absolute", left: 58, top: 175, width: 540, whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 62, lineHeight: 1.05, color: COLORS.navy, letterSpacing: -2 }}>
        Commande <span style={{ fontFamily: arabic, fontWeight: 800, letterSpacing: 0 }}>وحدة</span>
      </div>
      <div style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 66, lineHeight: 1.05, color: COLORS.blue, letterSpacing: -2.5, marginTop: 6 }}>
        3 destinations
      </div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 14, marginTop: 34, padding: "12px 28px 12px 14px", borderRadius: 60,
        background: COLORS.green, boxShadow: `0 14px 34px ${COLORS.green}66` }}>
        <div style={{ width: 48, height: 48, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CheckIcon size={32} color={COLORS.green} />
        </div>
        <span style={{ fontFamily: montserrat, fontWeight: 800, fontSize: 40, color: "#fff" }}>Tout connecté</span>
      </div>
    </div>

    {/* Device chips */}
    <div style={{ position: "absolute", left: 58, bottom: 52, display: "flex", gap: 12 }}>
      {["Borne", "Caisse", "KDS"].map((t, i) => (
        <React.Fragment key={t}>
          <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 30, color: COLORS.navy, background: "#fff", padding: "10px 22px",
            borderRadius: 40, boxShadow: "0 8px 22px rgba(20,50,71,0.12)" }}>{t}</div>
          {i < 2 ? <div style={{ alignSelf: "center", fontFamily: inter, fontWeight: 700, fontSize: 30, color: COLORS.blue }}>→</div> : null}
        </React.Fragment>
      ))}
    </div>
  </AbsoluteFill>
);
