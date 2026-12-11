# 5 build: per style, the sampled head in the sprite's colours, its eye found (the glint, or for a glint thinner than a
# px the eye's brown) and put on the sprite's eye (41,23); split into the hair (its ramp and outline) and the face (skin,
# the eye's lines and brown, and what shows where the sprite's own hair was); writes build2.pkl
import os, numpy as np, pickle
from collections import deque
from PIL import Image, ImageDraw
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sprites')+'/'
HAIR={'najwa':['472b2c','693a34','894a3d','a65d48','cc8063'],'daffa':['38282b','573333','74403a','925244','ac6853']}
OL={'najwa':0x302526,'daffa':0x292328}
EYEB={'najwa':0x693a34,'daffa':0x573333}   # the brown in the sprite's eye
SKIN=[0xb67457,0xe7ae88,0xf4cf9f,0xf7dbb0,0x965c4b]; GL=0xf7dbb0
N4=[(1,0),(-1,0),(0,1),(0,-1)]; N8=N4+[(1,1),(1,-1),(-1,1),(-1,-1)]
def nb(m,ds=N4):
    o=np.zeros_like(m)
    for d in ds: o|=np.roll(m,d,(0,1))
    return o
heads=pickle.load(open('head.pkl','rb')); reg=pickle.load(open('reg2.pkl','rb'))
res={}; EYEPX=[]
for sx,nm in [('fem','najwa'),('male','daffa')]:
    A=np.asarray(Image.open(W+nm+'-atlas.png').convert('RGBA')).astype(int); S=A[0:56,0:80]
    pal=np.unique(A.reshape(-1,4)[A.reshape(-1,4)[:,3]>0][:,:3],axis=0); palc=(pal[:,0]<<16)|(pal[:,1]<<8)|pal[:,2]
    col=np.where(S[...,3]>0,(S[...,0]<<16)|(S[...,1]<<8)|S[...,2],-1); alpha=col>=0
    hairc=[int(h,16) for h in HAIR[nm]]; ol=OL[nm]; hrgb=np.array([[(h>>16)&255,(h>>8)&255,h&255] for h in hairc])
    oldhair=np.isin(col,hairc)
    res[sx]=[]
    for k in range(6):
        o,xs,ys=heads[(sx,k)]; o=o.astype(int); bg=o[0,0]
        # the head's own colours only (hair, its outline, skin): no blade or strap colour is read into a face
        BODYC=[int(h,16) for h in HAIR[nm]]+[ol]+SKIN+[0xa38c69,0xae9978,0xd5c49f,0xe6d8ad,0xefe1b9,0x584739,0x866953,0xac8665,0xb59a70,0x333537,0x454745,0x626057,0x302f34,0x414044,0x5a5355]
        bp=np.array([[(v>>16)&255,(v>>8)&255,v&255] for v in BODYC]); cand=np.vstack([bp,bg[None]])
        idx=np.argmin(((o[...,None,:]-cand[None,None])**2).sum(3),2)
        c=np.where(idx==len(bp),-1,np.array(BODYC)[np.minimum(idx,len(bp)-1)])
        lum=o.sum(2)
        # the glint: a light skin px with dark right of it and under it
        g=None; ebpx=[]; e_,px_,py_,ox_,oy_=reg[sx][k]
        cx_=((xs[:-1]+xs[1:])/2-ox_)/px_-.5; cy_=((ys[:-1]+ys[1:])/2-oy_)/py_-.5
        ex=int(np.argmin(np.abs(cx_-41))); ey=int(np.argmin(np.abs(cy_-23)))   # where the sprite's glint falls
        best=None
        for y in range(ey-2,ey+3):
            for x in range(ex-2,ex+3):
                if not (0<=y<c.shape[0]-1 and 0<=x<c.shape[1]-1): continue
                if lum[y,x]>480 and lum[y,x+1]<300 and lum[y+1,x]<300 and lum[y+1,x+1]<300:
                    d=abs(x-ex)+abs(y-ey)
                    if best is None or d<best[0]: best=(d,x,y)
        if best: g=(best[1],best[2])
        else:
            # a glint thinner than a px (the braid's, the bangs'): the median read it dark. The eye's brown (its lower right
            # px, as in the sprite) finds it: the glint is one left of it and two up
            eb=EYEB[nm]; ebr=np.array([(eb>>16)&255,(eb>>8)&255,eb&255]); olr=np.array([(ol>>16)&255,(ol>>8)&255,ol&255]); cand=[]
            for y in range(ey,ey+5):
                for x in range(ex-1,ex+4):
                    v=o[y,x]
                    if 170<v.sum()<330 and v[0]-v[2]>20 and ((v-ebr)**2).sum()<((v-olr)**2).sum() and lum[y-1,x]<300 and lum[y,x-1]<300 and lum[y+1,x]>450:
                        cand.append((abs(x-1-ex)+abs(y-2-ey),x-1,y-2))
            if cand: g=min(cand)[1:]
        if g:
            c[c==GL]=0xf4cf9f; c[g[1],g[0]]=GL
            # the eye: dark px about the glint are the eye's lines or its brown (the sprite's two eye colours), not hair
            eb=EYEB[nm]; ebr=np.array([(eb>>16)&255,(eb>>8)&255,eb&255]); olr=np.array([(ol>>16)&255,(ol>>8)&255,ol&255])
            for y in range(g[1],g[1]+3):            # the eye's three rows only: the hair over it and left of it stays hair
                for x in range(g[0],g[0]+6):
                    if 0<=y<c.shape[0] and 0<=x<c.shape[1] and lum[y,x]<330 and (y,x)!=(g[1],g[0]):
                        near_skin=any(0<=y+a<c.shape[0] and 0<=x+b<c.shape[1] and c[y+a,x+b] in SKIN for a,b in N4)
                        if near_skin: c[y,x]=eb if ((o[y,x]-ebr)**2).sum()<((o[y,x]-olr)**2).sum() else ol
            ebpx=[(x,y) for y in range(g[1],g[1]+3) for x in range(g[0],g[0]+6) if c[y,x]==eb]
        # where the sample sits on the sprite: its cell centres through the head registration, the median shift
        e,px,py,ox,oy=reg[sx][k]
        cxs=((xs[:-1]+xs[1:])/2-ox)/px-.5; cys=((ys[:-1]+ys[1:])/2-oy)/py-.5
        dx=int(round(np.median(cxs-np.arange(len(cxs))))); dy=int(round(np.median(cys-np.arange(len(cys)))))
        if g and abs(g[0]+dx-41)<=2 and abs(g[1]+dy-23)<=2: dx,dy=41-g[0],23-g[1]
        D=np.full((56,80),-1)
        for y in range(c.shape[0]):
            for x in range(c.shape[1]):
                Y,X=y+dy,x+dx
                if 0<=Y<56 and 0<=X<80: D[Y,X]=c[y,x]
        EB=np.zeros((56,80),bool)
        for x,y in ebpx:
            if 0<=y+dy<56 and 0<=x+dx<80: EB[y+dy,x+dx]=True
        hr=np.isin(D,hairc)&~EB; sk=np.isin(D,SKIN); oln=D==ol
        hol=oln&nb(hr,N8)&~nb(sk,N4); hol|=oln&nb(hr,N4)&(np.arange(56)[:,None]<26)
        new=np.where(hr,D,np.where(hol,ol,-1))
        for _ in range(3):
            m=new>=0; cnt=sum(np.roll(m,d,(0,1)).astype(int) for d in N4)
            fill=(~m)&(((cnt>=3)&(~sk|(np.arange(56)[:,None]<20)))|((cnt==4)&(~sk|(np.arange(56)[:,None]<22))))&(np.arange(56)[:,None]<44)&(D!=GL)
            for y,x in zip(*np.nonzero(fill)):
                v=D[y,x]; rgbv=np.array([(v>>16)&255,(v>>8)&255,v&255]) if v>=0 else bg
                new[y,x]=hairc[int(np.argmin(((hrgb-rgbv)**2).sum(1)))] if rgbv.sum()>150 else ol
        hm=np.isin(new,hairc); cnt=sum(np.roll(hm,d,(0,1)).astype(int) for d in N4)
        for y,x in zip(*np.nonzero((new==ol)&(cnt>=3))):
            v=D[y,x]; rgbv=np.array([(v>>16)&255,(v>>8)&255,v&255]); new[y,x]=hairc[int(np.argmin(((hrgb-rgbv)**2).sum(1)))]
        new[:,53:]=-1; new[:,:12]=-1
        m=new>=0; lab=np.zeros(m.shape,int); keep=np.zeros(m.shape,bool); L=0
        for y0,x0 in zip(*np.nonzero(m)):
            if lab[y0,x0]: continue
            L+=1; q=deque([(y0,x0)]); lab[y0,x0]=L; comp=[]
            while q:
                y,x=q.popleft(); comp.append((y,x))
                for ddy,ddx in N8:
                    Y,X=y+ddy,x+ddx
                    if 0<=Y<56 and 0<=X<80 and m[Y,X] and not lab[Y,X]: lab[Y,X]=L; q.append((Y,X))
            if len(comp)>2 and any(26<=x<=54 and y<30 for y,x in comp):   # no stray px
                for y,x in comp: keep[y,x]=True
        new[~keep]=-1
        # a strand thinner than a px in the design comes out as a 1 px line hanging in the air under the hair (the tail's,
        # "1 pix aja tuh di laki laki kuncir"): a run of 2 px or more, 1 px wide, with nothing left, right or under it, goes
        air=(D<0)&(new<0)
        for y in range(26,55):
            for x in range(1,79):
                if new[y,x]<0 or not (air[y,x-1] and air[y,x+1] and air[y+1,x]): continue
                run=[(x,y)]
                while new[run[-1][1]-1,x]>=0 and air[run[-1][1]-1,x-1] and air[run[-1][1]-1,x+1]: run.append((x,run[-1][1]-1))
                if len(run)>=2:
                    for X,Y in run: new[Y,X]=-1; air[Y,X]=True
                    print(sx,k+1,'strand removed',run)
        # the face: skin joined to the eye's glint, and the lines in it and round it, above the collar
        neck=int(np.nonzero(np.isin(col[:,36:46],[0xd5c49f,0xe6d8ad,0xae9978,0xa38c69,0xefe1b9,0x866953,0xac8665,0x584739,0xb59a70]).any(1))[0][0])
        face=np.zeros((56,80),bool); q=deque()
        for y in range(19,28):
            for x in range(37,46):
                if D[y,x] in SKIN and new[y,x]<0: face[y,x]=True; q.append((y,x))
        while q:
            y,x=q.popleft()
            for ddy,ddx in N4:
                Y,X=y+ddy,x+ddx
                if 0<=Y<neck and 0<=X<80 and not face[Y,X] and D[Y,X] in SKIN and new[Y,X]<0: face[Y,X]=True; q.append((Y,X))
        fl=np.isin(D,[ol,0x3c3530,0x302f34,0x332d2c])&nb(face,N4)&(new<0)&(np.arange(56)[:,None]<neck)   # the eye's and the face's lines
        F=np.where(face,D,np.where(fl,ol,-1))
        # what shows where the sprite's own hair was (a chin, an ear, the shirt's back), below the face too
        oldol=(col==ol)&nb(oldhair,N8)&~nb(alpha&~oldhair&(col!=ol),N4)
        OKC=SKIN+[ol]+[0xa38c69,0xae9978,0xd5c49f,0xe6d8ad,0xefe1b9,0x584739,0x866953,0xac8665,0xb59a70]
        under=(oldhair|oldol)&(new<0)&(F<0)&np.isin(D,OKC)&(np.arange(56)[:,None]>=25)   # a chin, the shirt's back: never above the eyes
        F=np.where(under,D,F)
        new[EB]=-1; F[EB]=D[EB]          # the eye's brown is the face's, as in the sprite
        # a forehead seen through a gap in the fringe ends, after the downsizing, in one px of the darkest skin shade with
        # hair left, right and over it: a dot on the brow ("itu jidatnya loh maksud gw yg di kuncir cowok"). It is hair
        # Any skin shade so walled in is such a tip, taken top down, so a gap that opens onto the brow below stays a gap.
        # A lone light hair px beside such a tip (lit only by the gap, no hair as light round it) goes dark with it
        lum=lambda c:((c>>16)&255)*3+((c>>8)&255)*6+(c&255)
        for y in range(1,23):
            for x in range(1,79):
                if not (new[y-1,x]>=0 and new[y,x-1]>=0 and new[y,x+1]>=0): continue
                lit=any(new[y,X]>=0 and new[y-1,X]>=0 and lum(new[y,X])>lum(new[y-1,x]) for X in (x-1,x+1))   # a light hair px beside it
                if F[y,x] in (0xb67457,0x965c4b) or (F[y,x] in SKIN and lit):
                    new[y,x]=new[y-1,x]; F[y,x]=-1   # the hair over it, carried down: no light dot either
                    print(sx,k+1,'brow tip to hair',(x,y),'%06x'%new[y,x])
                    for X in (x-1,x+1):
                        c=new[y,X]
                        if c<0 or new[y-1,X]<0 or lum(c)<=lum(new[y,x]): continue
                        if any(new[Y2,X2]>=0 and lum(new[Y2,X2])>=lum(c) for Y2,X2 in ((y-1,X),(y+1,X),(y,X-1),(y,X+1)) if (Y2,X2)!=(y,x)): continue
                        new[y,X]=new[y-1,X]; print(sx,k+1,'lone light hair by it',(X,y),'%06x'%c,'->','%06x'%new[y,X])
        # skin sampled as hair: the design's chin shade and ear came out in the hair's light tones, so they took the hair
        # colour when it changed ("di bagian dagu dan telinga itu kalo ganti warna rambut dia berubah warna juga"). A light
        # hair px below the eye where the sprite itself has skin is the sprite's skin, in the face layer (as in the other
        # styles); a light px beside one in its row (the chin line's end over the old hair) is the chin's shade
        light=hairc[3:]
        moved=np.zeros((56,80),bool)
        for y in range(24,56):
            for x in range(80):
                if new[y,x] in light and col[y,x] in SKIN: F[y,x]=col[y,x]; new[y,x]=-1; moved[y,x]=True
        for y in range(24,56):
            for x in range(80):
                if not moved[y,x]: continue
                for X in (x-1,x+1):
                    while 0<=X<80 and new[y,X] in light:
                        F[y,X]=0xb67457; new[y,X]=-1; moved[y,X]=True; print(sx,k+1,'chin shade',(X,y)); X+=X-x
                print(sx,k+1,'skin out of the hair',(x,y),'%06x'%F[y,x])
        # the forehead in a gap of the fringe, sampled as a lone light hair px over the face: it kept its light tone when
        # the skin changed ("when changing skin theres white spot pixel on the forehead"). It is the face's, in the
        # sprite's skin (or the skin under it)
        for y in range(10,24):
            for x in range(1,79):
                if new[y,x] not in light or F[y+1,x] not in SKIN: continue
                if any(new[y+a,x+b] in light for a,b in N4): continue
                F[y,x]=col[y,x] if col[y,x] in SKIN else F[y+1,x]; new[y,x]=-1
                print(sx,k+1,'forehead in the fringe',(x,y),'%06x'%F[y,x])
        # an ear left behind the face, walled in by the design's hair on every side (1-3 px of skin in the back of the
        # head: "dibagian rambut belakang ada titik warnanya jadi warna kulit"): the hair goes over it, in the hair's tone
        # beside it
        seen=np.zeros((56,80),bool)
        for y0 in range(22,44):
            for x0 in range(1,36):
                if seen[y0,x0] or F[y0,x0] not in SKIN: continue
                comp=[(y0,x0)]; st=[(y0,x0)]; seen[y0,x0]=True
                while st:
                    y,x=st.pop()
                    for a,b in N4:
                        Y,X=y+a,x+b
                        if 0<=Y<56 and 0<=X<80 and not seen[Y,X] and F[Y,X] in SKIN: seen[Y,X]=True; comp.append((Y,X)); st.append((Y,X))
                rim=[(y+a,x+b) for y,x in comp for a,b in N4 if (y+a,x+b) not in comp]
                if len(comp)>3 or not all(new[Y,X]>=0 for Y,X in rim): continue
                tones=[new[Y,X] for Y,X in rim if new[Y,X] in hairc]
                v=max(set(tones),key=tones.count) if tones else hairc[0]
                for y,x in comp: new[y,x]=v; F[y,x]=-1
                print(sx,k+1,'ear under the hair',[(x,y) for y,x in comp],'->','%06x'%v)
        # a lone light px in the hair behind the face or low down (a braid's, a strand's end) reads as a dot of skin: it
        # takes the lightest tone of the hair round it
        for y in range(24,56):
            for x in range(1,79):
                if new[y,x] not in light or (y<28 and x>35): continue
                nbv=[new[y+a,x+b] for a,b in N4 if 0<=y+a<56 and new[y+a,x+b] in hairc]
                if nbv and not any(v in light for v in nbv):
                    v=max(nbv,key=hairc.index); print(sx,k+1,'lone light hair',(x,y),'%06x'%new[y,x],'->','%06x'%v); new[y,x]=v
        if k==0: new[:]=-1; F[:]=-1
        res[sx].append((new,F,dx,dy,D,neck))
        print(sx,k+1,'shift',dx,dy,'glint',g,'hair',int((new>=0).sum()),'face',int(face.sum()),'lines',int(fl.sum()),'under',int(under.sum()),'neck',neck)
pickle.dump(res,open('build2.pkl','wb'))
