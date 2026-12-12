"""Darija subtitles (ASS) from timeline.json: Arabic script, yellow #FFD700, thin black outline.
Wide: in the bottom letterbox bar. Tall: lower-centre above the Reels UI safe zone.
python3 make_subs.py wide|tall <out.ass>"""
import sys, json, os
tall = sys.argv[1] == 'tall'
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline.json'), encoding='utf-8'))['lines']
def ts(t): return f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
W, H, fs, mv, ml = (1080, 1920, 50, 380, 110) if tall else (1920, 1080, 46, 20, 200)
hdr = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Darija,Cairo SemiBold,{fs},&H0000D7FF,&H0000D7FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,2.6,1,2,{ml},{ml},{mv},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open(sys.argv[2], 'w', encoding='utf-8') as f:
    f.write(hdr)
    for l in L:
        f.write(f"Dialogue: 0,{ts(l['start']-0.05)},{ts(l['start']+l['dur']+0.25)},Darija,,0,0,0,,‫{l['text']}‬\n")
print(len(L), 'lines')
