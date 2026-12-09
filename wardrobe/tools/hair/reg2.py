import numpy as np, pickle
from PIL import Image
import os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sprites')+'/'; Z=os.environ['HAIR_DESIGNS'].rstrip('/')+'/'
HAIR={'najwa':['472b2c','693a34','894a3d','a65d48','cc8063'],'daffa':['38282b','573333','74403a','925244','ac6853']}
reg=pickle.load(open('reg.pkl','rb')); res={}
for sx,src,nm in [('fem','fem.png','najwa'),('male','male.png','daffa')]:
    a=np.asarray(Image.open(Z+src).convert('RGB')).astype(float); Hh,Ww,_=a.shape
    S=np.asarray(Image.open(W+nm+'-atlas.png').convert('RGBA')).astype(int)[0:56,0:80]
    col=(S[...,0]<<16)|(S[...,1]<<8)|S[...,2]
    hairm=np.isin(col,[int(h,16) for h in HAIR[nm]])&(S[...,3]>0)
    near=hairm.copy()
    for d in [(1,0),(-1,0),(0,1),(0,-1)]: near|=np.roll(hairm,d,(0,1))
    m=(S[...,3]>0)&~near; m[:12]=0; m[31:]=0; m[:,:36]=0   # face, front of the head
    ys,xs=np.nonzero(m); ref=S[ys,xs,:3].astype(float)
    out=[]
    for k,(e0,px,py,ox,oy) in enumerate(reg[sx][:]):
        def err(px,py,ox,oy):
            u=(ox+(xs+.5)*px).astype(int); v=(oy+(ys+.5)*py).astype(int)
            d=np.abs(a[np.clip(v,0,Hh-1),np.clip(u,0,Ww-1)]-ref).sum(1); return np.minimum(d,90).mean()
        best=(err(px,py,ox,oy),px,py,ox,oy)
        for _ in range(2):
            e,px,py,ox,oy=best
            for p2 in np.arange(px-0.4,px+0.41,0.04):
                for q2 in np.arange(py-0.4,py+0.41,0.04):
                    # keep the head anchor near: shift offsets so the eye stays roughly put
                    for du in np.arange(-14,14.1,1):
                        for dv in np.arange(-14,14.1,1):
                            ox2=ox+du-(p2-px)*41; oy2=oy+dv-(q2-py)*23
                            e2=err(p2,q2,ox2,oy2)
                            if e2<best[0]: best=(e2,p2,q2,ox2,oy2)
        print(sx,k+1,'face err %.1f -> %.1f'%(e0,best[0]),flush=True); out.append(best)
    res[sx]=out
pickle.dump(res,open('reg2.pkl','wb'))
