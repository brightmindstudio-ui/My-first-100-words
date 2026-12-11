import React from "react";
import { Composition } from "remotion";
import { CaisseProCommercial } from "./Video";
import { FPS, TOTAL_FRAMES } from "./data/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Instagram Reels / TikTok */}
    <Composition id="CaisseProMaroc" component={CaisseProCommercial} durationInFrames={TOTAL_FRAMES} fps={FPS}
      width={1080} height={1920} defaultProps={{ landscape: false }} />
    {/* YouTube 16:9 */}
    <Composition id="CaisseProMarocYouTube" component={CaisseProCommercial} durationInFrames={TOTAL_FRAMES} fps={FPS}
      width={1920} height={1080} defaultProps={{ landscape: true }} />
  </>
);
