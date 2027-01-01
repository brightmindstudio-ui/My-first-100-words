(function (root) {
  const C = {
    fps: 30, duration: 12,
    // 120 BPM grid: every event falls on a half second
    events: { midnight: 2, seven: 3, month: 5.5, fill: 6.5, merge: 8.9, logo: 9.5 },
    copy: { last: 'One last minute.', hello: 'Hello, 2027.', full: 'A new year. A full agenda.', happy: 'Happy New Year.', brand: 'Resrvus.', month: 'January 2027', toast: ['New booking', '1 January at 00:01'] },
    colors: { night: '#0a1428', blue: '#015cbb', green: '#62d391', ink: '#17345f', graphite: '#1b1d21', light: '#f6f7f9' },
    // example numbers, one per day of January
    counts: [8, 11, 7, 12, 9, 13, 10, 14, 15, 8, 11, 12, 10, 13, 12, 15, 9, 10, 12, 11, 14, 13, 15, 8, 12, 10, 13, 11, 14, 15, 9],
    formats: {
      square: { width: 1080, height: 1080, tile: 58, gap: 8, dgap: 42, rows: 1, cy: 560, clock: { y: 268, size: 84 }, cap1: { y: 850, size: 70 }, cap2: { y: 104, size: 68 }, card: { x: 60, y: 186, w: 960, h: 834, head: 144, week: 40 }, logo: { cy: 400, size: 330 }, happy: 108 },
      vertical: { width: 1080, height: 1920, tile: 88, gap: 10, dgap: 64, rows: 2, cy: 1010, clock: { y: 292, size: 76 }, cap1: { y: 404, size: 76 }, cap2: { y: 366, size: 74 }, card: { x: 60, y: 470, w: 960, h: 1050, head: 160, week: 50 }, logo: { cy: 800, size: 380 }, happy: 116 },
    },
  };
  if (typeof module !== 'undefined') module.exports = C; else root.CONFIG = C;
})(this);
