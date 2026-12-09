# 4 head: each design's head (sprite px x 16..57, y 6..45) sampled on its own local grid of pixel edges (a DP over
# colour edges, gaps 9..16 design px), one median per block; writes head.pkl and head_cmp.png
import numpy as np, pickle
from PIL import Image, ImageDraw
import os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sprites')+'/'; Z=os.environ['HAIR_DESIGNS'].rstrip('/')+'/'
reg=pickle.load(open('reg2.pkl','rb'))
def edges(sub,axis): return (np.abs(np.diff(sub,axis=axis)).sum(2)).sum(1-axis)
def dp(e,p0,lam=0.15,gmin=9,gmax=16):
    n=len(e); e=e/(e.max()+1e-9); best=np.full(n,-1e9); prev=np.full(n,-1,int)
    for i in range(n):
        if i<=gmax: best[i]=e[i]
        for g in range(gmin,gmax+1):
            j=i-g
            if j>=0:
                v=best[j]+e[i]-lam*(g-p0)**2
                if v>best[i]: best[i]=v; prev[i]=j
    i=int(np.argmax(best[-(gmax+1):]))+n-(gmax+1); r=[]
    while i>=0: r.append(i); i=prev[i]
    return np.array(r[::-1])
X0,X1,Y0,Y1=16,58,6,46     # the head window, in sprite px
out={}; tiles=[]
for sx,src in [('fem','fem.png'),('male','male.png')]:
    a=np.asarray(Image.open(Z+src).convert('RGB')).astype(int); A=Image.open(Z+src).convert('RGB')
    for k in range(6):
        e,px,py,ox,oy=reg[sx][k]
        u0,u1=max(0,int(ox+X0*px)),int(ox+X1*px); v0,v1=int(oy+Y0*py),int(oy+Y1*py)
        sub=a[v0:v1,u0:u1]
        xs=dp(edges(sub,1),px); ys=dp(edges(sub,0),py)
        o=np.zeros((len(ys)-1,len(xs)-1,3),np.uint8)
        for j in range(len(ys)-1):
            for i in range(len(xs)-1):
                b=sub[ys[j]+2:ys[j+1]-1, xs[i]+2:xs[i+1]-1].reshape(-1,3)
                if len(b)==0: b=sub[ys[j]:ys[j+1]+1, xs[i]:xs[i+1]+1].reshape(-1,3)
                o[j,i]=np.median(b,0)
        out[(sx,k)]=(o,xs+u0,ys+v0)
        d=A.crop((u0,v0,u1,v1)); sc=10
        g=Image.fromarray(o).resize((o.shape[1]*sc,o.shape[0]*sc),Image.NEAREST)
        d=d.resize((int(d.width*g.height/d.height),g.height),Image.LANCZOS)
        t=Image.new('RGB',(d.width+g.width+6,g.height)); t.paste(d,(0,0)); t.paste(g,(d.width+6,0))
        ImageDraw.Draw(t).text((3,3),f'{"cewek" if sx=="fem" else "cowok"} {k+1}',fill=(255,255,0)); tiles.append(t)
pickle.dump(out,open('head.pkl','wb'))
w=max(t.width for t in tiles); h=max(t.height for t in tiles); S=Image.new('RGB',(w*3+20,(h+8)*4))
for i,t in enumerate(tiles): S.paste(t,((i%3)*(w+10),(i//3)*(h+8)))
S.save('head_cmp.png'); print(S.size)
