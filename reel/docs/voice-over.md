# Voice-over (Darija)

The recording in use is `voice/recording.wav` (31.7 s). `npm run voice` removes its pauses, speeds it up by 1.15 without
changing the pitch, and writes `public/audio/voiceover.wav`. The picture is re-timed to it with `sync` in `src/timeline.json`.

| Time | On screen | Says |
|---|---|---|
| 0:00 – 0:02.7 | Hook | مازال ما وجدتيش la Caisse enregistreuse ديالك؟ قبل ما يسالي العام، |
| 0:02.7 – 0:04.9 | Logo | Caisse Pro Maroc جابت ليك باكات واجدين للخدمة. |
| 0:04.9 – 0:07.2 | Packs 1–3 | باك الطابليت، باك التاكتيل، باك بالسكانر. |
| 0:07.3 – 0:08.4 | Pack 4 | اختار اللي مناسب ليك. |
| 0:08.4 – 0:10.2 | Assembly | كلشي فبلاصة وحدة، باش تخدم بسهولة. |
| 0:10.3 – 0:12.2 | Close-ups | سهلة، منظمة، وواجدة باش تبدا. |
| 0:12.2 – 0:15.9 | Shop types | عند قهوة، مطعم، بوتيك ولا ميني ماركت؟ كاين الحل ديالك. |
| 0:15.9 – 0:17.9 | Calendar, days left | عرض نهاية العام بقاو ليه غير تمن أيام. |
| 0:17.9 – 0:24.8 | End card | ماتخليش العرض يفوتك، تواصل معانا دابا ف Caisse Pro Maroc point com ولا ف واتساب 06 60 29 23 16. |

"تمن أيام" is correct for a reel posted on 23 December 2026. If you post on another day, change that sentence in the recording and render with `npm run render -- --date=YYYY-MM-DD`. A sentence that stays valid until the end: عرض نهاية العام كيسالي نهار واحد وتلاتين دجنبر.
