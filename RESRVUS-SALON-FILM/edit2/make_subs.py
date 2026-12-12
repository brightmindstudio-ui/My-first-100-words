"""GTA-style subtitles: big bold Cairo, #FFD700, thick black outline + drop shadow.
python3 make_subs.py wide|tall <out.ass>"""
import sys, json, os
tall = sys.argv[1] == 'tall'
L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline.json'), encoding='utf-8'))['lines']
def ts(t): return f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
W, H, fs, mv, ml, ol = (1080, 1920, 64, 400, 70, 4.5) if tall else (1920, 1080, 66, 70, 180, 4.5)
with open(sys.argv[2], 'w', encoding='utf-8') as f:
    f.write(f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: GTA,Cairo,{fs},&H0000D7FF,&H0000D7FF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,{ol},2.5,2,{ml},{ml},{mv},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""")
    for l in L:
        f.write(f"Dialogue: 0,{ts(l['start']-0.08)},{ts(l['start']+l['dur']+0.3)},GTA,,0,0,0,,‫{l['text']}‬\n")
print(len(L), 'lines')
