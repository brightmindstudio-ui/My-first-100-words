import { Audio, AbsoluteFill, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import "./fonts";
import { COLORS } from "./config";
import { Abs, INOUT, tw } from "./lib";
import { Brand, BrandLogo, Hook, RING } from "./scenes/HookBrand";
import { Carousel } from "./scenes/Carousel";
import { SLOT, Stage } from "./scenes/Stage";
import { UseCases } from "./scenes/UseCases";
import { Offer } from "./scenes/Offer";

/** Optional VO: drop an approved recording at public/audio/voiceover.wav and it is picked up here and in the final mix. */
const VO = "audio/voiceover.wav";

export const Reel: React.FC<{ audio: boolean; guides: boolean; publishDate: string }> = ({ audio, guides, publishDate }) => {
  const f = useCurrentFrame();
  const ring = tw(f, 118, 131, 0, 1, (n) => n * n * (3 - 2 * n)); // logo ring -> window into the carousel
  const r = RING.r + (1650 - RING.r) * ring * ring;
  const slot = tw(f, 443, 455, 0, 1, INOUT); // drawer slot -> window into the use cases
  const sy = SLOT();
  return (
    <AbsoluteFill style={{ background: COLORS.bg, overflow: "hidden" }}>
      {f < 66 ? <Hook f={f} /> : null}
      {f >= 66 && f < 131 ? (
        <Brand l={f - 66} />
      ) : null}
      {f >= 119 && f < 274 ? (
        <Abs style={{ clipPath: f < 131 ? `circle(${r}px at ${RING.x}px ${RING.y}px)` : undefined }}>
          {f < 270 ? <Carousel l={f - 126} /> : null}
        </Abs>
      ) : null}
      {f >= 119 && f < 131 ? (
        <div style={{ position: "absolute", left: RING.x - r - 12, top: RING.y - r - 12, width: 2 * r + 24, height: 2 * r + 24, borderRadius: "50%", border: `${24 + 40 * ring}px solid ${COLORS.greenLight}`, boxSizing: "border-box" }} />
      ) : null}
      {f >= 270 && f < 455 ? <Stage l={f - 270} /> : null}
      {f >= 443 && f < 549 ? (
        <Abs style={{ clipPath: slot < 1 ? `inset(${sy * (1 - slot)}px 0 ${(1920 - sy) * (1 - slot)}px 0)` : undefined }}><UseCases l={f - 450} /></Abs>
      ) : null}
      {f >= 549 ? <Offer l={f - 549} publishDate={publishDate} /> : null}
      <BrandLogo f={f} />
      {audio ? (
        <>
          <Audio src={staticFile("audio/music.wav")} />
          <Audio src={staticFile("audio/sfx.wav")} />
          {getStaticFiles().some((x) => x.name === VO) ? <Audio src={staticFile(VO)} /> : null}
        </>
      ) : null}
      {guides ? (
        <>
          <div style={{ position: "absolute", left: 110, top: 210, width: 860, height: 1500, border: "3px solid red" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1498, borderTop: "3px dashed red" }} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
