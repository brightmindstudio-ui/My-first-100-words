"""Edit decision list for the RESRVUS salon short (9:16 reframe of the 16:9 source clips).
Each shot: (clip, in, out, cx0, cx1, zoom). cx = crop centre in 1920-px space, panned linearly
from cx0 to cx1 over the shot. zoom > 1 punches in (used to remove letterbox bars).
Source clips c01..c10 = the 10 uploads in upload order (see FILM_NOTES.md)."""
SCENES = [
    ('S1 The Walk', [
        ('c01', 1.2, 6.0, 1020, 1280, 1.0)]),
    ('S2 The Unexpected Meeting', [
        ('c02', 0.5, 1.79, 1010, 1010, 1.0),
        ('c02', 1.79, 3.5, 1040, 1040, 1.0),
        ('c02', 3.5, 5.29, 920, 920, 1.0),
        ('c02', 5.29, 8.0, 640, 1150, 1.0)]),
    ('S3 The Salon Problems', [
        ('c03', 0.0, 1.79, 620, 620, 1.13),
        ('c03', 1.79, 5.46, 760, 760, 1.0),
        ('c03', 5.46, 6.96, 1030, 1030, 1.0),
        ('c03', 6.96, 8.29, 860, 860, 1.0),
        ('c03', 8.29, 10.0, 760, 760, 1.0)]),
    ('S4 The Solution', [
        ('c05', 0.0, 1.96, 860, 860, 1.0),
        ('c05', 1.96, 7.4, 700, 700, 1.0)]),
    ('S5 The Big Question', [
        ('c07', 0.0, 2.0, 600, 600, 1.13),
        ('c07', 2.0, 5.9, 1000, 1000, 1.0),
        ('c07', 6.42, 7.4, 640, 640, 1.0),
        ('c07', 8.0, 9.2, 880, 880, 1.0),
        ('c07', 9.5, 11.0, 1130, 1130, 1.0)]),
    ('S6 The RESRVUS Reveal', [
        ('c09', 0.0, 1.5, 680, 680, 1.13),
        ('c09', 1.5, 5.0, 640, 640, 1.13),
        ('c09', 5.0, 7.0, 1050, 1050, 1.0),
        ('c09', 7.0, 8.46, 1000, 1000, 1.0),
        ('c09', 8.46, 11.0, 620, 1050, 1.0)]),
    ('S7 The Final Call to Action', [
        ('c10', 1.0, 1.83, 700, 700, 1.0),
        ('c10', 1.83, 2.96, 800, 800, 1.0),
        ('c10', 2.96, 9.0, 870, 870, 1.0)]),
]
END_CARD = 4.5  # seconds
