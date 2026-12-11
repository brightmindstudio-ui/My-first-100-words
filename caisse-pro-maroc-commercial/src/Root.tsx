import React from "react";
import { Composition } from "remotion";
import { CaisseProCommercial } from "./Video";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./data/timeline";

export const RemotionRoot: React.FC = () => (
  <Composition id="CaisseProMaroc" component={CaisseProCommercial} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
