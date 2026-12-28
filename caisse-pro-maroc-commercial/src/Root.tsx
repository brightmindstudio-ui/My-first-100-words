import { Ticket, TICKET_FPS, TICKET_SECONDS } from "./promo/Ticket";
import { Promo, PROMO_FPS, PROMO_SECONDS } from "./promo/Promo";
import React from "react";
import { Composition, Still } from "remotion";
import { Thumbnail } from "./Thumbnail";
import { DayVideo } from "./day/DayVideo";
import { DAY_TOTAL } from "./day/timeline";
import { CaisseProCommercial } from "./Video";
import { FPS, TOTAL_FRAMES } from "./data/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Instagram Reels / TikTok */}
    <Composition id="PromoTicket" component={Ticket} durationInFrames={TICKET_FPS * TICKET_SECONDS} fps={TICKET_FPS} width={1080} height={1920} />
    <Composition id="PromoFinAnnee" component={Promo} durationInFrames={PROMO_FPS * PROMO_SECONDS} fps={PROMO_FPS} width={1080} height={1920} />
    <Composition id="CaisseProMaroc" component={CaisseProCommercial} durationInFrames={TOTAL_FRAMES} fps={FPS}
      width={1080} height={1920} defaultProps={{ landscape: false }} />
    {/* YouTube 16:9 */}
    <Composition id="CaisseProMarocYouTube" component={CaisseProCommercial} durationInFrames={TOTAL_FRAMES} fps={FPS}
      width={1920} height={1080} defaultProps={{ landscape: true }} />
    {/* Video 2: "23:30… وكلشي مرتاح" */}
    <Composition id="JourneeVertical" component={DayVideo} durationInFrames={DAY_TOTAL} fps={FPS}
      width={1080} height={1920} defaultProps={{ landscape: false }} />
    {/* YouTube thumbnail */}
    <Still id="YouTubeThumbnail" component={Thumbnail} width={1280} height={720} />
  </>
);
