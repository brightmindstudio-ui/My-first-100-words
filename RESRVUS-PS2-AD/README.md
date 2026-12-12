# RESRVUS — PRESS START TO BOOK (PS2-style ad)

This is a 60-second, 1080×1920 Instagram Reel. It looks like a lost PS2-era game cutscene, then reveals the real RESRVUS app.

**Status:** Phase 4 prototype. The barbershop and barber are built, and a Scene 1 preview is rendered in `previews/`. Waiting for approval of the visual direction and for the real barber app assets.

| Document | Purpose |
|---|---|
| ENVIRONMENT_REPORT.md | Tools found and installed, render tests, blockers |
| ASSET_INVENTORY.md | Supplied assets, real product facts, what's missing |
| STORYBOARD.md | All 6 scenes, shot by shot, with frame ranges (also serves as the shot list) |
| PRODUCTION_NOTES.md | Pipeline architecture, rig conventions, look, audio, open decisions |
| CLAUDE.md | Working rules for this project |

How to rebuild the preview:

```bash
python3 blender/scripts/make_textures.py
source /home/user/RESRVUS-PS2-AD/blenv.sh
/home/user/RESRVUS-PS2-AD/.venv/bin/python blender/scripts/scene01_prototype.py -- previews/scene01_frames anim 1 150
python3 blender/scripts/preview_post.py previews/scene01_frames previews/scene01_post
```
