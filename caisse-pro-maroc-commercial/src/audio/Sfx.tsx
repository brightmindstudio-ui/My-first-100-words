import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

// One sound effect, placed at a frame relative to the current scene.
export const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
);
