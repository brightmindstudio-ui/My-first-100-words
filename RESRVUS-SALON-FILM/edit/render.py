"""Render the 9:16 cut from the EDL.  python3 render.py <clips_dir> <work_dir> [--midframes]
Clips dir must contain c01.mp4..c10.mp4. Output: <work_dir>/cut.mp4 (+ shot list JSON)."""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edl import SCENES
CL, WK = sys.argv[1], sys.argv[2]; os.makedirs(WK, exist_ok=True)
MID = '--midframes' in sys.argv
WIDE = '--wide' in sys.argv
W, H, FPS = (1920, 1080, 30) if WIDE else (1080, 1920, 30)

def vf(cx0, cx1, z, dur):
    if WIDE:  # full 16:9 frame; zoom only to remove letterbox bars
        return (f"scale=1920:1080:flags=lanczos,crop={1920/z:.2f}:{1080/z:.2f},scale=1920:1080:flags=lanczos,fps={FPS},setsar=1,"
                f"eq=contrast=1.05:saturation=1.06,colorbalance=rm=0.02:bh=-0.02")
    cw, ch = 607.5 / z, 1080 / z
    x = f"min(max({cx0}+({cx1}-{cx0})*t/{dur}-{cw/2},0),1920-{cw})"
    return (f"scale=1920:1080:flags=lanczos,crop={cw:.2f}:{ch:.2f}:'{x}':{(1080-ch)/2:.2f},"
            f"scale={W}:{H}:flags=lanczos,fps={FPS},setsar=1,"
            f"eq=contrast=1.05:saturation=1.06,colorbalance=rm=0.02:bh=-0.02")

segs, t = [], 0.0
for si, (name, shots) in enumerate(SCENES):
    for k, (c, a, b, cx0, cx1, z) in enumerate(shots):
        dur = b - a; out = os.path.join(WK, f'seg_{si}_{k}.mp4')
        if MID:
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(a + dur / 2), '-i', f'{CL}/{c}.mp4',
                            '-frames:v', '1', '-vf', vf(cx0, cx0, z, 1).replace('fps=30,', ''), os.path.join(WK, f'mid_{si}_{k}.png')], check=True)
            continue
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{dur:.3f}', '-i', f'{CL}/{c}.mp4',
                        '-vf', vf(cx0, cx1, z, dur),
                        '-af', f'aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.012,afade=t=out:st={dur-0.025:.3f}:d=0.025',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
                        '-c:a', 'pcm_s16le', '-t', f'{dur:.3f}', out.replace('.mp4', '.mkv')], check=True)
        segs.append(dict(scene=name, clip=c, src_in=a, src_out=b, start=round(t, 3), dur=round(dur, 3), file=out.replace('.mp4', '.mkv')))
        t += dur
if not MID:
    with open(os.path.join(WK, 'list.txt'), 'w') as f:
        for s in segs: f.write(f"file '{s['file']}'\n")
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(WK, 'list.txt'),
                    '-c', 'copy', os.path.join(WK, 'cut.mkv')], check=True)
    json.dump(segs, open(os.path.join(WK, 'shots.json'), 'w'), indent=1)
    print('cut length', round(t, 2))
