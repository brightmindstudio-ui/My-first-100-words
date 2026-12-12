"""Shared helpers for the PS2-style RESRVUS ad: materials with point-filtered
low-res textures, low-poly primitives, and render settings."""
import bpy, os, math
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TEX = os.path.join(ROOT, 'assets', 'textures')

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def coll(name, parent=None):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    p = parent or bpy.context.scene.collection
    if c.name not in [x.name for x in p.children]: p.children.link(c)
    return c

def link(obj, c):
    for uc in list(obj.users_collection): uc.objects.unlink(obj)
    c.objects.link(obj)
    return obj

_img_cache = {}
def img(name):
    if name not in _img_cache:
        i = bpy.data.images.load(os.path.join(TEX, name + '.png'), check_existing=True)
        _img_cache[name] = i
    return _img_cache[name]

def mat(name, color=(0.8, 0.8, 0.8), tex=None, scale=(1, 1), rough=0.8, metal=0.0,
        emit=None, emit_strength=0.0, spec=0.25, alpha_tex=False):
    """Principled material; optional point-filtered texture with UV scale."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(tex); t.interpolation = 'Closest'
        if scale != (1, 1):
            tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (scale[0], scale[1], 1)
            nt.links.new(tc.outputs['UV'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], t.inputs['Vector'])
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if alpha_tex:
            nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    else:
        b.inputs['Base Color'].default_value = (*color, 1)
    if emit is not None:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = emit_strength
        if tex: nt.links.new(nt.nodes['Image Texture'].outputs['Color'], b.inputs['Emission Color'])
    return m

def setmat(obj, m):
    obj.data.materials.clear(); obj.data.materials.append(m); return obj

def flat(obj):
    for p in obj.data.polygons: p.use_smooth = False
    return obj

def smooth(obj):
    for p in obj.data.polygons: p.use_smooth = True
    return obj

def box(name, size, loc, m=None, c=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if m: setmat(o, m)
    if c: link(o, c)
    return flat(o)

def cyl(name, r, h, loc, m=None, c=None, verts=8, rot=(0, 0, 0), r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    if m: setmat(o, m)
    if c: link(o, c)
    return o

def sphere(name, r, loc, m=None, c=None, seg=10, rings=7, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    if m: setmat(o, m)
    if c: link(o, c)
    return o

def plane(name, size, loc, rot, m=None, c=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if m: setmat(o, m)
    if c: link(o, c)
    return o

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def render_settings(scene, w=360, h=640, engine='BLENDER_EEVEE', samples=8):
    """PS2 look: low internal resolution, few AA samples, no motion blur.
    Final frames are upscaled 3x with nearest-neighbour in post."""
    scene.render.engine = engine
    scene.render.resolution_x = w; scene.render.resolution_y = h; scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.render.film_transparent = False
    scene.render.filter_size = 0.6
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.render.image_settings.file_format = 'PNG'
    if engine == 'BLENDER_EEVEE':
        e = scene.eevee
        e.taa_render_samples = samples
        for k, v in [('use_shadows', True), ('use_raytracing', True), ('use_gtao', False), ('use_bloom', False)]:
            if hasattr(e, k): setattr(e, k, v)
        if hasattr(e, 'shadow_resolution_scale'): e.shadow_resolution_scale = 0.5

def fcurves(idblock):
    """All F-curves of an ID's action (Blender 4.4+ layered actions and legacy)."""
    ad = getattr(idblock, 'animation_data', None)
    if not ad or not ad.action: return []
    act = ad.action
    if hasattr(act, 'layers') and len(act.layers):
        out = []
        for layer in act.layers:
            for strip in layer.strips:
                for cb in strip.channelbags: out.extend(cb.fcurves)
        return out
    return list(getattr(act, 'fcurves', []))
