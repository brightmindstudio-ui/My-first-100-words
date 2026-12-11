import React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { useSceneFrame } from "../animations/timeScale";
import { COLORS, ASSETS } from "../data/brand";
import { COPY } from "../data/script";
import { arabic, inter, montserrat } from "../fonts";
import { ramp, soft, EASE_IN_OUT } from "../animations/easing";
import { Notification } from "../components/Notification";
import { OrderToken } from "../components/OrderToken";
import { Sfx } from "../audio/Sfx";
import { usePick } from "../animations/layout";

// SCENE 01 — The open loop: a notification, an unanswered question, the order becomes an object.
export const Scene01Hook: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();
  const words = COPY.hook.question.split(" ");

  const drop = soft(f, fps, 14, 16);
  const lift = ramp(f, 70, 30, EASE_IN_OUT);
  const notifY = interpolate(drop, [0, 1], pick([-260, 380], [-260, 150])) - lift * pick(120, 70);
  const notifScale = 0.9 + drop * 0.1 - lift * 0.08;

  const morph = ramp(f, 196, 26, EASE_IN_OUT); // "commande" collapses into the token
  const tokenIn = soft(f, fps, 206, 11);
  const exit = ramp(f, 284, 26, EASE_IN_OUT);
  const tokenY = pick(1150, 790) - exit * 900;
  const float = Math.sin(f / 12) * 8;

  return (
    <AbsoluteFill>
      <Sfx at={14} src={ASSETS.sfx.ping} volume={0.55} />
      <Sfx at={200} src={ASSETS.sfx.click} volume={0.4} />
      <Sfx at={282} src={ASSETS.sfx.whoosh} volume={0.35} />

      <div style={{ position: "absolute", left: pick(80, 560), right: pick(80, 560), top: notifY, transform: `scale(${notifScale})`, opacity: drop * (1 - exit) }}>
        <Notification title="Borne self-order" text={COPY.hook.notification} />
      </div>

      {/* The question */}
      <div style={{ position: "absolute", top: pick(640, 330), left: pick(70, 200), right: pick(70, 200), textAlign: "center", opacity: 1 - exit, transform: `translateY(${-exit * 60}px)` }}>
        <div style={{ direction: "rtl", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 26, rowGap: 6 }}>
          {words.map((w, i) => {
            const p = ramp(f, 84 + i * 9, 22);
            return (
              <span key={i} style={{
                fontFamily: arabic, fontWeight: 800, fontSize: pick(104, 92), lineHeight: 1.35, color: COLORS.navy,
                opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 30}px)`, display: "inline-block",
              }}>{w}</span>
            );
          })}
        </div>
        <div style={{ marginTop: 10, height: 140, position: "relative" }}>
          {(() => {
            const p = ramp(f, 84 + words.length * 9 + 4, 24);
            return (
              <span style={{
                fontFamily: montserrat, fontWeight: 800, fontSize: pick(112, 100), color: COLORS.blue, letterSpacing: -2, display: "inline-block",
                opacity: p * (1 - morph), filter: `blur(${(1 - p) * 12 + morph * 18}px)`,
                transform: `translateY(${(1 - p) * 30}px) scale(${1 - morph * 0.75})`,
              }}>{COPY.hook.questionWord} ؟</span>
            );
          })()}
        </div>
      </div>

      <OrderToken x={540} y={tokenY + float * (1 - exit)} scale={tokenIn * (1 + 0.6 * (1 - morph)) * (1 - exit * 0.4)} opacity={Math.min(1, tokenIn * 1.4)} />

      <div style={{
        position: "absolute", top: pick(1290, 880), width: "100%", textAlign: "center", fontFamily: inter, fontWeight: 500, fontSize: 36,
        color: COLORS.muted, letterSpacing: 1, opacity: ramp(f, 236, 20) * (1 - exit),
      }}>
        Suivons cette commande.
      </div>
    </AbsoluteFill>
  );
};
