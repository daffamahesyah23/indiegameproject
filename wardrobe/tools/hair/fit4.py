import numpy as np, pickle
from PIL import Image
import os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sprites')+'/'; Z=os.environ['HAIR_DESIGNS'].rstrip('/')+'/'
figs={'fem':[(62,118),(410,118),(738,118),(37,795),(410,795),(774,795)],'male':[(75,61),(468,61),(829,61),(56,694),(462,694),(837,694)]}
def edges(sub,axis): return (np.abs(np.diff(sub,axis=axis)).sum(2)).sum(1-axis)
def dp(e,p0,lam,gmin=10,gmax=15):
    n=len(e); e=e/e.max()
    best=np.full(n,-1e9); prev=np.full(n,-1,int)
    for i in range(n):
        if i<=gmax: best[i]=e[i]
        for g in range(gmin,gmax+1):
            j=i-g
            if j>=0:
                v=best[j]+e[i]-lam*(g-p0)**2
                if v>best[i]: best[i]=v; prev[i]=j
    i=int(np.argmax(best[-(gmax+1):]))+n-(gmax+1); r=[]
    while i>=0: r.append(i); i=prev[i]
    return np.array(r[::-1],float)
def sample(sub,xs,ys):
    o=np.zeros((len(ys)-1,len(xs)-1,3),int)
    for j in range(len(ys)-1):
        for i in range(len(xs)-1):
            y0,y1,x0,x1=int(ys[j]),int(ys[j+1]),int(xs[i]),int(xs[i+1])
            b=sub[y0+3:y1-2,x0+3:x1-2].reshape(-1,3)
            if len(b)==0: b=sub[y0:y1,x0:x1].reshape(-1,3)
            o[j,i]=np.median(b,0)
    return o
def place(o,dx,dy,bg):
    D=np.zeros((56,80,3),int); D[:]=bg
    h,w=o.shape[:2]
    ys0,xs0=max(0,dy),max(0,dx); ye,xe=min(56,dy+h),min(80,dx+w)
    D[ys0:ye,xs0:xe]=o[ys0-dy:ye-dy,xs0-dx:xe-dx]; return D
def score(o,S,bg):
    best=None
    sa=S[...,3]>0
    for dy in range(-4,16):
        for dx in range(10,34):
            D=place(o,dx,dy,bg); dm=np.abs(D-bg).sum(2)>30
            r=slice(30,52)
            e=(np.abs(S[r,:,:3]-D[r]).sum(2)*(sa[r]|dm[r])).sum()+3000*(sa[r]^dm[r]).sum()
            if best is None or e<best[0]: best=(e,dx,dy)
    return best
res={}
for sx,src,nm in [('fem','fem.png','najwa'),('male','male.png','daffa')]:
    a=np.asarray(Image.open(Z+src).convert('RGB')).astype(int)
    S=np.asarray(Image.open(W+nm+'-atlas.png').convert('RGBA')).astype(int)[0:56,0:80]
    out=[]
    for k,(x0,y0) in enumerate(figs[sx]):
        X0,Y0=max(0,x0-40),max(0,y0-40); sub=a[Y0:Y0+600,X0:X0+360]
        ex,ey=edges(sub,1),edges(sub,0); cands=[]
        for p0 in ([12.7] if sx=='fem' else [12.3]):
            for lam in [0,0.02,0.05,0.1,0.3,1.0]:
                xs,ys=dp(ex,p0,lam),dp(ey,p0 if sx=='fem' else 12.05,lam)
                o=sample(sub,xs,ys); bg=o[0,0]
                e,dx,dy=score(o,S,bg); cands.append((e,lam,dx,dy,o,bg))
        cands.sort(key=lambda c:c[0]); e,lam,dx,dy,o,bg=cands[0]
        print(sx,k+1,[ (int(c[0]),c[1]) for c in cands])
        out.append((dx,dy,place(o,dx,dy,bg),bg,lam))
    res[sx]=out
pickle.dump(res,open('fit4.pkl','wb'))
