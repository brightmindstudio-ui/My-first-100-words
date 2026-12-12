import bpy, sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'characters'))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'environments'))
from ps2lib import *
import character as ch, barbershop as bs
reset()
s = bpy.context.scene
bs.build(); bs.lights('day')
b = ch.build('barber', ch.BARBER); b.location = (0.8, 1.2, 0)
ch.pose(b, {'upperarm.R': (60, 0, 0), 'upperarm.L': (0, 0, 60), 'forearm.L': (0,0,0), 'head': (0, 0, 30)})
cam = bpy.data.objects.new('Cam', bpy.data.cameras.new('Cam')); s.collection.objects.link(cam); s.camera = cam
cam.data.lens = 26
render_settings(s, 360, 640)
out = sys.argv[sys.argv.index('--')+1]
for i, (loc, tgt) in enumerate([((0.8, -0.6, 1.3), (0.8, 1.2, 1.1)), ((1.6, 0.2, 1.7), (-0.3, 3.0, 1.0)), ((-1.0, -1.2, 2.2), (0.5, 3.5, 0.8))]):
    cam.location = loc; look_at(cam, tgt); s.render.filepath = f'{out}/t{i}.png'; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__), '..', 'scenes', 'test_rig.blend'))
