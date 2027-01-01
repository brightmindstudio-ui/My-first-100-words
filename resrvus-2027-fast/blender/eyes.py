# The opening: 3D eyes in Blender (Cycles). One continuous camera move, 4 beats long.
# python blender/eyes.py OUT_DIR [--frames 0,10,20] [--scale 50] [--samples 48]
import bpy, bmesh, math, sys, os, random
import numpy as np
from mathutils import Vector, Matrix
A = sys.argv; out = A[1]; opt = lambda k, d: A[A.index(k) + 1] if k in A else d
FPS, BPM = 30, 119; B = 60 / BPM * FPS; LAST = int(4 * B)
frames = [int(x) for x in opt('--frames', '').split(',')] if '--frames' in A else list(range(LAST + 1))
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; col = S.collection
lin = lambda h: tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
cl = lambda x, a=0., b=1.: max(a, min(b, x)); seg = lambda t, a, b: cl((t - a) / (b - a)); eo = lambda x: 1 - (1 - x) ** 4; sm = lambda x: x * x * (3 - 2 * x); lerp = lambda a, b, k: a + (b - a) * k
back = lambda x: 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2

def mat(name, base, rough=.3, coat=0, sss=0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = base; p.inputs['Roughness'].default_value = rough; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .06
    if sss: p.inputs['Subsurface Weight'].default_value = sss; p.inputs['Subsurface Radius'].default_value = (.12, .1, .1)
    return m
sclera = mat('sclera', lin('#f3f6fb'), .22, .6)
lidm = [mat('lid%d' % i, lin(c), .34, .35) for i, c in enumerate(('#0b66d0', '#62d391', '#7db8f5', '#0a2c66'))]
pup = bpy.data.materials.new('pupil'); pup.use_nodes = True; n = pup.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = lin('#07090f'); o = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], o.inputs[0])
# clear cornea: highlights only, no refraction noise
cor = bpy.data.materials.new('cornea'); cor.use_nodes = True; n = cor.node_tree; n.nodes.clear(); tr = n.nodes.new('ShaderNodeBsdfTransparent'); gl = n.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .02; fr = n.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5; lp = n.nodes.new('ShaderNodeLightPath'); mu = n.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mx = n.nodes.new('ShaderNodeMixShader'); o = n.nodes.new('ShaderNodeOutputMaterial')
L = n.links.new; L(fr.outputs[0], mu.inputs[0]); L(lp.outputs['Is Camera Ray'], mu.inputs[1]); L(mu.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0])

def mesh(name, v, f, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update(); return me
def grid(fn, nu, nv, wrap):  # fn(i/nu, j/nv) -> point
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu if wrap else nu + 1)]; w = nu if wrap else nu + 1
    return v, [(j * w + i, j * w + (i + 1) % w, (j + 1) * w + (i + 1) % w, (j + 1) * w + i) for j in range(nv) for i in range(nu)]
# the eye looks along -Y; IA = half angle of the iris
IA = math.radians(34); RI = math.sin(IA); YI = -math.cos(IA); TAU = math.tau
def sph(a, t, r=1): return (r * math.sin(t) * math.cos(a), -r * math.cos(t), r * math.sin(t) * math.sin(a))
v, f = grid(lambda i, j: sph(i * TAU, IA + (math.pi - IA) * j), 96, 48, True); ME_S = mesh('sclera', v, f, sclera)
v, f = grid(lambda i, j: (lambda r: (r * math.cos(i * TAU), YI - .2 * (1 - (r / RI / 1.03) ** 2), r * math.sin(i * TAU)))(RI * 1.03 * max(.001, j)), 64, 20, True); ME_C = mesh('cornea', v, [q[::-1] for q in f], cor); ME_C.update(); assert sum(q.normal.y for q in ME_C.polygons) < 0
# iris: thousands of raised fibres, coloured per vertex
NA, NR = 720, 56; rng = np.random.default_rng(5); ang = np.linspace(0, TAU, NA, endpoint=False)
def wave(lo, hi, k): return sum(rng.normal() * np.cos(ang * q + rng.random() * TAU) for q in rng.integers(lo, hi, k)) / math.sqrt(k)
fa, fb, fc = wave(60, 130, 40), wave(25, 60, 20), wave(5, 14, 6)
def iris(P):
    V = []; C = []
    c0, c1, c2, c3, c4 = (np.array(lin(x)[:3]) for x in ('#7fe9ad', '#57d6ff', '#1387f5', '#0450b4', '#03122f'))
    for j in range(NR + 1):
        t = j / NR; r = P + (RI * 1.005 - P) * t; fib = (fa * (1 - .35 * t) + .7 * fb) * math.sin(math.pi * min(1, t * 1.15 + .06)); y = YI + .15 * (1 - t) ** 1.2 - .016 * fib - .03 * math.exp(-((t - .27) / .07) ** 2)
        V += [(r * math.cos(a), yy, r * math.sin(a)) for a, yy in zip(ang, y)]
        u = np.clip(t + .05 * fc + .035 * fb, 0, 1)[:, None]
        k = lambda a, b: np.clip((u - a) / (b - a), 0, 1); q = c0 * (1 - k(.1, .26)) + c1 * k(.1, .26); q = q * (1 - k(.3, .58)) + c2 * k(.3, .58); q = q * (1 - k(.58, .84)) + c3 * k(.58, .84); q = q * (1 - k(.85, .97)) + c4 * k(.85, .97)
        q = q * np.clip(1 + .42 * fib, .3, 2)[:, None] * (.25 + .75 * min(1, t / .07)); C.append(np.hstack([q, np.ones((NA, 1))]))
    return V, np.vstack(C)
im = bpy.data.materials.new('iris'); im.use_nodes = True; n = im.node_tree; p = n.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .45; at = n.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; n.links.new(at.outputs[0], p.inputs['Base Color']); n.links.new(at.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .38
PW, PN = .27, .155  # wide and narrow pupil
V, C = iris(PW); f = [(j * NA + i, j * NA + (i + 1) % NA, (j + 1) * NA + (i + 1) % NA, (j + 1) * NA + i) for j in range(NR) for i in range(NA)]; ME_I = mesh('iris', V, f, im); ca = ME_I.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', C.astype('f4').ravel())
tmp = bpy.data.objects.new('irisA', ME_I); col.objects.link(tmp); tmp.shape_key_add(name='Basis'); key = tmp.shape_key_add(name='narrow')
V2 = []
for j in range(NR + 1):
    t = j / NR
    for i in range(NA): x, y, z = V[j * NA + i]; r0 = math.hypot(x, z); r1 = PN + (RI * 1.005 - PN) * t; V2 += [x * r1 / r0, y, z * r1 / r0]
key.data.foreach_set('co', V2); col.objects.unlink(tmp)
v = [(0, YI + .16, 0)] + [(.34 * math.cos(a), YI + .16, .34 * math.sin(a)) for a in np.linspace(0, TAU, 64, endpoint=False)]; ME_P = mesh('pupil', v, [(0, i + 1, (i + 1) % 64 + 1) for i in range(64)], pup)
# eyelid: a slice of a shell with its poles on the X axis and a round front edge
def lid(m, span=math.radians(150), r0=1.035, r1=1.15):
    prof = [(math.pi * .5 * k / 8) for k in range(9)]; h = (r1 - r0) / 2; rm = (r0 + r1) / 2; ring = [(rm + h * math.cos(a), -h * math.sin(a)) for a in np.linspace(0, math.pi, 13)]  # (radius, offset past the edge)
    path = [(r1, span * k / 30) for k in range(30, 0, -1)] + [(r, d / rm) for r, d in ring] + [(r0, span * k / 30) for k in range(1, 31)]; n = len(path) - 1
    def fn(i, j):
        r, th = path[round(j * n)]; x = math.cos(math.pi * (.004 + .992 * i)); s = math.sin(math.pi * (.004 + .992 * i)); return (r * x, -r * s * math.cos(th), r * s * math.sin(th))
    v, f = grid(fn, 72, n, False); return mesh('lid', v, f, m)
ME_L = [lid(m) for m in lidm]

def ob(name, me, par=None): o = bpy.data.objects.new(name, me); col.objects.link(o); o.parent = par; return o
SP = 2.5; eyes = []; rnd = random.Random(4); pat = {(0, 0): 0}
for cx in range(-2, 3):
    for cz in range(-4, 5):
        root = ob('eye', None); root.location = (cx * SP, 0, cz * SP); ball = ob('ball', None, root)
        for me in (ME_S, ME_I, ME_P, ME_C): ob('p', me, ball)
        c = (cx + 2 * cz) % 4; up = ob('up', ME_L[c], root); lo = ob('lo', ME_L[c], root); eyes.append(dict(c=(cx, cz), d=math.hypot(cx, cz), root=root, ball=ball, up=up, lo=lo, j=rnd.random()))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); col.objects.link(cam); S.camera = cam; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; cam.data.lens = 50; cam.data.clip_start = .005
def camera(t):  # t in beats
    out_ = eo(seg(t, 1, 1.75)); dist = lerp(3.8 - .25 * t, 10.6, out_) - .5 * max(0, min(t, 3) - 1.4); yaw = lerp(math.radians(24 - 8 * min(t, 1)), math.radians(-15), sm(seg(t, 1, 3))); pit = lerp(math.radians(-7), math.radians(9), sm(seg(t, 1, 2.6)))
    R = dist; p = Vector((R * math.sin(yaw) * math.cos(pit), -R * math.cos(yaw) * math.cos(pit), R * math.sin(pit)))
    return p, (math.pi / 2 - pit, 0, yaw)
def animate(f):
    t = f / B; p, rot = camera(t)
    if t > 2.95:  # aim for a point just in front of the pupil
        z = seg(t, 2.95, 3.9); k = z ** 1.9; p0, _ = camera(2.95); d0 = -p0.y - .69; d = d0 * (.10 / d0) ** k; y = sm(seg(t, 2.95, 3.55)); p = Vector((p0.x * (1 - y) * d / d0, -(.69 + d), p0.z * (1 - y) * d / d0)); aim = Vector((0, -.69, 0)) - p; rot = aim.to_track_quat('-Z', 'Y').to_euler()
    cam.location = p; cam.rotation_euler = rot; cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_euler', frame=f)
    w = .5 * (1 - sm(seg(t, .15, .5))) + .0; w += seg(t, 2.9, 3.3) * 1.0; ME_I.shape_keys.key_blocks['narrow'].value = cl(1 - w - .25 * math.exp(-7 * (t % 1)) * (1 <= t < 3)); ME_I.shape_keys.key_blocks['narrow'].keyframe_insert('value', frame=f)
    for e in eyes:
        c = e['c'] == (0, 0); to = (p - e['root'].location) if p.y < -2.2 else Vector((0, -1, 0)); yaw = math.atan2(to.x, -to.y); pit = math.atan2(to.z, math.hypot(to.x, to.y)); lag = 0 if c else .03 * e['d']
        g = math.radians(34) * (-sm(seg(t, 2 + lag, 2.15 + lag)) + 2 * sm(seg(t, 2.5 + lag, 2.68 + lag)) - sm(seg(t, 2.95, 3.08))); e['ball'].rotation_euler = (-pit, 0, yaw + g); e['ball'].keyframe_insert('rotation_euler', frame=f)
        a = .0 if c else 1.0 + .09 * e['d'] + .1 * e['j']; op = back(seg(t, a + .03, a + .36)) if t > a + .03 else 0; bl = seg(t, 2.36, 2.46) * (1 - seg(t, 2.5, 2.64)); op *= 1 - 1.05 * sm(bl); op *= 1 + .12 * seg(t, 2.95, 3.1)
        e['up'].rotation_euler = (-math.radians(lerp(-9, 47, op)) - pit * .35 * op, 0, 0); e['lo'].rotation_euler = (math.radians(lerp(10.5, 46, op)), 0, 0); e['lo'].scale = (1, 1, -1)
        # the lower lid is the upper one mirrored, so its angle runs the other way
        for k in ('up', 'lo'): e[k].keyframe_insert('rotation_euler', frame=f)
        s = 1 if c else max(.001, back(seg(t, a - .12, a + .25))) if t > a - .12 else .001; e['root'].scale = (s, s, s); e['root'].keyframe_insert('scale', frame=f)
for f in range(-1, LAST + 3): animate(f)

def area(loc, size, power, color, aim=(0, 0, 0), sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = color; l.shape = 'RECTANGLE'; l.size = size; l.size_y = sy or size; o = bpy.data.objects.new('a', l); col.objects.link(o); o.location = loc; o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-6, -9, 8), 4.5, 1900, (1, .97, .93), sy=6); area((9, -6, -3), 4, 520, (.35, .62, 1)); area((0, -4, 13), 10, 500, (.6, .8, 1), sy=3); area((7, -9, 5), 1.3, 260, (1, 1, 1), sy=5)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = lin('#16345f'); W.node_tree.nodes['Background'].inputs[1].default_value = .35
wall = mat('wall', lin('#0b3a8f'), 1); wall.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 2.2, 0), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(wall)

S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = int(opt('--samples', 48)); c.use_adaptive_sampling = True; c.adaptive_threshold = .045; c.use_denoising = True; c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, int(opt('--scale', 100)); S.render.fps = FPS; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .5; S.render.use_persistent_data = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 95
os.makedirs(out, exist_ok=True)
for f in frames: S.frame_set(f); S.render.filepath = os.path.join(os.path.abspath(out), 'e%03d.jpg' % f); bpy.ops.render.render(write_still=True)
