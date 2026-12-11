// Darija subtitles (short versions of the voice-over lines).
// Times are in seconds of the ORIGINAL voice-over file (voiceover.wav), aligned on its pauses;
// they are mapped automatically onto the tightened 1.2x version.
export type Sub = { from: number; to: number; text: string };
export const SUBTITLES: Sub[] = [
  // Hook
  { from: 0.05, to: 4.85, text: "شنو كيوقع منين كيدخل الكليان للمطعم؟" },
  { from: 5.39, to: 6.9, text: "وكيقرر يدير commande؟" },
  { from: 7.41, to: 9.41, text: "واش كلشي يقدر يكون منظم؟" },
  // Borne
  { from: 10.14, to: 12.17, text: "Borne de Commande Tactile" },
  { from: 12.57, to: 19.68, text: "الكليان كيختار وكيأكد الطلب بسهولة" },
  { from: 20.34, to: 25.08, text: "تجربة بسيطة وواضحة" },
  // Caisse
  { from: 25.84, to: 27.99, text: "من بعد… Caisse Tactile" },
  { from: 28.53, to: 30.76, text: "الـ commande كتظهر عند الكاشي" },
  { from: 31.28, to: 36.64, text: "تتبع الطلب والـ encaissement بسهولة" },
  // KDS
  { from: 37.9, to: 40.16, text: "وفالمطبخ… شاشة KDS" },
  { from: 40.54, to: 45.3, text: "الفريق كيتابع الطلبات وحالتها" },
  { from: 45.7, to: 47.05, text: "شنو يتحضر وشنو باقي" },
  // Ecosystem
  { from: 47.97, to: 51.86, text: "Borne · Caisse · Écran KDS" },
  { from: 52.45, to: 57.3, text: "ثلاثة حلول فـ écosystème واحد" },
  // Brand
  { from: 57.94, to: 61.29, text: "Caisse Pro Maroc" },
  { from: 61.6, to: 65.1, text: "حلول ذكية للمطاعم والكافيهات" },
];
