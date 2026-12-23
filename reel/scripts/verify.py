#!/usr/bin/env python3
"""Checks the exported MP4: stream specs, exact duration, isolated glitch frames, readable prices (OCR), still ending.
Usage: verify.py [file.mp4] [second-render.mp4]   (the second file, if given, is compared frame by frame)"""
import json, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np

ROOT = Path(__file__).resolve().parent.parent
f = sys.argv[1] if len(sys.argv) > 1 else str(ROOT / "out/caisse-pro-maroc-reel-2026.mp4")
SEC = 15 if "iphone" in Path(f).name else 25; EVERY = 3 if SEC == 15 else 6      # expected length, OCR sampling step
bad = []
def ok(name, cond, info=""):
    print(("PASS " if cond else "FAIL ") + name, info); bad.append(name) if not cond else None

p = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", f]))
v = next(s for s in p["streams"] if s["codec_type"] == "video"); a = next((s for s in p["streams"] if s["codec_type"] == "audio"), None)
ok("video h264 1080x1920 yuv420p", (v["codec_name"], v["width"], v["height"], v["pix_fmt"]) == ("h264", 1080, 1920, "yuv420p"))
ok(f"30 fps, {SEC * 30} frames, {SEC}.000 s", v["r_frame_rate"] == "30/1" and int(v["nb_read_frames"]) == SEC * 30 and abs(float(v["duration"]) - SEC) < 1e-3, v["duration"])
ok("container duration", abs(float(p["format"]["duration"]) - SEC) < .03, f'{p["format"]["duration"]} s, {int(p["format"]["bit_rate"]) / 1e6:.1f} Mbit/s')
if a: ok("audio aac", a["codec_name"] == "aac", f'{a["sample_rate"]} Hz')

def small(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-vf", "scale=180:320", "-pix_fmt", "gray", "-f", "rawvideo", "-"])
    return np.frombuffer(raw, np.uint8).reshape(-1, 320, 180).astype(np.float32)
A = small(f)
# a glitch frame differs from both neighbours while the neighbours agree with each other
# Fast receipt-paper wipes can look like that too, so a frame must stand out both as is and blurred over 40 rows.
def isolated(X):
    n1, n2 = np.abs(X[1:-1] - X[:-2]).mean((1, 2)), np.abs(X[1:-1] - X[2:]).mean((1, 2)); nn = np.abs(X[2:] - X[:-2]).mean((1, 2))
    return {i + 1 for i in range(len(nn)) if min(n1[i], n2[i]) > 2.5 and nn[i] < .8 * min(n1[i], n2[i])}
def glitches(X):
    c = np.cumsum(np.pad(X, ((0, 0), (1, 0), (0, 0))), 1)
    return sorted(isolated(X) & isolated((c[:, 40:] - c[:, :-40]) / 40))
B = A.copy(); B[205, 60:] = 245          # planted fault: a frame whose products failed to draw
SHAKE = range(9, 26) if SEC == 15 else ()      # the first notification buzzes left and right here on purpose (alarm in src/iphone/Glass.tsx)
g = [i for i in glitches(A) if i not in SHAKE]
if SHAKE: print("  not judged, intentional shake:", [i for i in glitches(A) if i in SHAKE])
ok("glitch control: the same test does see a planted fault", 205 in glitches(B))
ok("no isolated glitch frames", not g, g)
ok("last 10 frames are still", np.abs(A[-10:] - A[-1]).max(0).mean() < .4)
if len(sys.argv) > 2:
    d = np.abs(A - small(sys.argv[2])).mean((1, 2)); x = d - np.median(d); ok("two renders match (no frame stands out)", x.max() < 2.5, f"largest deviation {x.max():.2f}/255 at frame {x.argmax()}")

if shutil.which("tesseract"):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"select='not(mod(n,{EVERY}))'", "-vsync", "0", "-q:v", "2", f"{t}/%04d.jpg"], check=True)
        def ocr(x):
            s = subprocess.run(["tesseract", str(x), "-", "--psm", "11", "-l", "eng"], capture_output=True, text=True, env={"OMP_THREAD_LIMIT": "1", "PATH": "/usr/bin:/bin"}).stdout
            s = re.sub(r"(?i)page?\s*1\s*[/1l|]\s*2|\b112\b", "", s)   # pager "Page 1 / 2" on the IMG_7876 screen
            s = re.sub(r"31\s*/\s*12\s*/\s*2026|\b2026\b|\+?212\s*660\s*29\s*23\s*16", "", s)
            return (int(x.stem) - 1) * EVERY, re.findall(r"\b\d+[.,]\d{2}\b|\bDHS?\b|\bMAD\b|\b\d{4,5}\b|\d{2,}\s*%", s)
        with ThreadPoolExecutor(4) as ex: hits = [h for h in ex.map(ocr, sorted(Path(t).glob("*.jpg"))) if h[1]]
    def again(n):   # one-off misreads of JPEG noise do not repeat on a lossless, enlarged copy of the same frame
        with tempfile.TemporaryDirectory() as t:
            x = Path(t) / f"{n // EVERY + 1:04d}.png"
            subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"select='eq(n,{n})',scale=1620:-1", "-vsync", "0", "-frames:v", "1", str(x)], check=True)
            return ocr(x)[1]
    for h in hits: print("  re-reading", h)
    hits = [(n, r) for n, _ in hits if (r := again(n))]
    ctl = subprocess.run(["tesseract", str(ROOT / "public/reel-assets/source/IMG_7875.WEBP"), "-", "--psm", "11"], capture_output=True, text=True).stdout
    ok("OCR control: the same test does see the price on the original creative", re.search(r"6400|\bDH\b", ctl) is not None)
    ok(f"OCR: no price or currency ({len(range(0, SEC * 30, EVERY))} frames)", not hits, hits)
else: print("SKIP OCR (tesseract not installed)")
sys.exit(1 if bad else 0)
