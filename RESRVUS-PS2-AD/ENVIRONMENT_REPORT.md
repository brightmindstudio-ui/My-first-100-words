# Environment report — RESRVUS "Press Start to Book"

Audited 12 Dec 2026.

**Where this runs:** a Claude Code cloud container, **not your own computer**. No machine of yours was attached to this session. Everything below describes the container. Your computer was not inspected or changed.

## System

| Item | Found |
|---|---|
| OS | Ubuntu 24.04.5 LTS, x86_64 (Linux 6.18) |
| CPU / RAM | 4 cores / 15 GB |
| GPU | **none** (no NVIDIA/AMD device). Rendering is CPU-only |
| Free disk | ~55 GB |
| Network | Restricted allowlist. Package registries and GitHub are reachable. **resrvus.com is blocked**, and so are Mixamo/Adobe and most websites |

## Software

| Tool | Status | Notes |
|---|---|---|
| Python | 3.13.18 (system) | Pillow, numpy and scipy are available |
| Node.js / npm | 22.23.5 / 10.9.9 | OK for Remotion |
| FFmpeg | 6.1.1 | libx264 and AAC available |
| uv | 0.11.32 | Used to create the project-local Blender venv |
| Claude Code | installed | — |
| Chromium + Playwright | pre-installed (`/opt/pw-browsers/chromium`) | Remotion can render with it |
| **Blender** | **was missing** | **Installed project-locally**: `bpy` 5.0.1 (Blender as a Python module) in `/home/user/RESRVUS-PS2-AD/.venv` (Python 3.11). Nothing system-wide was installed |
| OpenGL/EGL libs for Blender | were missing | Unpacked (not installed) from Ubuntu's own packages into `/home/user/RESRVUS-PS2-AD/.libs/root`. `blenv.sh` points Blender at them. No system configuration was changed |
| Blender MCP | not available | Using Blender Python scripts plus command-line rendering instead, as the brief allows |
| Remotion | not installed yet | Will be installed locally in `remotion/` (npm) when assembly starts |
| Text-to-speech | none offline | Dialogue options are listed in PRODUCTION_NOTES.md |
| Mixamo | unreachable (needs an Adobe login and a blocked host) | All animation is keyframed in Blender |

## Render engines tested (360×640 test frame)

| Engine | Works | Time |
|---|---|---|
| EEVEE (software GL, llvmpipe) | yes | ~3.7 s/frame once warmed up (first frame ~26 s for shader compile) |
| Cycles (CPU, 16 samples) | yes | ~1.2 s/frame on a simple scene, but noisy |
| Workbench | yes | 0.5 s/frame, too flat for the look |

**Choice:** EEVEE at a 360×640 internal resolution, upscaled 3× with nearest-neighbour to 1080×1920. That gives the authentic low-res PS2 pixel structure and stays affordable on CPU. The full 3D part of the film (about 40 s, 1200 frames) is estimated at **~75–90 minutes** of rendering per pass.

## Missing or blocked, and the plan

1. **resrvus.com** cannot be read from here. Either allow the host in the environment's network settings, or send screenshots and screen recordings.
2. **Real barber / personalized booking page assets.** These are essential for Scene 4. See ASSET_INVENTORY.md.
3. **Dialogue voice.** There is no offline TTS. Options: your own voice recordings (best), an approved paid TTS, or subtitles only.
4. **Remotion licence.** Remotion is free for individuals and companies with up to 3 employees. Larger companies need a company licence. Please confirm before final assembly. The fallback is assembly with FFmpeg plus a custom HTML/Playwright compositor, which is the same method used for the earlier RESRVUS videos.

## How to reproduce

```bash
source /home/user/RESRVUS-PS2-AD/blenv.sh
/home/user/RESRVUS-PS2-AD/.venv/bin/python blender/scripts/scene01_prototype.py -- previews/scene01 anim 1 150
python3 blender/scripts/preview_post.py previews/scene01 previews/scene01_post
```

The venv and the unpacked libraries live outside the git repository because they are large. To recreate the venv: `uv venv --python 3.11 .venv && uv pip install bpy`.
