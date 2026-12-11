import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import { useSceneFrame } from "../animations/timeScale";
import { ASSETS, COLORS, SITE } from "../data/brand";
import { COPY } from "../data/script";
import { inter, montserrat } from "../fonts";
import { ramp, soft } from "../animations/easing";
import { Sfx } from "../audio/Sfx";
import { usePick } from "../animations/layout";

// SCENE 06 — Brand reveal. The official logo is shown exactly as supplied, on pure white.
export const Scene06BrandReveal: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const logo = soft(f, fps, 14, 22);
  const blur = interpolate(logo, [0, 1], [24, 0]);
  const t1 = ramp(f, 62, 24), t2 = ramp(f, 76, 24);
  const line = ramp(f, 96, 30);
  const pack = ramp(f, 110, 24), site = soft(f, fps, 130, 16);

  return (
    <AbsoluteFill style={{ background: COLORS.white }}>
      <Sfx at={10} src={ASSETS.sfx.reveal} volume={0.5} />

      <Img src={staticFile(ASSETS.logo)} style={{
        position: "absolute", ...pick({ left: 40, top: 330, width: 1000, height: 562 }, { left: 535, top: 60, width: 850, height: 478 }),
        opacity: logo, filter: blur > 0.1 ? `blur(${blur}px)` : undefined, transform: `scale(${0.92 + logo * 0.08})`,
      }} />

      <div style={{ position: "absolute", top: pick(960, 520), width: "100%", textAlign: "center", fontFamily: montserrat, fontWeight: 800, fontSize: pick(88, 72), display: pick("block", "flex"), justifyContent: "center", gap: 20, letterSpacing: -2, lineHeight: 1.1 }}>
        <div style={{ color: COLORS.navy, opacity: t1, transform: `translateY(${(1 - t1) * 30}px)` }}>{COPY.brand.tagline1}</div>
        <div style={{ color: COLORS.blue, opacity: t2, transform: `translateY(${(1 - t2) * 30}px)` }}>{COPY.brand.tagline2}</div>
      </div>

      <div style={{ position: "absolute", top: pick(1215, 660), left: "50%", width: 220 * line, height: 6, marginLeft: -110 * line, borderRadius: 3,
        background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.green})` }} />

      <div style={{ position: "absolute", top: pick(1270, 695), width: "100%", textAlign: "center", fontFamily: inter, fontWeight: 500, fontSize: 34, color: COLORS.muted, opacity: pack }}>
        {COPY.brand.pack}
      </div>

      <div style={{ position: "absolute", top: pick(1420, 775), width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{
          padding: "22px 48px", borderRadius: 60, border: `3px solid ${COLORS.blue}`, color: COLORS.blue,
          fontFamily: inter, fontWeight: 700, fontSize: 40, opacity: site, transform: `scale(${0.9 + site * 0.1})`,
        }}>{SITE}</div>
      </div>
    </AbsoluteFill>
  );
};
