"""Renders the pointing hand of the iPhone reel with Blender (pip install bpy). Only needed to change the pose or the skin.
Sources, both CC0: body mesh + rig from MakeHuman/MPFB (PyPI wheel `anny`), skin from MakeHuman (npm `ara3d-data`).
  python3 scripts/iphone_hand.py -- <out>/k0.png 2100 64 0      # last value = press 0, 0.333, 0.667, 1 -> k0..k3
  MH_DIR must hold an/anny/... (unzipped wheel) and package/assets/textures/ (unpacked npm tarball)
then: python3 scripts/iphone_hand_layers.py <out>"""
import os
import bpy,json,math,sys,gzip
from mathutils import Vector,Matrix,Quaternion
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
MH=os.environ['MH_DIR'].rstrip('/')+'/'; D=MH+'an/anny/data/mpfb2/'
bpy.ops.wm.read_factory_settings(use_empty=True)
V=[];UV=[];F=[];g=None;G={}
for l in open(D+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append(tuple(map(float,p[1:4])))
    elif p[0]=='vt': UV.append(tuple(map(float,p[1:3])))
    elif p[0]=='g': g=p[1]
    elif p[0]=='f' and g.startswith('joint'): G.setdefault(g,set()).update(int(q.split('/')[0])-1 for q in p[1:])
    elif p[0]=='f' and g=='body': F.append([tuple(int(x) if x else 0 for x in q.split('/')[:2]) for q in p[1:]])
rig=json.load(open(D+'rigs/standard/rig.default.json')); W=json.load(open(D+'rigs/standard/weights.default.json'))['weights']
bones=[b for b in rig if b.endswith('.R') and (b.startswith(('finger','metacarpal','wrist','lowerarm')))]
wv={}
for b in bones:
    for i,w in W.get(b,[]): wv.setdefault(i,{})[b]=w
tot={}
for b,l in W.items():
    for i,w in l: tot[i]=tot.get(i,0)+w
keep={i for i,d in wv.items() if sum(d.values())>.5*tot[i]}
F=[f for f in F if all(v-1 in keep for v,_ in f)]
used=sorted({v-1 for f in F for v,_ in f}); ix={v:i for i,v in enumerate(used)}
print('verts',len(used),'faces',len(F), 'scale sample',V[used[0]])
me=bpy.data.meshes.new('hand'); me.from_pydata([V[i] for i in used],[],[[ix[v-1] for v,_ in f] for f in F]); uvl=me.uv_layers.new(name='uv')
k=0
for f in F:
    for _,t in f: uvl.data[k].uv=UV[t-1]; k+=1
ob=bpy.data.objects.new('hand',me); bpy.context.collection.objects.link(ob)
for p in me.polygons: p.use_smooth=True
S=max(abs(c) for v in V for c in v)
print('obj extents',[ (min(v[a] for v in V),max(v[a] for v in V)) for a in range(3)], rig['wrist.R']['head'])
import numpy as np
def jp(e):
    if e['strategy']=='CUBE': return np.mean([V[i] for i in G[e['cube_name']]],0)
    k=[x for x in e if 'ind' in x or 'vert' in x]; return np.mean([V[i] for i in (e[k[0]] if isinstance(e[k[0]],list) else [e[k[0]]])],0)
J=lambda n:jp(rig[n]['head']); Jt=lambda n:jp(rig[n]['tail'])
P=np.array([V[i] for i in used]); 
nrm=lambda v:v/np.linalg.norm(v)
def R(ax,deg):
    a=math.radians(deg);x,y,z=nrm(ax);c,s=math.cos(a),math.sin(a);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
wr=J('wrist.R'); f=nrm(J('finger3-1.R')-wr); side=nrm(J('finger2-1.R')-J('finger5-1.R'))  # towards the index side
side=nrm(side-f*side.dot(f)); dors=np.cross(f,side)  # sign checked below
# palm side = where the fingertips bend to in the rest pose
bend=Jt('finger3-3.R')-J('finger3-1.R'); 
if bend.dot(dors)>0: dors=-dors
def posed(curl):
    """curl: {bone:(flex°, spread°)}; returns posed vertices"""
    M={}
    order=[b for b in bones]; par=lambda b:rig[b].get('parent')
    def mat(b):
        if b in M: return M[b]
        p=par(b); Mp=mat(p) if p in bones else np.eye(4)
        fl,sp=curl.get(b,(0,0)); d=nrm(Jt(b)-J(b))
        ax=np.cross(dors,d) if not b.startswith('finger1') else np.cross(nrm(dors*.45+side*.9),d)
        Rm=R(ax,fl)@R(dors,sp) if fl or sp else np.eye(3)
        T=np.eye(4);T[:3,:3]=Rm;T[:3,3]=J(b)-Rm@J(b); M[b]=Mp@T; return M[b]
    out=np.zeros_like(P);ws=np.zeros(len(P))
    H=np.c_[P,np.ones(len(P))]
    for b in bones:
        w=np.zeros(len(P))
        for i,x in W.get(b,[]):
            if i in ix: w[ix[i]]=x
        out+=w[:,None]*(H@mat(b).T)[:,:3];ws+=w
    return out/ws[:,None]
PRESS=float(A[3]) if len(A)>3 else 0
POINT={'finger2-1.R':(-4+PRESS*10,-4),'finger2-2.R':(12+PRESS*4,0),'finger2-3.R':(9-PRESS*10,0),
 'finger3-1.R':(58,0),'finger3-2.R':(74,0),'finger3-3.R':(38,0),
 'finger4-1.R':(66,0),'finger4-2.R':(78,0),'finger4-3.R':(40,0),
 'finger5-1.R':(68,0),'finger5-2.R':(72,0),'finger5-3.R':(38,0),
 'finger1-1.R':(12,0),'finger1-2.R':(16,0),'finger1-3.R':(34,0)}
def place(Q,up,back):
    """orient so f->up (approx), dors->towards camera"""
    u=nrm(np.array(up,float)); b=np.array(back,float); b=nrm(b-u*b.dot(u)); s=np.cross(u,b)
    A=np.stack([f,dors,np.cross(f,dors)]); B=np.stack([u,b,s])
    return (Q-wr)@A.T@B
OUT=A[0]; RES=int(A[1]); SPP=int(A[2])
Q=place(posed(POINT),(-.10,.97,-.16),(-.16,.2,.96))
me.vertices.foreach_set('co',Q.ravel()); me.update()
m=ob.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=3
im=bpy.data.images.load(MH+'package/assets/textures/skin_middleage_caucasian_male.jpg')
mat=bpy.data.materials.new('skin'); mat.use_nodes=True; nt=mat.node_tree; N=nt.nodes; L=nt.links; bs=N['Principled BSDF']
t=N.new('ShaderNodeTexImage'); t.image=im; t.interpolation='Cubic'
hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.12; hs.inputs['Value'].default_value=.92
L.new(t.outputs[0],hs.inputs['Color']); L.new(hs.outputs[0],bs.inputs['Base Color'])
bs.inputs['Subsurface Weight'].default_value=.35; bs.inputs['Subsurface Radius'].default_value=(.10,.045,.025); bs.inputs['Subsurface Scale'].default_value=.6
bs.inputs['Roughness'].default_value=.52; bs.inputs['Specular IOR Level'].default_value=.38
# pores and creases: texture detail + fine cells as bump
v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=95; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],v.inputs['Vector'])
bw=N.new('ShaderNodeRGBToBW'); L.new(t.outputs[0],bw.inputs[0])
b1=N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value=.6; b1.inputs['Distance'].default_value=.05; L.new(bw.outputs[0],b1.inputs['Height'])
b2=N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.28; b2.inputs['Distance'].default_value=.004; L.new(v.outputs['Distance'],b2.inputs['Height']); L.new(b1.outputs[0],b2.inputs['Normal'])
L.new(b2.outputs[0],bs.inputs['Normal']); me.materials.append(mat)
sc=bpy.context.scene; c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co
ce=np.array([0.0,.28,-.3]);mn=ce-1.35;mx=ce+1.35; print('bbox',mn,mx)
co.location=(ce[0],ce[1],ce[2]+14); c.lens=85; c.sensor_width=36; h=max(mx[1]-mn[1],mx[0]-mn[0])*1.08; c.angle=2*math.atan(h/2/14)
def area(loc,size,power,col):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('a',l); o.location=Vector(ce)+Vector(loc); o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-9,5,5),7,900,(1,.98,.95)); area((6,7,3),5,260,(1,.93,.86)); area((0,2,-6),4,160,(.95,.97,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.78,.82,1); w.node_tree.nodes['Background'].inputs[1].default_value=.38
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.render.film_transparent=True
RX=int(RES*.56); sc.render.resolution_x=RX; sc.render.resolution_y=RES; sc.view_settings.view_transform='AgX'; sc.render.filepath=OUT; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
i=int(np.argmax(Q[:,1])); u=wc(sc,co,Vector(Q[i])); json.dump({'tip':[u.x*RX,(1-u.y)*RES]},open(OUT[:-4]+'.json','w'))
bpy.ops.render.render(write_still=True)
