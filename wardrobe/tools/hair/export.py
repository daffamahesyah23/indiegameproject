# 6 export: sprites/hair-<body>.png, 400x112: one 80x56 cell per style 2..6; row 0 the hair, row 1 the face and what is
# under the sprite's own hair
import os, pickle, sys, numpy as np
from PIL import Image
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sprites'); b=pickle.load(open('build2.pkl','rb'))
for sx,nm in (('fem','female'),('male','male')):
    im=np.zeros((112,400,4),np.uint8)
    for s in range(1,6):
        new,F,dx,dy,D,neck=b[sx][s]
        for r,L in ((0,new),(1,F)):
            m=L>=0; c=np.where(m,L,0)
            blk=im[r*56:(r+1)*56,(s-1)*80:s*80]
            blk[...,0]=np.where(m,(c>>16)&255,0); blk[...,1]=np.where(m,(c>>8)&255,0); blk[...,2]=np.where(m,c&255,0); blk[...,3]=np.where(m,255,0)
    Image.fromarray(im,'RGBA').save(f'{out}/hair-{nm}.png')
