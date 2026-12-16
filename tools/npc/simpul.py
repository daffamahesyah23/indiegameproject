# Bang Simpul, built from the user's own Daffa frames (baked by the wardrobe: Messy hair, Raven, Brown skin, Outfit 5
# with its belt, pouch and strap): the leather of the strap, belt and pouch recoloured step for step to rope, so a rope
# crosses his chest and a coil hangs at his hip (the rope keeper's "gulungan tali"). Only those colours change.
import sys
from PIL import Image
src, out = sys.argv[1:3]
A = Image.open(src).convert('RGBA'); P = A.load()
LEATHER = [0x24140e, 0x3a2216, 0x523220, 0x6c442a, 0x86583a]
ROPE = [0x5e4c32, 0x8a7650, 0xb8a070, 0xd6c290, 0xeedfae]
rgb = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255)
M = {rgb(a): rgb(b) for a, b in zip(LEATHER, ROPE)}
n = 0
for y in range(A.height):
  for x in range(A.width):
    p = P[x, y]
    if p[3] and p[:3] in M: P[x, y] = M[p[:3]] + (255,); n += 1
print('rope px', n)
A.save(out)
