// Fonts are bundled in public/assets/fonts (from @fontsource, OFL licence) so renders work offline.
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const load = (family: string, file: string, weights: number[]) =>
  weights.forEach((w) =>
    loadFont({ family, url: staticFile(`assets/fonts/${file}-${w}-normal.woff2`), weight: String(w) }),
  );

load("Montserrat", "montserrat-latin", [600, 700, 800]);
load("Inter", "inter-latin", [400, 500, 600, 700]);
load("Noto Sans Arabic", "noto-sans-arabic-arabic", [500, 700, 800]);

loadFont({ family: "Permanent Marker", url: staticFile("assets/fonts/permanent-marker-latin-400-normal.woff2"), weight: "400" });
export const marker = "'Permanent Marker', cursive";
export const montserrat = "Montserrat, sans-serif";
export const inter = "Inter, 'Noto Color Emoji', sans-serif";
export const arabic = "'Noto Sans Arabic', Inter, sans-serif";
