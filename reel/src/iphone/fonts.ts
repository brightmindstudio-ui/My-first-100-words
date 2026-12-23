import { continueRender, delayRender, staticFile } from "remotion";
import "../fonts"; // Arabic + brand Latin

const faces: [string, string, string][] = [
  ["Google Sans", "google-sans-latin-400-normal.woff2", "400"], ["Google Sans", "google-sans-latin-500-normal.woff2", "500"],
  ["Lato", "lato-latin-400-normal.woff2", "400"], ["Lato", "lato-latin-700-normal.woff2", "700"],
  ["Inter", "inter-latin-400-normal.woff2", "400"], ["Inter", "inter-latin-500-normal.woff2", "500"], ["Inter", "inter-latin-600-normal.woff2", "600"],
];
if (typeof document !== "undefined") {
  const h = delayRender("ui fonts");
  Promise.all(faces.map(async ([n, file, weight]) => document.fonts.add(await new FontFace(n, `url(${staticFile("fonts/" + file)})`, { weight }).load()))).then(() => continueRender(h));
}
export { AR, LAT } from "../fonts";
export const IOS = "Inter, sans-serif", GOOGLE = "'Google Sans', sans-serif", SITE = "Lato, sans-serif";
