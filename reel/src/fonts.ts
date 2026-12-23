import { continueRender, delayRender, staticFile } from "remotion";

const faces: [string, string, string][] = [
  ["Plex Arabic", "ibm-plex-sans-arabic-arabic-600-normal.woff2", "600"],
  ["Plex Arabic", "ibm-plex-sans-arabic-arabic-700-normal.woff2", "700"],
  ["Jakarta", "plus-jakarta-sans-latin-700-normal.woff2", "700"],
  ["Jakarta", "plus-jakarta-sans-latin-800-normal.woff2", "800"],
];
if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    faces.map(async ([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile("fonts/" + file)})`, { weight });
      document.fonts.add(await f.load());
    }),
  ).then(() => continueRender(handle));
}
export const AR = "'Plex Arabic', Jakarta, sans-serif";
export const LAT = "Jakarta, sans-serif";
