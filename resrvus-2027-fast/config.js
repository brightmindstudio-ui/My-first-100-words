(function (root) {
  const C = {
    fps: 30,
    bpm: 147,    // measured from the song segment: claps every 4 beats, from beat 1 (0.45 s)
    offset: 0.042, // seconds before beat 0 of the segment
    beats: 46.85, // length of the film in beats (19.17 s, the length of the segment)
    eyeLead: 2,  // the 3D opening starts this many frames in, so its moves fall on the drums
    // [song beat, step of the film]. Claps are beats 5, 9, 13, 17 ... 45; kicks land on 7, 11, 19, 24, 26, 27, 35, 40, 43
    map: [[-.103, 0], [4.75, 2], [5.35, 2.3], [7, 2.5], [8.1, 2.7], [9, 3], [33, 15], [37, 16], [49, 22]],
    formats: { vertical: { width: 1080, height: 1920 }, square: { width: 1080, height: 1080 } },
    colors: { black: '#07090f', blue: '#015cbb', green: '#62d391', light: '#f6f7f9', ink: '#10131a', sky: '#8cc0f7' },
  };
  const conv = (i, o) => x => { const M = C.map; let k = 0; while (k < M.length - 2 && x >= M[k + 1][i]) k++; return M[k][o] + (x - M[k][i]) * (M[k + 1][o] - M[k][o]) / (M[k + 1][i] - M[k][i]); };
  C.toStep = conv(0, 1); C.toBeat = conv(1, 0);
  if (typeof module !== 'undefined') module.exports = C; else root.CONFIG = C;
})(this);
