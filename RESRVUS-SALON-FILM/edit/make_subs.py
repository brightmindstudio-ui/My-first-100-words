"""Build movie-style Darija subtitles (ASS) from edit/subtitles.json.
Style per brief: Arabic script, bright yellow #FFD700, thin black outline, small clean font,
centred, lower-centre above the Reels UI safe zone, max 2 lines.
Entries with empty text are skipped. python3 make_subs.py <subtitles.json> <out.ass>"""
import sys, json
src, out = sys.argv[1], sys.argv[2]
items = [x for x in json.load(open(src, encoding='utf-8')) if x.get('text', '').strip()]
def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'
hdr = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Darija,Cairo SemiBold,50,&H0000D7FF,&H0000D7FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,2.6,1,2,110,110,380,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open(out, 'w', encoding='utf-8') as f:
    f.write(hdr)
    for x in items:
        txt = x['text'].strip().replace('\n', '\\N')
        # RLE mark keeps punctuation on the correct side in right-to-left lines
        f.write(f"Dialogue: 0,{ts(x['start'])},{ts(x['end'])},Darija,,0,0,0,,‫{txt}‬\n")
print('subtitle lines:', len(items))
