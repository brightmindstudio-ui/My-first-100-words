"""Rendered hand poses (scripts/iphone_hand.py) -> aligned webp layers + contact shadow. Usage: iphone_hand_layers.py <render dir>"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
R = Path(__file__).resolve().parent.parent; S = Path(sys.argv[1]); t0 = None
for k in range(4):
    a = np.array(Image.open(S / f"k{k}.png")).astype(np.float32); tip = json.loads((S / f"k{k}.json").read_text())["tip"]; t0 = t0 or tip
    M = np.float32([[1, 0, t0[0] - tip[0]], [0, 1, t0[1] - tip[1]]]); a = cv2.warpAffine(a, M, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC)
    c = np.clip(a[..., :3] / 255, 0, 1); c = np.clip(c ** .84 * np.float32([1.05, 1.0, .985]), 0, 1); al = np.clip(a[..., 3], 0, 255)   # match the window light of the photo
    Image.fromarray(np.dstack([c * 255, al]).astype(np.uint8)).save(R / f"public/iphone/hand_{k}.webp", quality=93)
    if k == 1:
        s = cv2.GaussianBlur(al, (0, 0), 22); z = np.zeros((*s.shape, 4), np.uint8); z[..., :3] = (22, 26, 40); z[..., 3] = s; Image.fromarray(z).save(R / "public/iphone/hand_shadow.webp", quality=80)
json.dump({"tip": [round(v, 1) for v in t0]}, open(R / "src/iphone/hand.json", "w"))
