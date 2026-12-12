# Production notes

## Architecture

```
assets/textures   original low-res textures (make_textures.py)      ─┐
blender/scripts   ps2lib.py (materials, primitives, render settings)  │
blender/characters character.py: ONE master character builder        ├─► Blender (bpy 5.0.1, EEVEE)
blender/environments barbershop.py: shop + street + lights            │      360×640 PNG frames per scene
blender/scripts   sceneNN_*.py: staging, animation, cameras          ─┘
                                                     │
                           blender/renders/sceneNN/ ─┤
                                                     ▼
remotion/  (or fallback compositor)  ─ upscale 3× nearest + PS2 grade for 3D,
   crisp real app screens for Scene 4, retro UI text, transitions, subtitles, audio
                                                     ▼
output/RESRVUS_PRESS_START_TO_BOOK.mp4  (1080×1920, 30 fps, H.264 + AAC)
```

## Character rig

- An armature has 25 bones (hips, spine, chest, neck, head, shoulders, arms, hands, legs, feet).
- Each low-poly body part is **rigidly bound to one bone**. This is the classic early-PS2 approach: no mesh stretching, crisp silhouettes.
- The face is a 128-px texture **projected onto the front of the head**. There are neutral and smiling variants, so the "smile" beat swaps the texture.
- Rotation convention, verified by a render test: X+ swings a limb **backward**, so arms raise forward with X−. Sitting uses thigh X−90 and shin X+90. Spine X+ leans forward. Head Y+ turns the head to its left.
- Animation is keyframed in Python. Mixamo is unreachable from here and also needs an Adobe login.

## Look

- Internal resolution 360×640, 8 AA samples, point-filtered textures, flat-shaded low-poly meshes.
- The mirror uses a pre-rendered fake reflection, as PS2 games did.
- Post: 3× nearest upscale, +12% contrast, +18% saturation, warm tint, soft vignette.
- Real app footage is composited at full resolution and never pixelated.

## Audio

Everything is original and synthesized in numpy: the startup chime, ambience, snips, phone buzz and ring. The final soundtrack will add an original beat (retro drum machine, bass, pads), a door chime, footsteps, a scan blip, a whoosh, a tape-stop and the brand stinger. No PlayStation or GTA sounds are used.

## Dialogue voice: decision needed

There is no offline text-to-speech here. Options:

1. **You or a friend record the three lines** on a phone. This is the best option and fits the authentic "game cutscene" feel.
2. Use a paid TTS service, but only with your approval.
3. Subtitles only (the current prototype).

## Known limitations of the prototype

- The characters are deliberately simple (PS2 low-poly). The hands are blocks with no fingers.
- The customer's arms are hidden under the cape.
- The mirror reflection is static, not live.
- The 3D render takes about 3.7 s per frame on CPU, so the full film takes roughly 1.5 h per render pass.
