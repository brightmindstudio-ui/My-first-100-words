import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ASSETS } from "../data/brand";
import { LayoutProvider } from "../animations/layout";
import { TimeScale } from "../animations/timeScale";
import { Subtitles, SubFrame } from "../components/Subtitles";
import { computeDay, DayProvider } from "./DayContext";
import { DAY_RANGES, DAY_TOTAL, DAY_FPS, VO_OFFSET } from "./timeline";
import { DAY_SUBTITLES } from "./subtitles";
import { Stage } from "./Stage";
import { S9Brand } from "./scenes/S9_Brand";
import "../fonts";

export const DAY_VO = "assets/audio/voiceover-day-norm.wav";
export const DAY_SUBS: SubFrame[] = DAY_SUBTITLES.map((s) => ({
  a: VO_OFFSET + Math.round(s.from * DAY_FPS), b: VO_OFFSET + Math.round(s.to * DAY_FPS), text: s.text,
}));

const BRAND = DAY_RANGES[DAY_RANGES.length - 1];
const VO_END = VO_OFFSET + Math.round(DAY_SUBTITLES[DAY_SUBTITLES.length - 1].to * DAY_FPS);

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const day = computeDay(frame);
  const brandIn = interpolate(frame, [BRAND.from - 4, BRAND.from + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <DayProvider value={day}>
      <AbsoluteFill style={{ backgroundColor: "#fff" }}>
        {brandIn < 1 ? <Stage /> : null}
        <Sequence from={BRAND.from - 4} name="brand">
          <AbsoluteFill style={{ opacity: brandIn }}>
            <TimeScale k={BRAND.design / (BRAND.to - BRAND.from)}><S9Brand /></TimeScale>
          </AbsoluteFill>
        </Sequence>
        <Subtitles subs={DAY_SUBS} light />
        <Sequence from={VO_OFFSET} name="voice-over"><Audio src={staticFile(DAY_VO)} /></Sequence>
        {/* music stays well under the voice; it comes up a little only after the last line */}
        <Audio src={staticFile(ASSETS.musicDay)}
          volume={(f) => interpolate(f, [0, 10, VO_END, VO_END + 12, DAY_TOTAL - 20, DAY_TOTAL], [0, 0.05, 0.05, 0.14, 0.14, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      </AbsoluteFill>
    </DayProvider>
  );
};

export const DayVideo: React.FC<{ landscape: boolean }> = ({ landscape }) => (
  <LayoutProvider landscape={landscape}>
    <Inner />
  </LayoutProvider>
);
