import numpy as np, pickle
from PIL import Image
import os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sprites')+'/'; Z=os.environ['HAIR_DESIGNS'].rstrip('/')+'/'
HAIR={'najwa':['472b2c','693a34','894a3d','a65d48','cc8063'],'daffa':['38282b','573333','74403a','925244','ac6853']}
figs={'fem':[(62,118),(410,118),(738,118),(37,795),(410,795),(774,795)],'male':[(75,61),(468,61),(829,61),(56,694),(462,694),(837,694)]}
init=pickle.load(open('fit4.pkl','rb'))
res={}
for sx,src,nm in [('fem','fem.png','najwa'),('male','male.png','daffa')]:
    a=np.asarray(Image.open(Z+src).convert('RGB')).astype(float); Hh,Ww,_=a.shape
    S=np.asarray(Image.open(W+nm+'-atlas.png').convert('RGBA')).astype(int)[0:56,0:80]
    hs=set(int(h,16) for h in HAIR[nm]); col=(S[...,0]<<16)|(S[...,1]<<8)|S[...,2]
    hairm=np.isin(col,list(hs))&(S[...,3]>0)
    # neighbourhood of hair (dilate 1) excluded
    near=hairm.copy()
    for d in [(1,0),(-1,0),(0,1),(0,-1)]: near|=np.roll(hairm,d,(0,1))
    ys,xs=np.nonzero((S[...,3]>0)&~near)
    # also background px around body as reference? use only body/face
    ref=S[ys,xs,:3].astype(float)
    out=[]
    for k,(x0,y0) in enumerate(figs[sx]):
        dx,dy=init[sx][k][0],init[sx][k][1]; X0,Y0=max(0,x0-40),max(0,y0-40)
        p0=12.7 if sx=='fem' else 12.2
        def err(px,py,ox,oy):
            u=(ox+(xs+.5)*px).astype(int); v=(oy+(ys+.5)*py).astype(int)
            ok=(u>=0)&(u<Ww)&(v>=0)&(v<Hh)
            d=np.abs(a[np.clip(v,0,Hh-1),np.clip(u,0,Ww-1)]-ref).sum(1); d=np.minimum(d,90); d[~ok]=90
            return d.mean()
        best=(1e9,)
        ox0=X0-dx*p0; oy0=Y0-dy*p0
        for px in np.arange(p0-0.6,p0+0.6,0.04):
            for py in np.arange(p0-0.8,p0+0.6,0.04):
                for ox in np.arange(ox0-20,ox0+20,2):
                    for oy in np.arange(oy0-20,oy0+20,2):
                        e=err(px,py,ox,oy)
                        if e<best[0]: best=(e,px,py,ox,oy)
        e,px,py,ox,oy=best
        for px2 in np.arange(px-0.05,px+0.05,0.01):
            for py2 in np.arange(py-0.05,py+0.05,0.01):
                for ox2 in np.arange(ox-2,ox+2,0.5):
                    for oy2 in np.arange(oy-2,oy+2,0.5):
                        e2=err(px2,py2,ox2,oy2)
                        if e2<best[0]: best=(e2,px2,py2,ox2,oy2)
        print(sx,k+1,'err %.1f'%best[0],'p %.2f %.2f o %.1f %.1f'%best[1:],flush=True)
        out.append(best)
    res[sx]=out
pickle.dump(res,open('reg.pkl','wb'))
