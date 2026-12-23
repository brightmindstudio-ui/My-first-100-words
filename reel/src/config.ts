import assets from "./generated/assets.json";

/** Everything you are likely to edit lives here. */
export const PACK_01_IMAGE = "IMG_7878";
export const PACK_02_IMAGE = "IMG_7876";
export const PACK_03_IMAGE = "IMG_7876_01"; // byte-identical to IMG_7876 today, see README
export const PACK_04_IMAGE = "IMG_7875";

export const COLORS = {
  bg: "#f5f6f8",
  card: "#ffffff",
  ink: "#0b2a5b", // dark navy of the creatives; no black text anywhere
  mute: "#48608a",
  blue: assets.colors.blue, // sampled from the logo
  green: "#4fa52a", // logo green, deepened so white text stays readable
  red: "#e3030e", // promo red of the creatives, only for the days-left number
  greenLight: assets.colors.green,
};

export const COPY = {
  hook1: "مازال ما وجدتيش",
  hook2: "la Caisse enregistreuse", // Latin line, set left-to-right
  hook3: "ديالك؟",
  hookAccent: "قبل ما يسالي العام",
  tagline: "باكات واجدين للخلاص",
  packs: [
    { title: "باك الطابليت", parts: "طابليت + طابعة + درج النقود" },
    { title: "باك الشاشة التاكتيل", parts: "شاشة + طابعة + درج النقود" },
    { title: "واجد للخدمة", parts: "" },
    { title: "باك تاكتيل بلا خيوط", parts: "شاشة + طابعة + درج النقود" },
  ],
  assembly1: "كلشي فبلاصة وحدة",
  assembly2: "باش تخدم بسهولة",
  macro: ["سهلة.", "منظمة.", "واجدة."],
  macroEnd: "واجدة باش تبدا",
  useTitle1: "المهم هو تلقى",
  useTitle2: "الحل اللي مناسب ليك",
  useCases: ["قهوة", "مطعم", "بوتيك", "ميني ماركت"],
  offer1: "عرض نهاية العام",
  offer2: "كيسالي نهار",
  offerDate: "31/12/2026",
  leftLead: "بقاو غير", // followed by daysLeft()
  cta1: "ماتخليش العرض يفوتك",
  cta2: "تواصل معانا دابا",
  website: "caissepromaroc.com",
  phone: "+212 660 29 23 16",
};

/** Day the reel is posted. The countdown to OFFER_END is computed from it; override per render with --date=YYYY-MM-DD. */
export const PUBLISH_DATE = "2026-12-23";
export const OFFER_END = "2026-12-31";
export const daysLeft = (publishDate: string) => {
  const n = Math.round((Date.parse(OFFER_END) - Date.parse(publishDate)) / 86400000);
  if (!(n >= 0)) throw new Error(`Invalid publish date ${publishDate}: the offer ends on ${OFFER_END}`);
  if (n === 0) return { lead: "اليوم", value: "آخر نهار" };
  if (n === 1) return { lead: COPY.leftLead, value: "نهار واحد" };
  if (n === 2) return { lead: COPY.leftLead, value: "يومين" };
  return { lead: COPY.leftLead, value: `${n} ${n <= 10 ? "أيام" : "يوم"}` };
};

const packs = assets.packs as Record<string, { canvas: number[]; full: Layer }>;
export type Layer = { src: string; x: number; y: number; w: number; h: number };
const h = assets.hashes as Record<string, { md5: string }>;
export const PACK_03_IS_DUPLICATE = h.PACK_03.md5 === h.PACK_02.md5;
export const pack = (id: string) => packs[id] ?? packs[id.replace("_01", "")];
export const LINEUP = PACK_03_IS_DUPLICATE
  ? [PACK_02_IMAGE, PACK_01_IMAGE, PACK_04_IMAGE]
  : [PACK_01_IMAGE, PACK_02_IMAGE, PACK_03_IMAGE, PACK_04_IMAGE];
export { assets };
