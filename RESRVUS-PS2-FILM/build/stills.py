import sys, numpy as np, cv2
import film
tall = sys.argv[1]=='tall'
ts=[float(x) for x in sys.argv[3].split(',')]
ims=[]
for T in ts:
    f=film.final_frame(int(T*30),tall); s=0.25 if not tall else 0.2
    f=cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); cv2.putText(f,f'{T:.1f}',(8,22),0,0.6,(255,255,0),2); ims.append(f)
cols=5 if not tall else 9
rows=[np.hstack(ims[i:i+cols]+[np.zeros_like(ims[0])]*(cols-len(ims[i:i+cols]))) for i in range(0,len(ims),cols)]
cv2.imwrite(sys.argv[2],cv2.cvtColor(np.vstack(rows),cv2.COLOR_RGB2BGR))
