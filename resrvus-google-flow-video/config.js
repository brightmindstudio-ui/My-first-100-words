// Every editable value of the film. Used by Node (render, audio) and by the page (animation).
(function (root) {
  const CONFIG = {
    fps: 30,
    duration: 15,
    formats: {
      square: {
        width: 1080, height: 1080,
        caption: { y: 112, size: 66 },
        browser: { x: 60, y: 206, w: 960, h: 800 },
        phone: { x: 240, y: 206, w: 600, h: 1000 }, // runs past the bottom edge on purpose
        logo: { cy: 460, size: 300 },
      },
      vertical: {
        width: 1080, height: 1920,
        caption: { y: 372, size: 74 },
        browser: { x: 60, y: 480, w: 960, h: 1040 },
        phone: { x: 220, y: 480, w: 640, h: 1040 },
        logo: { cy: 860, size: 340 },
      },
    },
    chromeHeight: 64,
    audio: {
      // Drop your licensed song in assets/audio/ and put its file name here (null = the original track).
      song: null,
      offset: 0, // seconds into the song where the 15-second segment starts
      track: 'assets/audio/resrvus-original-track.wav',
      sfx: 'assets/audio/resrvus-ui-sounds.wav',
      sfxWithSong: 0.5, // level of the interface sounds under a supplied song (0 = off)
    },
    beatmap: 'beatmap.json',
    font: { family: 'Lexend', dir: 'assets/fonts', weights: [400, 500, 600, 700] },
    colors: {
      background: '#f6f7f9', graphite: '#1b1d21', graphite2: '#2a2d33', ink: '#17345f', muted: '#4b6488',
      blue: '#1c6dc0', electric: '#2f8dff', coral: '#ff7a66', logoBlue: '#015cbb', green: '#14804a', greenSoft: '#e8f9f0',
      skySoft: '#e0f1ff', page: '#f5f8fb', line: '#dfe8f2',
    },
    logo: 'assets/logo/resrvus-logo.png',
    logoIconFraction: 0.804, // the icon fills 80.4% of the supplied PNG
    screenshots: {
      today: 'assets/screenshots/today.png', calendar: 'assets/screenshots/calendar.png',
      clients: 'assets/screenshots/clients.png', mySalon: 'assets/screenshots/my-salon.png',
      bookingLink: 'assets/screenshots/booking-link.png', bookingPage: 'assets/screenshots/booking-page.png',
      qr: 'assets/screenshots/crop-qr.png', salonPhoto: 'assets/screenshots/crop-salon.png',
    },
    businessType: 'Salon', // Salon | Restaurant | Hotel
    copy: {
      query: 'online booking for my salon',
      resultTitle: 'Resrvus — Your agenda fills while you work',
      find: 'Find Resrvus.', setup: 'Set up in minutes.', drop: 'Drop in your menu.', ai: 'AI reads the details.',
      live: 'Your booking page is live.', link: 'One link. Every reservation.', built: 'Built for your business.',
      wordmark: 'Resrvus.',
    },
    business: { name: 'Salon Démo', address: '24 boulevard d’Anfa, Casablanca', url: 'resrvus.com/r/salon-demo' },
    services: [
      { name: 'Brushing', duration: '30 min', price: '80 DH' },
      { name: 'Coupe', duration: '45 min', price: '100 DH' },
      { name: 'Manucure', duration: '45 min', price: '120 DH' },
    ],
    booking: { service: 0, day: 'Tomorrow', time: '10:30', name: 'Salma Idrissi', phone: '0600010205', message: 'Salam, bghit n7jez ghdda.' },
    agenda: [
      { time: '10:15', name: 'Hind Jaidi', service: 'Brushing' },
      { time: '11:15', name: 'Amal Rami', service: 'Coupe' },
      { time: '14:15', name: 'Houda Kabbaj', service: 'Coupe' },
      { time: '15:00', name: 'Asmae Chraibi', service: 'Manucure' },
    ],
    agendaCount: 12,
    output: { preview: 'render/preview', final: 'render/final', frames: 'qa/frames' },
    // Story events and their planned second in a 15 s cut. beatmap.js moves each one onto the music.
    events: {
      search: 0.234, click: 1.875, select: 3.281, drop: 5.156, scan: 6.094, rows: 7.5, publish: 8.906,
      share: 9.844, link: 10.547, service: 11.25, slot: 11.719, confirm: 12.422, land: 13.125, logo: 13.828,
    },
  };
  if (typeof module !== 'undefined') module.exports = CONFIG; else root.CONFIG = CONFIG;
})(this);
