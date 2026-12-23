import { interpolate } from "remotion";
import { COLORS, COPY, PACK_01_IMAGE, PACK_02_IMAGE, PACK_03_IMAGE, PACK_03_IS_DUPLICATE, PACK_04_IMAGE } from "../config";
import { Abs, INOUT, Kinetic, Product, Receipt, Studio, glide, pop, tw } from "../lib";

const CY = 880, CH = 1060, CW = 900, STEP = 1120;
export const REST = { cx: 540, cy: 965, width: 900 };

const Card: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 540 - CW / 2, top: CY - CH / 2, width: CW, height: CH, borderRadius: 64, background: "linear-gradient(170deg,#ffffff,#f7f9fb)", boxShadow: "0 40px 90px rgba(24,36,62,.13), 0 4px 14px rgba(24,36,62,.06)", ...style }}>{children}</div>
);
const Label: React.FC<{ i: number; l: number; at: number; out: number }> = ({ i, l, at, out }) => (
  <>
    <Kinetic text={COPY.packs[i].title} f={l} at={at} out={out} y={CY - CH / 2 + 36} size={92} stagger={2} />
    {COPY.packs[i].parts ? <Kinetic text={COPY.packs[i].parts} f={l} at={at + 3} out={out} y={CY - CH / 2 + 164} size={48} weight={600} color={COLORS.mute} stagger={1} /> : null}
  </>
);

/** 126-270 (l = 0-144): four beats of 36 frames. */
export const Carousel: React.FC<{ l: number }> = ({ l }) => {
  const step = glide(l, 33, 210);
  const vel = step - glide(l - 1, 33, 210);
  const flip = 180 * tw(l, 68, 82, 0, 1, INOUT);
  const wipe = tw(l, 99, 117, 0, 1, INOUT);
  const paperTop = interpolate(wipe, [0, 1], [2000, -1150]), PH = 1000;
  const cut = paperTop + PH / 2;
  const grow = tw(l, 132, 146, 0, 1, INOUT);

  const beat = (i: number, id: string, pos: number, start: number) => {
    const off = pos * STEP, near = Math.min(1, Math.abs(pos));
    const k = l - start;
    if (Math.abs(pos) > 1.5) return null;
    return (
      <div key={id} style={{ position: "absolute", inset: 0, transform: `translateY(${off}px) perspective(2000px) rotateX(${Math.max(-16, Math.min(16, vel * 95))}deg) scale(${1 - near * 0.07})`, transformOrigin: `540px ${CY}px`}}>
        {/* blur lives inside the 3D wrapper: filter + perspective on one node races in headless Chrome */}
        <div style={{ position: "absolute", inset: 0, filter: near > 0.02 ? `blur(${near * 5}px)` : undefined, opacity: 1 - near * 0.35 }}>
        <Card />
        <Product id={id} cx={540} cy={REST.cy + pos * 90} width={REST.width} lift={20 * pop(k, 2, 120, 15) * (1 - near)} sweep={(k - 5) / 22} />
        {near < 0.6 ? <Label i={i} l={l} at={start - 3} out={999} /> : null}
        </div>
      </div>
    );
  };

  const before = (
    <>
      {beat(0, PACK_01_IMAGE, -step, 0)}
      <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: `540px ${CY}px` }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 - 0.07 * Math.sin((flip * Math.PI) / 180)}) rotateY(${flip < 90 ? flip : flip - 180}deg)`, transformOrigin: `540px ${CY}px` }}>
          {flip < 90 ? beat(1, PACK_02_IMAGE, 1 - step, 36) : (
            <>
              <Card style={{ overflow: "hidden" }}>
                <div style={{ position: "absolute", left: -90, top: -CY + CH / 2, width: 1080, height: 1920 }}>
                  <Product
                    id={PACK_03_IS_DUPLICATE ? PACK_02_IMAGE : PACK_03_IMAGE}
                    cx={PACK_03_IS_DUPLICATE ? tw(l, 74, 114, 610, 250, INOUT) : 540}
                    cy={PACK_03_IS_DUPLICATE ? 810 : REST.cy}
                    width={PACK_03_IS_DUPLICATE ? 1560 + (l - 72) * 1.6 : REST.width}
                    sweep={(l - 78) / 24}
                  />
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 270, background: "linear-gradient(180deg,#fff 60%,rgba(255,255,255,0))" }} />
              </Card>
              <Label i={2} l={l} at={76} out={999} />
            </>
          )}
        </div>
      </div>
      {beat(3, PACK_04_IMAGE, 2 - step, 108)}
    </>
  );
  const k4 = l - 108;
  const after = (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + grow * 1.5})`, transformOrigin: `540px ${CY}px`, opacity: 1 - tw(l, 140, 147) }}><Card /></div>
      <Product id={PACK_04_IMAGE} {...REST} lift={20 * pop(k4, 0, 120, 15) * (1 - grow)} sweep={(k4 - 3) / 22} />
      <Label i={3} l={l} at={105} out={136} />
    </>
  );
  return (
    <Abs style={{ overflow: "hidden" }}>
      <Studio />
      {/* the stack fades out under the logo zone */}
      <Abs style={{ maskImage: `linear-gradient(180deg, rgba(0,0,0,${grow}) 285px, #000 348px)` }}>
      {wipe < 1 ? <Abs style={{ clipPath: wipe > 0 ? `inset(0 0 ${Math.max(0, 1920 - cut)}px 0)` : undefined }}>{before}</Abs> : null}
      {wipe > 0 ? <Abs style={{ clipPath: `inset(${Math.max(0, cut)}px 0 0 0)` }}>{after}</Abs> : null}
      </Abs>
      {wipe > 0 && wipe < 1 ? <Receipt x={-30} y={paperTop} w={1140} h={PH} bottom tooth={58} /> : null}
    </Abs>
  );
};
