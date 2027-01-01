(function (root) {
  const C = {
    fps: 30,
    bpm: 119,    // tempo of the song: change it and every cut moves
    offset: 0,   // seconds before the first beat of the segment
    beats: 42,   // length of the film in beats
    // [song beat, step of the film]: the word flashes run at double speed, the rest gets time to be read
    map: [[0, 0], [8, 4], [12, 8], [36, 20], [44, 28]],
    formats: { vertical: { width: 1080, height: 1920 }, square: { width: 1080, height: 1080 } },
    colors: { black: '#07090f', blue: '#015cbb', green: '#62d391', light: '#f6f7f9', ink: '#10131a', sky: '#8cc0f7' },
  };
  const conv = (i, o) => x => { const M = C.map; let k = 0; while (k < M.length - 2 && x >= M[k + 1][i]) k++; return M[k][o] + (x - M[k][i]) * (M[k + 1][o] - M[k][o]) / (M[k + 1][i] - M[k][i]); };
  C.toStep = conv(0, 1); C.toBeat = conv(1, 0);
  if (typeof module !== 'undefined') module.exports = C; else root.CONFIG = C;
})(this);
