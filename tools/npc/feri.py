# Bang Feri, built from the user's own Daffa frames (baked by the wardrobe: Messy hair, Raven, Brown skin, the
# minimarket uniform): a moustache under the nose, placed from the eye's glint in every frame, so it follows the
# user's own animation px for px. Nothing else of the frame changes.
import sys
from PIL import Image
src, out, prev = sys.argv[1:4]
A = Image.open(src).convert('RGBA'); P = A.load(); CW, CH = 80, 56
cols, rows = A.width // CW, A.height // CH
# the glint: the eye's lightest px, the same colour in every frame of the face (read from idle col 0)
def head_px(r, c):
  for y in range(r*CH, r*CH + 30):
    for x in range(c*CW + 20, c*CW + 60):
      if P[x, y][3]: yield x, y, P[x, y][:3]
lum = lambda p: p[0]*0.3 + p[1]*0.59 + p[2]*0.11
GL = max((p for _, _, p in head_px(0, 0)), key=lum)
hair = sorted({p for _, _, p in head_px(0, 0) if p[2] > p[0] and lum(p) < 90}, key=lum)
MO = hair[0] if hair else (40, 40, 52)
print('glint', GL, 'moustache', MO)
n = 0
glint = {}
for r in range(rows):
  for c in range(cols):
    g = [(x, y) for x, y, p in head_px(r, c) if p == GL]
    if len(g) == 1: glint[r, c] = (g[0][0] - c*CW, g[0][1])
for r in range(rows):
  for c in range(cols):
    if not any(P[x, y][3] for x, y in ((c*CW + i, r*CH + j) for i in range(CW) for j in range(CH))): continue
    # a shut or half-shut eye has no glint: those frames are pose A (col 0) with the eyes closed, so col 0's place
    g = glint.get((r, c)) or (glint.get((r, 0)) if c in (7, 8) else None)
    if not g: continue
    gx, gy = g[0] + c*CW, g[1]
    for dx in (1, 2, 3): P[gx + dx, gy + 4] = MO + (255,)
    P[gx + 2, gy + 5] = MO + (255,)
    n += 1
print('frames with a moustache', n)
A.save(out)
pv = Image.new('RGBA', (CW*4, CH), (40, 36, 48, 255))
for i, (r, c) in enumerate([(0, 0), (0, 4), (0, 7), (7, 2)]): pv.alpha_composite(A.crop((c*CW, r*CH, c*CW+CW, r*CH+CH)), (i*CW, 0))
pv.crop((0, 4, CW*4, 54)).resize((CW*4*6, 50*6), Image.NEAREST).save(prev)
