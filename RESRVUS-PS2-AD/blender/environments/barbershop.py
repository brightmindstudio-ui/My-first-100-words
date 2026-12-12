"""Low-poly barbershop + a slice of exterior street. Units: metres, Z up.
Room interior spans x -3..3, y -1.5..4 (back wall at y=4), height 3.
Camera usually looks toward +Y (back wall with mirror and station)."""
import bpy, math, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'scripts'))
from ps2lib import *

def build():
    C = coll('ENV_Barbershop')
    M = dict(
        floor=mat('floor', tex='floor_checker', scale=(3, 3), rough=0.35, spec=0.5),
        plaster=mat('plaster', tex='wall_plaster', scale=(3, 1.5)),
        plaster_side=mat('plaster_side', tex='wall_plaster', scale=(2.6, 1.5)),
        wains=mat('wains', tex='wall_wainscot', scale=(8, 1)),
        wains_side=mat('wains_side', tex='wall_wainscot', scale=(7, 1)),
        wood=mat('wood', tex='wood', scale=(1, 1)),
        leather=mat('leather', tex='leather', rough=0.45, spec=0.5),
        metal=mat('metal', tex='metal', metal=0.8, rough=0.35),
        chrome=mat('chrome', color=(0.75, 0.75, 0.78), metal=1.0, rough=0.18),
        mirror=mat('mirror', color=(0.55, 0.62, 0.66), metal=1.0, rough=0.06),
        black=mat('blackplastic', color=(0.03, 0.03, 0.035), rough=0.4),
        white=mat('whitepaint', color=(0.85, 0.85, 0.82)),
        ceiling=mat('ceiling', color=(0.78, 0.76, 0.7)),
        pole=mat('pole', tex='pole', emit=(1, 1, 1), emit_strength=0.4),
        poster=mat('poster', tex='poster_styles'),
        sign=mat('sign', tex='sign_barber'),
        window=mat('window', tex='window_street', emit=(1, 1, 1), emit_strength=1.6),
        lamp=mat('lamp', color=(1, 1, 1), emit=(1.0, 0.97, 0.9), emit_strength=6),
        notebook=mat('notebook', tex='notebook'),
        plant=mat('plant', color=(0.12, 0.35, 0.14)),
        pot=mat('pot', color=(0.55, 0.25, 0.12)),
        towel=mat('towel', color=(0.25, 0.42, 0.6)),
        bottle_b=mat('bottle_b', color=(0.1, 0.25, 0.6), rough=0.2),
        bottle_g=mat('bottle_g', color=(0.15, 0.45, 0.2), rough=0.2),
        brick=mat('brick', tex='brick', scale=(4, 3)),
        sidewalk=mat('sidewalk', tex='sidewalk', scale=(6, 2)),
        asphalt=mat('asphalt', tex='asphalt', scale=(8, 3)),
    )
    W, D0, D1, H = 3.0, -1.5, 4.0, 3.0
    # shell
    plane('Floor', (2 * W, D1 - D0), (0, (D0 + D1) / 2, 0), (0, 0, 0), M['floor'], C)
    plane('Ceiling', (2 * W, D1 - D0), (0, (D0 + D1) / 2, H), (math.pi, 0, 0), M['ceiling'], C)
    plane('WallBack', (2 * W, 1.9), (0, D1, 1.05 + 0.95), (math.pi / 2, 0, 0), M['plaster'], C).location.z = 1.95
    plane('WallBackLow', (2 * W, 1.0), (0, D1 - 0.001, 0.5), (math.pi / 2, 0, 0), M['wains'], C)
    for sx, nm in [(-1, 'L'), (1, 'R')]:
        # side walls; left wall has a window opening (built as 4 pieces)
        if sx < 0:
            for (y0, y1, z0, z1) in [(D0, 0.2, 0, H), (2.6, D1, 0, H), (0.2, 2.6, 0, 1.0), (0.2, 2.6, 2.3, H)]:
                o = plane(f'Wall{nm}_{y0}_{z0}', (y1 - y0, z1 - z0), (sx * W, (y0 + y1) / 2, (z0 + z1) / 2), (math.pi / 2, 0, math.pi / 2), M['plaster_side'], C)
            plane('WindowView', (3.4, 1.9), (sx * W - 1.2, 1.4, 1.55), (math.pi / 2, 0, math.pi / 2), M['window'], C)
            for i, yy in enumerate([0.2, 1.0, 1.8, 2.6]):
                box(f'WinMullion{i}', (0.08, 0.06, 1.3), (sx * W, yy, 1.65), M['white'], C)
            box('WinSill', (0.18, 2.5, 0.06), (sx * W + 0.05, 1.4, 1.0), M['white'], C)
            box('WinHead', (0.12, 2.5, 0.08), (sx * W, 1.4, 2.3), M['white'], C)
        else:
            plane(f'Wall{nm}', (D1 - D0, H), (sx * W, (D0 + D1) / 2, H / 2), (math.pi / 2, 0, -math.pi / 2), M['plaster_side'], C)
            plane(f'Wall{nm}Low', (D1 - D0, 1.0), (sx * (W - 0.002), (D0 + D1) / 2, 0.5), (math.pi / 2, 0, -math.pi / 2), M['wains_side'], C)
    # front wall with entrance door (glass) on the right
    for (x0, x1, z0, z1) in [(-W, 1.2, 0, H), (2.3, W, 0, H), (1.2, 2.3, 2.3, H)]:
        plane(f'WallFront_{x0}', (x1 - x0, z1 - z0), ((x0 + x1) / 2, D0, (z0 + z1) / 2), (math.pi / 2, 0, math.pi), M['plaster'], C)
    plane('DoorGlass', (1.1, 2.3), (1.75, D0 - 0.02, 1.15), (math.pi / 2, 0, math.pi), M['window'], C)
    box('DoorFrameL', (0.07, 0.1, 2.3), (1.2, D0, 1.15), M['metal'], C); box('DoorFrameR', (0.07, 0.1, 2.3), (2.3, D0, 1.15), M['metal'], C)
    box('DoorFrameT', (1.17, 0.1, 0.07), (1.75, D0, 2.3), M['metal'], C)
    # skirting
    box('Skirt', (2 * W, 0.04, 0.1), (0, D1 - 0.02, 0.05), M['wood'], C)
    box('ChairRail', (2 * W, 0.05, 0.05), (0, D1 - 0.025, 1.0), M['wood'], C)

    # --- barber station on back wall: mirror, counter, tools ---
    for i, x in enumerate([-0.2, 1.9]):
        box(f'Mirror{i}', (1.3, 0.03, 1.15), (x, D1 - 0.04, 1.75), M['mirror'], C)
        box(f'MirrorFrame{i}', (1.4, 0.04, 1.25), (x, D1 - 0.02, 1.75), M['black'], C)
        box(f'Station{i}', (1.6, 0.5, 0.08), (x, D1 - 0.25, 0.95), M['wood'], C)
        box(f'StationCab{i}', (1.5, 0.45, 0.9), (x, D1 - 0.24, 0.45), M['wood'], C)
        for j in range(2): box(f'Drawer{i}{j}', (0.6, 0.01, 0.02), (x - 0.35 + j * 0.7, D1 - 0.47, 0.75), M['chrome'], C)
        box(f'Towels{i}', (0.24, 0.2, 0.07), (x - 0.68, D1 - 0.22, 1.025), M['towel'], C)
        cyl(f'BottleA{i}', 0.04, 0.22, (x + 0.45, D1 - 0.15, 1.1), M['bottle_b'], C, verts=6)
        cyl(f'BottleB{i}', 0.035, 0.18, (x + 0.55, D1 - 0.17, 1.08), M['bottle_g'], C, verts=6)
        cyl(f'BottleC{i}', 0.03, 0.16, (x + 0.37, D1 - 0.2, 1.07), M['whitepaint'] if False else M['white'], C, verts=6)
    # clippers + scissors on station 0
    box('Clippers', (0.05, 0.16, 0.04), (0.15, D1 - 0.35, 1.01), M['black'], C, rot=(0, 0, 0.4))
    box('ClipperHead', (0.055, 0.03, 0.035), (0.12, D1 - 0.42, 1.01), M['chrome'], C, rot=(0, 0, 0.4))
    box('ScissorsBlade', (0.012, 0.14, 0.006), (-0.05, D1 - 0.38, 1.0), M['chrome'], C, rot=(0, 0, -0.3))
    cyl('ScissorsRing', 0.025, 0.008, (0.0, D1 - 0.3, 1.0), M['black'], C, verts=6)
    # phone lies on the station, screen up (animated in scene scripts)
    phone = box('Phone', (0.075, 0.15, 0.01), (-0.45, D1 - 0.38, 1.0), M['black'], C, rot=(0, 0, 0.25))
    scr = plane('PhoneScreen', (0.066, 0.135), (-0.45, D1 - 0.38, 1.0055), (0, 0, 0.25), None, C)
    scr.parent = phone; scr.matrix_parent_inverse = phone.matrix_world.inverted()
    # barber chair (hydraulic) facing mirror 0
    chair = coll('PROP_BarberChair', C)
    cx, cy = -0.2, 2.75
    cyl('ChairBase', 0.32, 0.06, (cx, cy, 0.03), M['chrome'], chair, verts=10)
    cyl('ChairPost', 0.07, 0.38, (cx, cy, 0.25), M['chrome'], chair, verts=8)
    box('ChairSeat', (0.56, 0.56, 0.14), (cx, cy, 0.5), M['leather'], chair)
    box('ChairBack', (0.56, 0.12, 0.7), (cx, cy - 0.3, 0.9), M['leather'], chair, rot=(-0.12, 0, 0))
    box('ChairHeadrest', (0.3, 0.1, 0.16), (cx, cy - 0.36, 1.36), M['leather'], chair)
    for s in (-1, 1):
        box(f'ChairArm{s}', (0.08, 0.5, 0.06), (cx + s * 0.33, cy + 0.02, 0.74), M['chrome'], chair)
        box(f'ChairArmPad{s}', (0.1, 0.42, 0.05), (cx + s * 0.33, cy + 0.02, 0.79), M['leather'], chair)
    box('ChairFoot', (0.4, 0.16, 0.04), (cx, cy + 0.48, 0.18), M['chrome'], chair)
    # barber pole (inside, next to window) + posters
    cyl('PoleInside', 0.09, 0.8, (-2.85, 3.5, 1.7), M['pole'], C, verts=8)
    cyl('PoleCapT', 0.11, 0.08, (-2.85, 3.5, 2.14), M['chrome'], C, verts=8)
    cyl('PoleCapB', 0.11, 0.08, (-2.85, 3.5, 1.26), M['chrome'], C, verts=8)
    plane('Poster1', (0.6, 0.9), (-1.8, D1 - 0.01, 2.1), (math.pi / 2, 0, 0), M['poster'], C)
    plane('SignInside', (0.7, 0.7), (2.99, 2.4, 1.9), (math.pi / 2, 0, -math.pi / 2), M['sign'], C)
    # waiting area (right wall): bench chairs + small table + plant
    for i, y in enumerate([0.2, 0.85, 1.5]):
        box(f'WaitSeat{i}', (0.5, 0.5, 0.08), (2.65, y, 0.45), M['black'], C)
        box(f'WaitBack{i}', (0.08, 0.5, 0.5), (2.88, y, 0.72), M['black'], C)
        for lx in (-0.2, 0.2):
            box(f'WaitLeg{i}{lx}', (0.04, 0.04, 0.42), (2.65 + lx, y - 0.2, 0.21), M['chrome'], C)
            box(f'WaitLeg{i}{lx}b', (0.04, 0.04, 0.42), (2.65 + lx, y + 0.2, 0.21), M['chrome'], C)
    cyl('Pot', 0.16, 0.35, (2.65, 2.3, 0.18), M['pot'], C, verts=8, r2=0.12)
    sphere('PlantLeaves', 0.32, (2.65, 2.3, 0.62), M['plant'], C, seg=7, rings=5, scale=(1, 1, 1.3))
    # reception counter (front-left) with appointment notebook
    box('Counter', (1.4, 0.55, 1.05), (-2.0, -0.4, 0.525), M['wood'], C)
    box('CounterTop', (1.5, 0.65, 0.05), (-2.0, -0.4, 1.07), M['black'], C)
    box('Register', (0.3, 0.25, 0.14), (-2.4, -0.4, 1.16), M['black'], C)
    nb = box('Notebook', (0.3, 0.22, 0.02), (-1.75, -0.35, 1.105), M['notebook'], C, rot=(0, 0, 0.15))
    box('Pen', (0.008, 0.14, 0.008), (-1.55, -0.3, 1.105), M['bottle_b'], C, rot=(0, 0, 0.9))
    # ceiling lamps (emissive panels) + lights
    for i, (x, y) in enumerate([(-0.2, 2.6), (1.9, 2.6), (0, 0.4)]):
        box(f'LampPanel{i}', (1.0, 0.25, 0.03), (x, y, H - 0.02), M['lamp'], C)
    # simple exterior: sidewalk, street, opposite facade seen through door
    E = coll('ENV_Street')
    plane('Sidewalk', (14, 3), (0, D0 - 1.5, -0.01), (0, 0, 0), M['sidewalk'], E)
    plane('Street', (14, 6), (0, D0 - 6, -0.05), (0, 0, 0), M['asphalt'], E)
    plane('FacadeOut', (14, 5), (0, D0 - 0.03, 2.5), (math.pi / 2, 0, math.pi), M['brick'], E).location.y = D0 - 0.031
    cyl('PoleOutside', 0.09, 0.8, (0.9, D0 - 0.25, 2.0), M['pole'], E, verts=8)
    plane('SignOutside', (1.1, 1.1), (-0.6, D0 - 0.05, 2.5), (math.pi / 2, 0, math.pi), M['sign'], E)
    return M

def lights(mood='day'):
    C = coll('LIGHTS')
    w = bpy.context.scene.world or bpy.data.worlds.new('World'); bpy.context.scene.world = w
    w.use_nodes = True; bg = w.node_tree.nodes['Background']
    if mood == 'day':
        bg.inputs['Color'].default_value = (0.55, 0.62, 0.75, 1); bg.inputs['Strength'].default_value = 0.35
        sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 3.2; sun.color = (1.0, 0.9, 0.75); sun.angle = 0.02
        so = bpy.data.objects.new('Sun', sun); C.objects.link(so); so.rotation_euler = (math.radians(55), 0, math.radians(-70))
        for i, (x, y) in enumerate([(-0.2, 2.6), (1.9, 2.6), (0, 0.4)]):
            l = bpy.data.lights.new(f'Panel{i}', 'AREA'); l.energy = 140; l.size = 1.0; l.color = (0.95, 0.97, 1.0)
            o = bpy.data.objects.new(f'Panel{i}', l); C.objects.link(o); o.location = (x, y, 2.9)
        f = bpy.data.lights.new('Fill', 'POINT'); f.energy = 60; f.color = (1, 0.85, 0.7)
        o = bpy.data.objects.new('Fill', f); C.objects.link(o); o.location = (-2.2, 1.4, 1.8)
