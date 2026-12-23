import { Composition } from "remotion";
import { Reel } from "./Reel";
import { PUBLISH_DATE } from "./config";
import timeline from "./timeline.json";
import { IPhoneReel } from "./iphone/IPhoneReel";
import iphone from "./iphone/timeline.json";

export const Root = () => (
  <>
  <Composition
    id="PromoReel2026"
    component={Reel}
    width={1080}
    height={1920}
    fps={timeline.fps}
    durationInFrames={timeline.durationInFrames}
    defaultProps={{ audio: true, guides: false, publishDate: PUBLISH_DATE }}
  />
  <Composition
    id="IPhoneReel"
    component={IPhoneReel}
    width={1080}
    height={1920}
    fps={iphone.fps}
    durationInFrames={iphone.durationInFrames}
    defaultProps={{ audio: "audio/iphone_preview.mp3" as string | null, guides: false }}
  />
  </>
);
