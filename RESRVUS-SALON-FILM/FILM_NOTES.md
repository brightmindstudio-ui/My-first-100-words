# RESRVUS salon short: review and edit notes (v1 rough cut)

## Source clips (uploads, numbered by upload order)

| Clip | Length | Content | Used for |
|---|---|---|---|
| c01 | 6.0 s | Protagonist (black suit) and robot walk down a Moroccan boulevard. No speech | **S1 The Walk** |
| c02 | 8.0 s | Walk-up, the salon owner (beige) waves, they meet | **S2 Meeting** |
| c03 | 10.0 s | The owner explains her problems, in front of the salon | **S3 Problems** ✔ |
| c04 | 10.0 s | Alternate take of S3 (speech rhythm matches c03, correlation 0.58), set in an **open-air salon** | not used: different location |
| c05 | 11.0 s | The protagonist explains the solution, in front of the salon | **S4 Solution** ✔ (0–7.4 s) |
| c06 | 11.0 s | Alternate take of S4 (correlation 0.60), on a **different street** | not used: different location |
| c07 | 11.0 s | The owner asks "can an app really do all that?", with robot wink reactions | **S5 Big Question** |
| c08 | 11.0 s | Reveal take in front of a **different shop** (Arabic sign, barber pole) | not used: different location |
| c09 | 11.0 s | Reveal with the phone, in front of the same salon | **S6 Reveal** ✔ |
| c10 | 9.0 s | Final call to action inside the salon; the robot cheers | **S7 Call to Action** |

## Problems found and what was done

| # | Problem | Fix in v1 |
|---|---|---|
| 1 | **"PS2 GTA San Andreas" logo burned into c05** (last ~3.5 s). That is a third-party trademark and cannot appear in a RESRVUS ad | Trimmed out. c05 is used only from 0 to 7.4 s, where the speech has already ended |
| 2 | 16:9 source; a Reel needs 9:16 | Each of the 25 shots got its own vertical framing, kept on the speaker or the robot. Two-shots use a slow pan |
| 3 | Letterbox bars in the wide shots of c03, c07 and c09 | Removed with a 13% punch-in on those shots |
| 4 | Three scenes had two takes each in different locations (continuity break) | Kept the takes set in front of the **same salon** (c03, c05, c09) |
| 5 | Silent dead air: c05 tail (3.6 s), c07 middle (4.4 s), c10 opening (4.3 s) | Cut down. The robot reaction shots (c07 wink, c10 cheer) are kept as reactions between lines |
| 6 | Mismatched levels and colour between clips | One light grade on all shots; loudness normalized to −14 LUFS (peak −1.3 dBFS) |
| 7 | No branded ending | Added a 4.5 s end card with the **real RESRVUS logo**: RESRVUS / YOUR BUSINESS. YOUR BOOKINGS. YOUR TIME. / REGISTER NOW / resrvus.com, plus an original chime |

## Problems found that the edit cannot fix (they need regenerated source clips)

| # | Problem | Where |
|---|---|---|
| A | **Speech still running on the last frame**: a sentence is probably cut off in the source | end of **c03** (S3) and end of **c07** (S5). Also c04 and c08 |
| B | The background behind the protagonist jumps to a stone arcade for 1.5 s | c03, 5.5–7.0 s |
| C | The robot sits alone in the middle of the road | c03, 7.0–8.3 s (kept as a "worried" reaction; can be cut) |
| D | Lip movements and voices are baked into each clip, so lines **cannot be moved between scenes** without breaking lip-sync | all clips |

## What I could not do in this environment (stated plainly)

- **I cannot listen to or transcribe the Darija dialogue.** No speech-recognition model is reachable from this session, so I cannot check spelling or pronunciation by ear, and I won't guess.
- **I cannot generate or re-record Moroccan Darija voices.** There is no voice model here, and a new recording would not match the lip movements baked into the clips anyway.
- So the **dialogue redistribution, voice fixes and lip-sync fixes must be done by regenerating those clips** in the tool that made them. I can write the corrected per-scene script and shot prompts for that once I have the original script.

## Subtitles: ready, waiting for the exact text

- The style is built: Cairo SemiBold, #FFD700 yellow, thin black outline, small, centred, lower-centre above the Reels UI, maximum 2 lines (`edit/make_subs.py`).
- The speech segments in the cut are detected and listed with timestamps in `SUBTITLE_TIMINGS.md`, 23 segments in all.
- **Missing: the exact Darija script** (Arabic script) for each scene. With it, subtitles go in word for word and are timed to each spoken segment.

## Timing

Story: 58.3 s. End card: 4.5 s, with a 0.5 s dissolve. **Total: 62.5 s.**
