// On-screen copy. No prices, no specs: only what the official product page states
// (self-order kiosk, touchscreen register, kitchen display KDS, all connected).
export const COPY = {
  hook: {
    notification: "Nouvelle commande reçue",
    question: "شنو كيوقع من بعد ما الكليان يدير",
    questionWord: "commande",
  },
  kiosk: {
    index: "01",
    label: "Borne self-order",
    title: "Le client commande.",
    items: [
      { emoji: "🍔", name: "Burger" },
      { emoji: "🍟", name: "Frites" },
    ],
    cta: "Valider la commande",
    confirmed: "Commande confirmée",
  },
  pos: {
    index: "02",
    label: "Caisse tactile",
    title: "La caisse la reçoit.",
    ticket: "Commande #1024",
    received: "Reçue en caisse",
  },
  kds: {
    index: "03",
    label: "Écran cuisine KDS",
    title: "La cuisine prépare.",
    status1: "En préparation",
    status2: "Prête",
  },
  ecosystem: {
    title1: "Une commande.",
    title2: "Trois destinations.",
    nodes: ["Borne", "Caisse", "Cuisine"],
  },
  brand: {
    tagline1: "Votre restaurant.",
    tagline2: "Tout connecté.",
    pack: "Borne self-order · Caisse tactile · Écran KDS",
  },
};
