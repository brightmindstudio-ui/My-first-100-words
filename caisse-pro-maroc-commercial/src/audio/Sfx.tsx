import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { useTimeScale } from "../animations/timeScale";

// One sound effect, placed at a (design-time) frame of the current scene.
export const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => {
  const k = useTimeScale();
  return (
    <Sequence from={Math.round(at / k)} layout="none">
      <Audio src={staticFile(src)} volume={volume} />
    </Sequence>
  );
};
