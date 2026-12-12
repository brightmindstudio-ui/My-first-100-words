"""V2 edit (silent, for new AI Studio voices). Clip names: k01..k10 = the 10 uploaded clips.
Each shot: (clip, in, out, crop centre x at start, at end (for 9:16, in 1920-wide coords), zoom)."""
SHOTS = [
    ('k02', 1.0, 6.0, 1020, 1280, 1.0),   # 1 walk down the avenue
    ('k01', 0.5, 1.79, 1010, 1010, 1.0),  # 2 approaching the salon
    ('k01', 1.79, 3.5, 1040, 1040, 1.0),  # 3 Nadia waves
    ('k01', 3.5, 5.29, 920, 920, 1.0),    # 4 Nadia walks over
    ('k01', 5.29, 8.0, 640, 1150, 1.0),   # 5 two-shot, Yasmine greets
    ('k03', 0.0, 1.79, 620, 620, 1.13),   # 6 wide, Nadia starts complaining
    ('k03', 1.79, 5.46, 760, 760, 1.0),   # 7 Nadia CU complaining
    ('k03', 6.96, 8.29, 860, 860, 1.0),   # 8 robot sad
    ('k03', 8.29, 10.0, 760, 760, 1.0),   # 9 Nadia CU
    ('k05', 1.96, 7.4, 700, 700, 1.0),    # 10 Yasmine: the solution (robot winks)
    ('k05', 7.5, 8.9, 830, 830, 1.0),     # 11 Nadia smiles
    ('k06', 2.0, 5.5, 680, 680, 1.0),     # 12 Yasmine explains the link / QR
    ('k07', 2.0, 6.42, 1000, 1000, 1.0),  # 13 Nadia's big question
    ('k07', 6.42, 8.0, 640, 640, 1.0),    # 14 Yasmine smiles
    ('k09', 1.5, 5.0, 640, 640, 1.13),    # 15 Yasmine answers, takes out the phone
    ('k09', 5.0, 7.0, 1050, 1050, 1.0),   # 16 Nadia with the phone
    ('k09', 7.0, 8.46, 1000, 1000, 1.0),  # 17 phone POV, Nadia amazed
    ('k07', 8.0, 9.5, 880, 880, 1.0),     # 18 robot wink
    ('k09', 8.46, 11.0, 620, 1050, 1.0),  # 19 happy two-shot
    ('k10', 0.0, 1.83, 760, 1250, 1.0),    # 20 inside the salon
    ('k10', 1.83, 2.96, 800, 800, 1.0),   # 21 robot cheers
    ('k10', 2.96, 9.0, 870, 870, 1.0),    # 22 Yasmine to camera: call to action
]
END_START = 57.34; END_FADE = 0.5; TOTAL = 60.0
