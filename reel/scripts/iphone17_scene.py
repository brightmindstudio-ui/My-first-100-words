"""Background plate of the iPhone reel, rendered with Blender Cycles (pip install bpy): iPhone 17 Pro in deep blue on a blue
fabric armchair, light wall above it for the logo. The phone faces the camera exactly, so its screen is a plain rectangle.
  python3 scripts/iphone17_scene.py -- <out.png> <scale 0.25..1.2> <samples>"""
import math, sys
import bpy
from mathutils import Vector
OUT, SCALE, SPP = (lambda a: (a[0], float(a[1]), int(a[2])))(sys.argv[sys.argv.index("--") + 1:])
PH = dict(x=184, y=335, w=712, h=1495, r=116)            # phone outline in 1080x1920 pixels (same numbers in src/iphone/stage.ts)
D = 50                                                    # camera distance; 1 unit = 100 px in the plane of the phone glass
X = lambda px: (px - 540) / 100
Z = lambda py: (960 - py) / 100
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = bpy.context.collection

def mat(name, col, rough=.5, metal=0, coat=0, sheen=0, fabric=0, grain=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .04
    if fabric:
        b.inputs["Sheen Weight"].default_value = sheen; b.inputs["Sheen Roughness"].default_value = .45; b.inputs["Specular IOR Level"].default_value = .15
        tc = n.new("ShaderNodeTexCoord"); h = None
        for ax, sc in (("X", 1), ("Z", 1)):
            w = n.new("ShaderNodeTexWave"); w.bands_direction = ax; w.inputs["Scale"].default_value = fabric; w.inputs["Distortion"].default_value = 2.4; w.inputs["Detail"].default_value = 2; w.inputs["Detail Scale"].default_value = 1.6
            l.new(tc.outputs["Object"], w.inputs["Vector"])
            if h is None: h = w.outputs["Fac"]
            else:
                a = n.new("ShaderNodeMath"); a.operation = "MULTIPLY"; l.new(h, a.inputs[0]); l.new(w.outputs["Fac"], a.inputs[1]); h = a.outputs[0]
        no = n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = fabric * 2.2; no.inputs["Detail"].default_value = 5; l.new(tc.outputs["Object"], no.inputs["Vector"])
        a = n.new("ShaderNodeMath"); a.operation = "ADD"; l.new(h, a.inputs[0]); l.new(no.outputs["Fac"], a.inputs[1])
        bu = n.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = .55; bu.inputs["Distance"].default_value = .035; l.new(a.outputs[0], bu.inputs["Height"]); l.new(bu.outputs[0], b.inputs["Normal"])
        r = n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = 1
        r.color_ramp.elements[0].color = (*[c * .55 for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.45) for c in col], 1)
        l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs["Base Color"])
    elif grain:
        no = n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = grain; no.inputs["Detail"].default_value = 6
        bu = n.new("ShaderNodeBump"); bu.inputs["Strength"].default_value = .12; bu.inputs["Distance"].default_value = .03; l.new(no.outputs["Fac"], bu.inputs["Height"]); l.new(bu.outputs[0], b.inputs["Normal"])
    return m

def rrect(name, x, y, w, h, r, depth, bevel, yy, m):
    """rounded rectangle prism in the screen plane; front face at y=yy"""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; sp = cu.splines.new("POLY"); pts = []
    x, y, w, h, r = x + bevel * 100, y + bevel * 100, w - bevel * 200, h - bevel * 200, r - bevel * 100
    for cx, cy, a0 in ((x + w - r, y + r, 0), (x + r, y + r, 90), (x + r, y + h - r, 180), (x + w - r, y + h - r, 270)):
        for i in range(33):
            a = math.radians(a0 + i * 90 / 32); pts.append((X(cx + r * math.cos(a)), Z(cy - r * math.sin(a))))
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    sp.use_cyclic_u = True; cu.extrude = depth / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 6
    o = bpy.data.objects.new(name, cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, yy + depth / 2, 0); o.data.materials.append(m); C.objects.link(o); return o

def cushion(name, loc, size, bevel, m, puff=.0, rot=(0, 0, 0), seed=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False)
    b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 10
    s = o.modifiers.new("s", "SUBSURF"); s.subdivision_type = "SIMPLE"; s.levels = s.render_levels = 4
    if puff:
        t = bpy.data.textures.new(name, "CLOUDS"); t.noise_scale = 4.2; d = o.modifiers.new("d", "DISPLACE"); d.texture = t; d.strength = puff; d.texture_coords = "GLOBAL"
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

blue = mat("fabric", (.006, .062, .27), .8, fabric=10, sheen=.75)
seat = mat("seat", (.005, .045, .20), .85, fabric=10, sheen=.12)
wall = mat("wall", (.90, .925, .95), .9, grain=2.2)
alu = mat("deep blue aluminium", (.13, .25, .50), .27, 1)
edge = mat("antenna", (.02, .045, .11), .5)
glass = mat("glass", (.002, .002, .003), .08, coat=1)

bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 9, 0), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(wall)
W = 2.36                                                  # channel-tufted backrest: upright padded columns
for i in range(-4, 5): cushion(f"back{i}", (i * W + .0, 2.62, -2.05), (W + .10, 3.3, 17.7), .92, blue, .10)
cushion("backing", (0, 3.4, -2.6), (22, 3, 17), .4, blue)
cushion("seat", (0, -5.0, -11.7 + .02), (24, 15, 6.0), .9, seat, .0)
p = PH
rrect("body", p["x"], p["y"], p["w"], p["h"], p["r"], .80, .13, 0, alu)
rrect("bezel", p["x"] + 8, p["y"] + 8, p["w"] - 16, p["h"] - 16, p["r"] - 8, .06, .015, -.012, glass)
for x, y, h in ((p["x"] - 5, 640, 62), (p["x"] - 5, 740, 112), (p["x"] - 5, 872, 112), (p["x"] + p["w"] - 7, 780, 178)): rrect(f"btn{y}{h}", x, y, 12, h, 5, .26, .03, .27, alu)

def area(loc, target, size, power, col=(1, 1, 1), sy=None):
    d = bpy.data.lights.new("a", "AREA"); d.energy = power; d.size = size; d.color = col
    if sy: d.shape = "RECTANGLE"; d.size_y = sy
    o = bpy.data.objects.new("a", d); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); C.objects.link(o)
area((-15, -13, 15), (0, 1, 0), 7, 5200, (1, .97, .92))
area((15, -6, 3), (3, 0, -1), 2.2, 1500, (.82, .91, 1), 18)
area((-13, -4, 0), (-3.5, 0, 0), 1.2, 500, (1, 1, 1), 18)
area((0, 3.2, 15), (0, 9, 6), 9, 1500, (1, 1, 1))
S.world = bpy.data.worlds.new("w"); S.world.use_nodes = True; S.world.node_tree.nodes["Background"].inputs[0].default_value = (.75, .85, 1, 1); S.world.node_tree.nodes["Background"].inputs[1].default_value = .42

cam = bpy.data.cameras.new("c"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.lens = 36 * D / 19.2; co = bpy.data.objects.new("c", cam); co.location = (0, -D, 0); co.rotation_euler = (math.pi / 2, 0, 0); C.objects.link(co); S.camera = co
S.render.engine = "CYCLES"; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.seed = 7; S.cycles.max_bounces = 6
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, int(SCALE * 100)
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = 0
S.render.filepath = OUT; S.render.image_settings.file_format = "PNG"; bpy.ops.render.render(write_still=True)
