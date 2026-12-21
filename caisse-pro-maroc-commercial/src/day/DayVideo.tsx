import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ASSETS } from "../data/brand";
import { LayoutProvider, usePick } from "../animations/layout";
import { TimeScale } from "../animations/timeScale";
import { SceneWrap } from "../components/SceneWrap";
import { Subtitles, SubFrame } from "../components/Subtitles";
import { OVERLAP } from "../data/timeline";
import { computeDay, DayProvider, useDay } from "./DayContext";
import { DAY_RANGES, DAY_TOTAL, DAY_FPS, VO_OFFSET } from "./timeline";
import { DAY_SUBTITLES } from "./subtitles";
import { Counter, RoomBack } from "./Restaurant";
import { ramp } from "../animations/easing";
import { Sky } from "./Sky";
import { Three3D } from "./Three3D";
import { BigTime, HudClock } from "./parts";
import { S1Hook } from "./scenes/S1_Hook";
import { S2Rewind } from "./scenes/S2_Rewind";
import { S3Morning } from "./scenes/S3_Morning";
import { S4Test } from "./scenes/S4_Test";
import { S5Rush } from "./scenes/S5_Rush";
import { S6Flow } from "./scenes/S6_Flow";
import { S7Evening } from "./scenes/S7_Evening";
import { S8Reveal } from "./scenes/S8_Reveal";
import { S9Brand } from "./scenes/S9_Brand";
import "../fonts";

const SCENES = { hook: S1Hook, rewind: S2Rewind, morning: S3Morning, loop2: S4Test, rush: S5Rush, flow: S6Flow, evening: S7Evening, reveal: S8Reveal, brand: S9Brand };

// Voice-over and subtitles are added once the audio arrives.
export const DAY_VO: string | null = "assets/audio/voiceover-day.wav";
export const DAY_SUBS: SubFrame[] = DAY_SUBTITLES.map((s) => ({
  a: VO_OFFSET + Math.round(s.from * DAY_FPS), b: VO_OFFSET + Math.round(s.to * DAY_FPS), text: s.text,
}));

const Watermark: React.FC = () => {
  const pick = usePick();
  const { night } = useDay();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Img src={staticFile(ASSETS.logoTransparent)} style={{ position: "absolute",
        ...pick({ left: 20, top: 1000, width: 1040, height: 585 }, { left: 510, top: 560, width: 900, height: 506 }),
        opacity: 0.06 + night * 0.06, filter: night > 0.5 ? "brightness(1.6)" : undefined }} />
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const day = computeDay(frame);
  return (
    <DayProvider value={day}>
      <AbsoluteFill style={{ backgroundColor: "#fff" }}>
        <Sky />
        <RoomBack />
        <Watermark />
        <Three3D />
        <BigTime />
        {DAY_RANGES.map((r, i) => {
          const C = SCENES[r.key];
          const first = i === 0, last = i === DAY_RANGES.length - 1;
          const from = first ? r.from : r.from - OVERLAP;
          return (
            <Sequence key={r.key} name={r.key} from={from} durationInFrames={r.to - from} premountFor={20}>
              <TimeScale k={r.design / (r.to - r.from)}>
                <SceneWrap first={first} last={last}><C /></SceneWrap>
              </TimeScale>
            </Sequence>
          );
        })}
        <Counter visible={day.key === "hook" ? ramp(day.p * 199, 4, 20) : day.key === "brand" ? 1 - ramp(day.p * 132, 0, 8) : 1} />
        <HudClock />
        <Subtitles subs={DAY_SUBS} light />
        {DAY_VO ? <Sequence from={VO_OFFSET} name="voice-over"><Audio src={staticFile(DAY_VO)} /></Sequence> : null}
        <Audio src={staticFile(ASSETS.musicDay)}
          volume={(f) => interpolate(f, [0, 10, DAY_TOTAL - 45, DAY_TOTAL], [0, DAY_VO ? 0.12 : 0.3, DAY_VO ? 0.12 : 0.3, 0], {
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
