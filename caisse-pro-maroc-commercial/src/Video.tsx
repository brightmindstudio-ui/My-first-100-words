import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { ASSETS } from "./data/brand";
import { FPS, OVERLAP, SCENES, TOTAL_FRAMES, VO_END, VO_OFFSET, voTime } from "./data/timeline";
import { SUBTITLES } from "./data/subtitles";
import { TimeScale } from "./animations/timeScale";
import { Watermark } from "./components/Watermark";
import { Subtitles } from "./components/Subtitles";
import { LayoutProvider } from "./animations/layout";
import { Background } from "./components/Background";
import { SceneWrap } from "./components/SceneWrap";
import { Scene01Hook } from "./scenes/Scene01_Hook";
import { Scene02Kiosk } from "./scenes/Scene02_Kiosk";
import { Scene03POS } from "./scenes/Scene03_POS";
import { Scene04KDS } from "./scenes/Scene04_KDS";
import { Scene05Ecosystem } from "./scenes/Scene05_Ecosystem";
import { Scene06BrandReveal } from "./scenes/Scene06_BrandReveal";
import "./fonts";


const SUB_FRAMES = SUBTITLES.map((s) => ({
  a: VO_OFFSET + voTime(s.from) * FPS, b: VO_OFFSET + voTime(s.to) * FPS, text: s.text,
}));

const list = [
  { key: "hook", C: Scene01Hook },
  { key: "kiosk", C: Scene02Kiosk },
  { key: "pos", C: Scene03POS },
  { key: "kds", C: Scene04KDS },
  { key: "ecosystem", C: Scene05Ecosystem },
  { key: "brand", C: Scene06BrandReveal },
] as const;

export const CaisseProCommercial: React.FC<{ landscape: boolean }> = ({ landscape }) => (
  <LayoutProvider landscape={landscape}>
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    <Background />
    <Watermark />
    {list.map(({ key, C }, i) => {
      const s = SCENES[key];
      const first = i === 0, last = i === list.length - 1;
      const from = first ? s.from : s.from - OVERLAP;
      return (
        <Sequence key={key} name={key} from={from} durationInFrames={s.to - from} premountFor={30}>
          <TimeScale k={s.design / (s.to - s.from)}>
            <SceneWrap first={first} last={last}><C /></SceneWrap>
          </TimeScale>
        </Sequence>
      );
    })}

    <Subtitles subs={SUB_FRAMES} />

    <Sequence from={VO_OFFSET} name="voice-over">
      <Audio src={staticFile(ASSETS.voiceoverTight)} volume={1} />
    </Sequence>
    <Audio
      src={staticFile(ASSETS.music)}
      volume={(f) =>
        interpolate(f, [0, VO_OFFSET + 6, VO_END - 10, VO_END + 20, TOTAL_FRAMES], [0.3, 0.1, 0.1, 0.32, 0.32], {
          extrapolateLeft: "clamp", extrapolateRight: "clamp",
        })
      }
    />
  </AbsoluteFill>
  </LayoutProvider>
);
