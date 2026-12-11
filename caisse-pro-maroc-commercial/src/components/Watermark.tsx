import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ASSETS } from "../data/brand";

// The official logo, untouched, as a faint background watermark for the whole film.
// multiply keeps its white background invisible over the soft-blue studio backdrop.
export const Watermark: React.FC<{ opacity?: number }> = ({ opacity = 0.055 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Img src={staticFile(ASSETS.logo)} style={{ position: "absolute", left: 20, top: 1190, width: 1040, height: 585, opacity, mixBlendMode: "multiply" }} />
  </AbsoluteFill>
);
