# CLAUDE.md — RESRVUS "Press Start to Book" ad project

- **Never invent RESRVUS screens or features.** Scene 4 uses only real screenshots and recordings from `assets/application/` (and `assets/references/`). RESRVUS is a personalized booking-page + automation platform, **not a marketplace**.
- Never modify or overwrite the originals in `assets/references/` or `assets/application/`.
- Characters, shop, textures and audio are original. Use no GTA or PlayStation assets, logos, fonts or music.
- There is one master character builder (`blender/characters/character.py`). Reuse it; don't fork the barber's look.
- Blender: `source /home/user/RESRVUS-PS2-AD/blenv.sh` and then `/home/user/RESRVUS-PS2-AD/.venv/bin/python <script> -- <args>`.
- Blender 5 uses layered actions: get F-curves with `ps2lib.fcurves(obj)`, not `action.fcurves`.
- Rotation convention: X+ swings a limb backward (arms forward = X−; sitting uses thigh −90 and shin +90).
- 3D renders are 360×640. Upscale ×3 nearest only in post. Keep the app footage crisp.
- Ask the user before installing system packages, spending money, or publishing anything.
