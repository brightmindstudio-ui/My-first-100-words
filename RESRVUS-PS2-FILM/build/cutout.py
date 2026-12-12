"""Cut the character poses out of the reference sheets with rembg (isnet-general-use),
then remove floor shadows. Saves RGBA sprites in sprites/."""
import numpy as np, os
from PIL import Image
from rembg import remove, new_session
S=new_session('isnet-general-use'); R='../assets/references/'; O='sprites/'
os.makedirs(O,exist_ok=True)
def cut(img, box, name):
    crop=img.crop(box).convert('RGB')
    out=remove(crop, session=S, post_process_mask=True)
    a=np.array(out)[...,3]
    a=np.where(a>20,a,0).astype(np.uint8)
    rgba=np.dstack([np.array(crop),a]); ys,xs=np.where(a>20)
    rgba=rgba[ys.min():ys.max()+1, xs.min():xs.max()+1]
    Image.fromarray(rgba).save(O+name+'.png'); print(name, rgba.shape)
P=Image.open(R+'char_protagonist_black_suit.jpg'); W=P.width//4
for i,n in enumerate(['front','three_q','side','back']): cut(P,(i*W,30,(i+1)*W,1060),'yas_'+n)
for i,n in enumerate(['neutral','worried','surprised','smile']): cut(P,(i*W+20,1070,(i+1)*W-20,1449),'yas_face_'+n)
Q=Image.open(R+'char_owner_beige.jpg')
for i,n in enumerate(['front','three_q','side','back']): cut(Q,(i*W,40,(i+1)*W,1449),'nad_'+n)
B=Image.open(R+'char_robot.jpg')
for i,n in enumerate(['front','three_q','side','back']): cut(B,(i*W,40,(i+1)*W,880),'bot_'+n)
for i,n in enumerate(['happy','open','skeptic','wink']): cut(B,(i*W,900,(i+1)*W,1449),'bot_face_'+n)
PH=Image.open(R+'prop_phone.jpg'); cut(PH,(0,0,PH.width,PH.height),'prop_phone')
PR=Image.open(R+'props.jpg')
cut(PR,(150,150,1000,900),'prop_ringing_phone'); cut(PR,(1250,150,2250,850),'prop_notebook')
cut(PR,(150,1150,850,1650),'prop_bell')
