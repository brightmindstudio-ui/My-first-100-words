import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ASSETS } from "../data/brand";
import { usePick } from "../animations/layout";

// The official logo, untouched, as a faint background watermark for the whole film.
// multiply keeps its white background invisible over the soft-blue studio backdrop.
export const Watermark: React.FC<{ opacity?: number }> = ({ opacity = 0.055 }) => {
  const pick = usePick();
  return (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img src={staticFile(ASSETS.logo)} style={{ position: "absolute", ...pick({ left: 20, top: 1190, width: 1040, height: 585 }, { left: 510, top: 560, width: 900, height: 506 }), opacity, mixBlendMode: "multiply" }} />
  </AbsoluteFill>
  );
};
