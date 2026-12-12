"""Build the silent v2 film with burned-in subtitles.
python3 build.py wide|tall <clips_dir> <work_dir> <out.mp4> [--mid]"""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edl import SHOTS, END_START, END_FADE, TOTAL
HERE = os.path.dirname(os.path.abspath(__file__))
tall = sys.argv[1] == 'tall'; CL, WK, OUT = sys.argv[2], sys.argv[3], sys.argv[4]; MID = '--mid' in sys.argv
os.makedirs(WK, exist_ok=True)
W, H = (1080, 1920) if tall else (1920, 1080)
GRADE = 'eq=contrast=1.05:saturation=1.06,colorbalance=rm=0.02:bh=-0.02'
def vf(cx0, cx1, z, dur):
    if not tall:
        return f'scale=1920:1080:flags=lanczos,crop={1920/z:.2f}:{1080/z:.2f},scale=1920:1080:flags=lanczos,fps=30,setsar=1,{GRADE}'
    cw, ch = 607.5 / z, 1080 / z
    x = f"min(max({cx0}+({cx1}-{cx0})*t/{dur}-{cw/2},0),1920-{cw})"
    return (f"scale=1920:1080:flags=lanczos,crop={cw:.2f}:{ch:.2f}:'{x}':{(1080-ch)/2:.2f},"
            f"scale={W}:{H}:flags=lanczos,fps=30,setsar=1,{GRADE}")
lst = []
for i, (c, a, b, x0, x1, z) in enumerate(SHOTS):
    d = b - a; o = f'{WK}/s{i:02d}.mkv'
    if MID:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a + d / 2), '-i', f'{CL}/{c}.mp4', '-frames:v', '1',
                        '-vf', vf(x0, x0, z, 1).replace(',fps=30', '') + ',scale=iw/4:ih/4', f'{WK}/mid{i:02d}.png'], check=True); continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', f'{CL}/{c}.mp4', '-an',
                    '-vf', vf(x0, x1, z, d), '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', o], check=True)
    lst.append(o)
if MID: sys.exit()
open(f'{WK}/list.txt', 'w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in lst))
endd = os.path.join(WK, 'end'); os.makedirs(endd, exist_ok=True)
subprocess.run(['python3', os.path.join(HERE, '..', 'edit', 'endcard.py'), os.path.join(HERE, '..', 'assets', 'logo.png'),
                os.path.join(HERE, '..', '..', 'RESRVUS-PS2-FILM', 'assets', 'fonts'), endd, str(round(TOTAL - END_START + END_FADE / 2 + 0.05, 3))] + ([] if tall else ['wide']), check=True)
subprocess.run(['python3', os.path.join(HERE, 'make_subs.py'), 'tall' if tall else 'wide', f'{WK}/subs.ass'], check=True)
fonts = os.path.join(HERE, '..', 'assets', 'fonts')
norm = 'fps=30,format=yuv420p,setsar=1,settb=AVTB,setpts=PTS-STARTPTS'
fc = (f"[0:v]{norm}[a];[1:v]{norm}[b];[a][b]xfade=transition=fade:duration={END_FADE}:offset={END_START - END_FADE / 2:.3f}[x];"
      f"[x]ass={WK}/subs.ass:fontsdir={fonts}[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{WK}/list.txt',
                '-framerate', '30', '-i', f'{endd}/e_%04d.png', '-filter_complex', fc, '-map', '[v]', '-an',
                '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
                '-t', str(TOTAL), OUT], check=True)
print('done', OUT)
