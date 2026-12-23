# Voice-over script (Darija)

Record as one WAV (48 kHz, mono or stereo, no music), max 25 s, first word at 0:00.
Save it as `voice/recording.wav`; the README explains how it is cut and placed.
The recording in use says these five lines in 15 s; it is placed at 0:00, 0:05, 0:09.5, 0:18.4 and 0:21.5.
Tone: fast, friendly, like talking to a shop owner you know. Not a radio advert.

| Time | On screen | Say | Pronunciation (Latin letters) |
|---|---|---|---|
| 0:00 – 0:03.8 | Hook, then logo | مازال ما وجدتيش la Caisse enregistreuse ديالك؟ قبل ما يسالي العام، | Mazal ma wjedtich la caisse enregistreuse dyalek? Qbel ma ysali l'3am, |
| 0:04.2 – 0:06.5 | Packs | اختار الباك اللي مناسب ليك. | khtar l'pack lli mnaseb lik. |
| 0:09 – 0:14 | Assembly, details | Caisse Pro Maroc: باكات واجدين للخلاص، باش تبدا بسهولة. | Caisse Pro Maroc: packat wajdin l'lkhlass, bach tebda b'souhoula. |
| 0:18.3 – 0:21.2 | Calendar, days left | عرض نهاية العام بقاو ليه غير 8 أيام. | 3ard nihayat l'3am bqaw lih ghir 8 iyam. |
| 0:21.5 – 0:24.5 | End card | ماتخليش العرض يفوتك — تواصل معانا دابا. | Ma tkhellich l'3ard yfoutek, twasel m3ana daba. |

Leave 0:15 – 0:18 empty: the shop types are on screen there.

"8 أيام" is correct for a reel posted on 23 December 2026. If you post on another day, change the number in the recording and render with `npm run render -- --date=YYYY-MM-DD`. To keep one recording valid until the end, say instead: عرض نهاية العام كيسالي نهار 31 دجنبر. (3ard nihayat l'3am kaysali nhar 31 décembre.)
