import React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { useSceneFrame } from "../animations/timeScale";
import { ASSETS, COLORS } from "../data/brand";
import { COPY } from "../data/script";
import { inter } from "../fonts";
import { ramp, soft, EASE_IN_OUT, mix } from "../animations/easing";
import { SceneTitle } from "../components/SceneTitle";
import { ProductShot } from "../components/ProductShot";
import { GlassPanel } from "../components/GlassPanel";
import { Notification } from "../components/Notification";
import { OrderToken } from "../components/OrderToken";
import { CheckIcon } from "../components/Icons";
import { Sfx } from "../audio/Sfx";
import { usePick } from "../animations/layout";

const ItemCard: React.FC<{ emoji: string; name: string; appear: number; added: number }> = ({ emoji, name, appear, added }) => (
  <GlassPanel style={{
    display: "flex", alignItems: "center", gap: 20, padding: "22px 24px", borderRadius: 30,
    opacity: appear, transform: `translateX(${(1 - appear) * 80}px) scale(${0.9 + appear * 0.1})`,
  }}>
    <div style={{ fontSize: 56, width: 76, height: 76, borderRadius: 22, background: COLORS.ice, display: "flex", alignItems: "center", justifyContent: "center" }}>{emoji}</div>
    <div style={{ flex: 1, fontFamily: inter, fontWeight: 700, fontSize: 36, color: COLORS.navy }}>{name}</div>
    <div style={{
      width: 56, height: 56, borderRadius: 28, background: added > 0.5 ? COLORS.green : COLORS.blue,
      display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + Math.sin(added * Math.PI) * 0.25})`,
      color: "#fff", fontFamily: inter, fontWeight: 700, fontSize: 38,
    }}>
      {added > 0.5 ? <CheckIcon size={32} progress={(added - 0.5) * 2} /> : "+"}
    </div>
  </GlassPanel>
);

// SCENE 02 — The self-order kiosk (real product photo, untouched).
export const Scene02Kiosk: React.FC = () => {
  const f = useSceneFrame();
  const { fps } = useVideoConfig();
  const pick = usePick();

  const enter = soft(f, fps, 16, 20);
  const push = interpolate(f, [0, 480], [1, 1.05]);
  const kioskW = pick(720, 600);
  const kioskTop = mix(enter, pick(1900, 1200), pick(560, 90));

  const item1 = soft(f, fps, 84, 15);
  const add1 = ramp(f, 96, 14);
  const item2 = soft(f, fps, 124, 15);
  const add2 = ramp(f, 136, 14);
  const cta = soft(f, fps, 176, 15);
  const press = f >= 228 && f < 240 ? Math.sin(((f - 228) / 12) * Math.PI) : 0;
  const ripple = ramp(f, 230, 26);
  const confirmed = soft(f, fps, 246, 15);

  // Order leaves the kiosk screen
  const tokenAppear = soft(f, fps, 330, 12);
  const fly = ramp(f, 408, 40, EASE_IN_OUT);
  const tokenX = mix(fly, pick(300, 1420), pick(1180, 2100));
  const tokenY = mix(fly, pick(880, 380), pick(300, 150)) - Math.sin(fly * Math.PI) * 160;
  const cardsOut = ramp(f, 395, 25);

  return (
    <AbsoluteFill>
      <Sfx at={20} src={ASSETS.sfx.whoosh} volume={0.25} />
      <Sfx at={96} src={ASSETS.sfx.click} volume={0.45} />
      <Sfx at={136} src={ASSETS.sfx.click} volume={0.45} />
      <Sfx at={228} src={ASSETS.sfx.click} volume={0.55} />
      <Sfx at={246} src={ASSETS.sfx.success} volume={0.4} />
      <Sfx at={404} src={ASSETS.sfx.whoosh} volume={0.4} />

      <SceneTitle index={COPY.kiosk.index} label={COPY.kiosk.label} title={COPY.kiosk.title} delay={14} />

      <ProductShot src={ASSETS.kiosk} width={kioskW} aspect={1664 / 2496}
        style={{ left: pick(20, 1150), top: kioskTop, transform: `scale(${push})`, transformOrigin: "50% 30%", opacity: enter }} />

      <div style={{ position: "absolute", left: pick(640, 120), width: pick(400, 460), top: pick(760, 470), display: "flex", flexDirection: "column", gap: 22, opacity: 1 - cardsOut }}>
        {COPY.kiosk.items.map((it, i) => (
          <ItemCard key={it.name} emoji={it.emoji} name={it.name} appear={i === 0 ? item1 : item2} added={i === 0 ? add1 : add2} />
        ))}
        <div style={{ position: "relative", marginTop: 10, opacity: cta, transform: `translateY(${(1 - cta) * 40}px) scale(${1 - press * 0.07})` }}>
          <div style={{
            background: COLORS.blue, color: "#fff", borderRadius: 30, padding: "30px 20px", textAlign: "center",
            fontFamily: inter, fontWeight: 700, fontSize: 32, boxShadow: "0 20px 50px rgba(7,143,190,0.4)", overflow: "hidden", position: "relative",
          }}>
            {COPY.kiosk.cta}
            <div style={{
              position: "absolute", left: "50%", top: "50%", width: 600, height: 600, marginLeft: -300, marginTop: -300, borderRadius: 300,
              background: "rgba(255,255,255,0.35)", transform: `scale(${ripple})`, opacity: ripple > 0 ? 1 - ripple : 0,
            }} />
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", ...pick({ left: 60, right: 60, top: 1540 }, { left: 640, width: 640, top: 690 }), opacity: confirmed * (1 - cardsOut), transform: `translateY(${(1 - confirmed) * 80}px)` }}>
        <Notification tone="green" title="Borne self-order" text={COPY.kiosk.confirmed} check={ramp(f, 252, 16)} />
      </div>

      <OrderToken x={tokenX} y={tokenY} scale={tokenAppear * (1 - fly * 0.3)} opacity={tokenAppear} />
    </AbsoluteFill>
  );
};
