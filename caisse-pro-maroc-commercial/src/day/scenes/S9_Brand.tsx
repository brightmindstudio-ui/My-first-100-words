import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import { ASSETS, COLORS, SITE, Sfx, inter, montserrat, ramp, soft, usePick, useSceneFrame } from "./common";

// Brand: the official logo exactly as supplied, on pure white.
export const S9Brand: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const logo = soft(f, fps, 6, 20);
  const blur = interpolate(logo, [0, 1], [20, 0]);
  const t1 = ramp(f, 30, 18), t2 = ramp(f, 40, 18), line = ramp(f, 52, 22), site = soft(f, fps, 64, 14);
  return (
    <AbsoluteFill style={{ background: "#FFFFFF" }}>
      <Sfx at={4} src={ASSETS.sfx.reveal} volume={0.14} />
      <Img src={staticFile(ASSETS.logo)} style={{ position: "absolute",
        ...pick({ left: 40, top: 330, width: 1000, height: 562 }, { left: 535, top: 60, width: 850, height: 478 }),
        opacity: logo, filter: blur > 0.1 ? `blur(${blur}px)` : undefined, transform: `scale(${0.92 + logo * 0.08})` }} />
      <div style={{ position: "absolute", top: pick(960, 520), width: "100%", textAlign: "center", fontFamily: montserrat, fontWeight: 800,
        fontSize: pick(88, 72), letterSpacing: -2, lineHeight: 1.1, display: pick("block", "flex"), justifyContent: "center", gap: 20 }}>
        <div style={{ color: COLORS.navy, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)` }}>Votre journée.</div>
        <div style={{ color: COLORS.blue, opacity: t2, transform: `translateY(${(1 - t2) * 30}px)` }}>Bien organisée.</div>
      </div>
      <div style={{ position: "absolute", top: pick(1215, 660), left: "50%", width: 220 * line, height: 6, marginLeft: -110 * line, borderRadius: 3,
        background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.green})` }} />
      <div style={{ position: "absolute", top: pick(1290, 720), width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "22px 48px", borderRadius: 60, border: `3px solid ${COLORS.blue}`, color: COLORS.blue,
          fontFamily: inter, fontWeight: 700, fontSize: 40, opacity: site, transform: `scale(${0.9 + site * 0.1})` }}>{SITE}</div>
      </div>
    </AbsoluteFill>
  );
};
