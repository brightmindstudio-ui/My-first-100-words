import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile } from "remotion";
import { ASSETS } from "./data/brand";
import { OVERLAP, SCENES, TOTAL_FRAMES, VO_OFFSET } from "./data/timeline";
import { Background } from "./components/Background";
import { SceneWrap } from "./components/SceneWrap";
import { Scene01Hook } from "./scenes/Scene01_Hook";
import { Scene02Kiosk } from "./scenes/Scene02_Kiosk";
import { Scene03POS } from "./scenes/Scene03_POS";
import { Scene04KDS } from "./scenes/Scene04_KDS";
import { Scene05Ecosystem } from "./scenes/Scene05_Ecosystem";
import { Scene06BrandReveal } from "./scenes/Scene06_BrandReveal";
import "./fonts";

const VO_END = VO_OFFSET + Math.round(65.11 * 30);

const list = [
  { key: "hook", C: Scene01Hook },
  { key: "kiosk", C: Scene02Kiosk },
  { key: "pos", C: Scene03POS },
  { key: "kds", C: Scene04KDS },
  { key: "ecosystem", C: Scene05Ecosystem },
  { key: "brand", C: Scene06BrandReveal },
] as const;

export const CaisseProCommercial: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    <Background />
    {list.map(({ key, C }, i) => {
      const s = SCENES[key];
      const first = i === 0, last = i === list.length - 1;
      const from = first ? s.from : s.from - OVERLAP;
      return (
        <Sequence key={key} name={key} from={from} durationInFrames={s.to - from} premountFor={30}>
          <SceneWrap first={first} last={last}><C /></SceneWrap>
        </Sequence>
      );
    })}

    <Sequence from={VO_OFFSET} name="voice-over">
      <Audio src={staticFile(ASSETS.voiceover)} volume={1} />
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
);
