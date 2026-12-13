# Ibu asleep at the sewing machine, built from the user's own Najwa frames (baked by the wardrobe: low bun, Raven, Tan):
# the sit pose with the eyes shut on a stool, the head lowered forward, the forearms folded on the table over the face.
import sys, colorsys
from PIL import Image
src, out, prev = sys.argv[1], sys.argv[2], sys.argv[3]
L, HDX, HDY, FRONT, ARM0 = (int(v) for v in sys.argv[4:9])
LEGS = len(sys.argv) > 9 and sys.argv[9] == 'legs'   # the shins and sandals under the stool: left out unless asked (the table hides her lap)
A = Image.open(src).convert('RGBA'); CW, CH = 80, 56
def cell(r, c): return A.crop((c*CW, r*CH, c*CW+CW, r*CH+CH))
hexs = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
def tint(c, h, s, lk):
  _, l, _ = colorsys.rgb_to_hls(*(v/255 for v in c))
  r, g, b = colorsys.hls_to_rgb(h/360, min(0.94, l*lk), s)
  return (round(r*255), round(g*255), round(b*255))
TOP = ['a38c69', 'ae9978', 'd5c49f', 'e6d8ad', 'efe1b9']; BOT = ['333537', '454745', '626057']
MAP = {hexs(c): tint(hexs(c), 318, 0.2, 0.64) for c in TOP}            # the daster: a faded plum
MAP.update({hexs(c): tint(hexs(c), 318, 0.18, 1.25) for c in BOT})       # its hem, the same cloth in shade
def recolor(im):
  px = im.load()
  for y in range(im.height):
    for x in range(im.width):
      p = px[x, y]
      if p[3] and p[:3] in MAP: px[x, y] = MAP[p[:3]] + (255,)
  return im
sit = recolor(cell(6, 7))   # pose A, the eyes shut
OUT = hexs('302526')
P = sit.load()
pts = [(x, y, P[x, y]) for y in range(CH) for x in range(CW) if P[x, y][3]]
# the chin: the lowest row with skin in the face (the head ends there)
SK = {hexs(s) for s in ['8a5038', 'a8643f', 'd39668', 'e6b382']}
face = [(x, y) for x, y, p in pts if p[:3] in SK and y < 40]
chin = max(y for x, y in face)
fx0, fx1 = min(x for x, y in face), max(x for x, y in face)
foot = max(y for x, y, p in pts)
print('chin', chin, 'face x', fx0, fx1, 'foot', foot)
def frame(breath):
  F = Image.new('RGBA', (CW, CH)); Q = F.load()
  # the stool: a wooden seat and two legs, on the floor row of the cell (51)
  W = [hexs('2a1c14'), hexs('3a281c'), hexs('5c412c'), hexs('6e4f35')]
  sx0, sx1, sy = 30, 46, 51 - L + 1
  for x in range(sx0, sx1): Q[x, sy] = W[3] + (255,); Q[x, sy+1] = W[1] + (255,)
  for y in (range(sy+2, 52) if LEGS else ()):              # the stool's legs, hidden behind the table's front anyway
    for x in (sx0+1, sx1-2): Q[x, y] = W[2] + (255,); Q[x+1, y] = W[0] + (255,)
  # the body below the chin, lifted onto the stool; the top of the back rises a px when she breathes in. Her hands
  # leave the lap (they are on the table now: the skin there becomes the cloth), the feet leave the air (drawn below)
  cloth = MAP[hexs('d5c49f')]
  for x, y, p in pts:
    if y > chin:
      if x > FRONT: continue
      yy = y - (foot - sy) - 1 - (breath if y < chin + 6 else 0)
      c = p[:3]
      if c in SK: c = cloth
      elif c == OUT and y > chin + 4 and all(P[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) and x > 36: c = cloth
      if 0 <= yy < CH: Q[x, yy] = c + (255,)
  # the shins down to the treadle and her sandals, under the front of the stool
  SH = [hexs('8a5038'), hexs('a8643f'), hexs('d39668')]
  for y in (range(sy - 1, 50) if LEGS else ()):
    hem = y < sy + 1
    Q[FRONT - 1, y] = OUT + (255,); Q[FRONT, y] = (MAP[hexs('d5c49f')] if hem else SH[2]) + (255,); Q[FRONT + 1, y] = (MAP[hexs('a38c69')] if hem else SH[1]) + (255,); Q[FRONT + 2, y] = OUT + (255,)
  if LEGS:
    for x in range(FRONT - 1, FRONT + 4): Q[x, 50] = hexs('513d32') + (255,); Q[x, 51] = OUT + (255,)
  # the head, lowered forward toward the table
  for x, y, p in pts:
    if y <= chin:
      xx, yy = x + HDX, y - (foot - sy) - 1 + HDY - breath
      if 0 <= xx < CW and 0 <= yy < CH: Q[xx, yy] = p
  # the forearms folded on the table under the face: the sleeve's three tones, the hand at the front
  hy = chin - (foot - sy) - 1 + HDY - breath          # the chin's row, after the head moved
  hx = fx1 + HDX                                       # the face's front
  T3 = [MAP[hexs('a38c69')], MAP[hexs('d5c49f')], MAP[hexs('efe1b9')]]
  for x in range(ARM0, hx + 2):
    Q[x, hy - 2] = T3[2] + (255,); Q[x, hy - 1] = T3[1] + (255,); Q[x, hy] = T3[0] + (255,); Q[x, hy + 1] = OUT + (255,)
  # the hand, out from the sleeve, and the elbow's round end at the back
  Q[hx + 2, hy - 2] = OUT + (255,); Q[hx + 2, hy - 1] = SH[2] + (255,); Q[hx + 3, hy - 1] = SH[1] + (255,); Q[hx + 2, hy] = SH[1] + (255,); Q[hx + 3, hy] = OUT + (255,); Q[hx + 4, hy - 1] = OUT + (255,); Q[hx + 2, hy + 1] = OUT + (255,)
  Q[ARM0 - 1, hy - 1] = OUT + (255,); Q[ARM0 - 1, hy] = OUT + (255,)
  F.hy = hy
  return F
frames = [frame(0), frame(1)]
atlas = Image.new('RGBA', (800, 784))
for c in range(9): atlas.alpha_composite(frames[1 if 4 <= c <= 6 else 0], (c*CW, 0))
atlas.save(out)
# a preview at 8x on a dark ground, with the table top drawn where it would be
pv = Image.new('RGBA', (CW*2, CH), (40, 36, 48, 255))
for i, F in enumerate(frames):
  pv.alpha_composite(F, (i*CW, 0))
  for x in range(46, CW):
    for k, y in enumerate(range(frames[0].hy + 2, frames[0].hy + 6)): pv.putpixel((i*CW + x, y), (110, 79, 53, 255) if k == 0 else (74, 52, 36, 255))
print('table top row', frames[0].hy + 2)
pv.resize((pv.width*8, pv.height*8), Image.NEAREST).save(prev)
