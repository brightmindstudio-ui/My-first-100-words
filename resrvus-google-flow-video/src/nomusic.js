// Copies of the finished films without the music: picture untouched, only the interface sounds remain.
const { execFileSync } = require('child_process'), path = require('path'), C = require('../config.js');
for (const f of Object.keys(C.formats)) {
  const p = `${C.output.final}/resrvus-google-flow-${f}`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', p + '.mp4', '-i', C.audio.sfx, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(C.duration), '-movflags', '+faststart', p + '-no-music.mp4'], { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
}
