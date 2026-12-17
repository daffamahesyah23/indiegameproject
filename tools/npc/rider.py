"""Bab 2: bapak bersepeda. Badan atas dari atlas warga (px asli dari bake wardrobe, tidak di-resample), sepeda ontel
dan kaki yang mengayuh digambar per frame dengan gaya sprite yang sama (garis luar gelap 1 px, tiga nada, cahaya dari
kiri atas). Hasilnya atlas NPC biasa (sel 80 x 56, garis kaki di baris 51 = dasar roda):
  idle : berhenti, kaki depan menapak tanah, kaki belakang di pedal (napas dari baris idle warga)
  talk : sama, kepala dari baris talk (mulut bergerak)
  walk : mengayuh, 8 frame satu putaran engkol; jari roda berputar 1/24 putaran per frame, rantai bergerak
  run  : mengayuh cepat (sama dengan walk, diputar lebih cepat oleh fps baris run)

python3 -I tools/npc/rider.py assets/characters/npc/warga.png assets/characters/npc/sepeda.png [pratinjau.png]
"""
import sys, math
from PIL import Image

W, H = 80, 56
ROWS = {'idle': (0, 8), 'walk': (1, 8), 'run': (2, 8), 'jump': (3, 4), 'fall': (4, 4), 'land': (5, 4), 'sit': (6, 8), 'talk': (7, 8),
        'hurt': (8, 4), 'light': (9, 8), 'heavy': (10, 10), 'guard': (11, 6), 'dodge': (12, 8), 'defeat': (13, 8)}
h = lambda q: (q[0] << 16) | (q[1] << 8) | q[2]
rgba = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255, 255)

O = 0x292328                                   # the outline of the user's figures
FR = (0x5e8a72, 0x3e6a54, 0x284a3a)            # the frame: an ontel's dark green, lit, mid, shade
CH = (0xe4e8ea, 0xaeb4b8, 0x6e767c)            # chrome: rims, bars, the crank
TY = (0x4a4448, 0x2e2a2e, 0x1c1a1e)            # tyres
SP = 0x7e868c                                  # spokes
LE = (0xa8703e, 0x7a4c28)                      # the leather saddle and grips
BA = (0xd8b878, 0xb8944e, 0x8a6a34)            # the rattan basket
PANTS = (0x272930, 0x1e1f24, 0x16181b)            # warga's trousers: lit edge, cloth, shade (his own colours)
PANTS_FAR = (0x1e1f24, 0x18191d, 0x121316)
BOOT = (0x332d2c, 0x53423a)                    # his boots and the lace

CX = 40                                        # the cell's centre: the middle of the bicycle
# sized to the rider's own legs (warga's: belt row 40 to the soles at 51, 11 px): the saddle at his hip's height and
# the cranks within reach, so the legs keep their length; the bicycle scaled to them, not the legs to the bicycle
RW = (CX - 9, 45)                              # rear hub
FW = (CX + 10, 45)                             # front hub
BB = (CX - 1, 47)                              # the crank's centre (dropped below the hubs, as an ontel's is)
SEAT = (CX - 4, 39)                            # the top of the saddle
HIP = (CX - 4, 38)                             # where the rider sits
GRIP = (CX + 6, 35)
LEG = (4, 3)                                   # thigh and shin to the ankle, px: warga's own (hip to sole 9 with the boot)


class Cell:
    def __init__(s): s.c = {}
    def put(s, x, y, col):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H: s.c[(x, y)] = col
    def line(s, a, b, col, w=1):
        n = max(abs(b[0] - a[0]), abs(b[1] - a[1]), 1)
        for k in range(int(n) + 1):
            x = a[0] + (b[0] - a[0]) * k / n; y = a[1] + (b[1] - a[1]) * k / n
            for i in range(w): s.put(x + (i if abs(b[0] - a[0]) < abs(b[1] - a[1]) else 0), y + (0 if abs(b[0] - a[0]) < abs(b[1] - a[1]) else i), col)


def wheel(c, hub, f):
    """a wheel: a tyre two tones (its upper left lit), a chrome rim inside it, eight spokes that step round 1/16 of a
    turn each frame, the hub; a mudguard over the top half"""
    cx, cy = hub
    for y in range(-7, 8):
        for x in range(-7, 8):
            d = math.hypot(x, y)
            if 5.0 < d <= 6.1: c.put(cx + x, cy + y, TY[0] if x + y < -3 else TY[1] if x + y < 4 else TY[2])
            elif 4.3 < d <= 4.95: c.put(cx + x, cy + y, CH[1] if x + y < 0 else CH[2])
    for k in range(2):       # four spokes (two lines through the hub), stepping round 1/16 of a turn a frame
        a = (k / 2 + f / 16) * math.pi
        for r in (2, 3):
            for sgn in (1, -1):
                c.put(cx + sgn * math.cos(a) * r, cy + sgn * math.sin(a) * r, SP)
    c.put(cx, cy, CH[0]); c.put(cx + 1, cy, CH[2])
    for k in range(60):      # the mudguard: an arc a px off the tyre over its top, lit on the left
        a = math.pi * 1.08 + k / 59 * math.pi * 0.84
        c.put(cx + math.cos(a) * 7.1, cy + math.sin(a) * 7.1, FR[0] if k < 30 else FR[1])


def leg(c, hip, foot, tones, thigh=LEG[0], shin=LEG[1], toe=1):
    """a leg as warga's own: trousers 4 px thick (a lit edge, the cloth, a shade edge: his colours), two bones to the
    ankle with the knee forward, and his boot, 4 x 3 with the lace px, its sole on the pedal (foot)"""
    ank = (foot[0], foot[1] - 3)
    dx, dy = ank[0] - hip[0], ank[1] - hip[1]; d = max(1e-3, math.hypot(dx, dy)); d2 = min(d, thigh + shin - 0.01)
    a = math.atan2(dy, dx); cosk = (thigh * thigh + d2 * d2 - shin * shin) / (2 * thigh * d2)
    k = a - math.acos(max(-1, min(1, cosk)))       # the knee bends forward: the thigh turns to the right side
    knee = (hip[0] + math.cos(k) * thigh, hip[1] + math.sin(k) * thigh)
    for (p, q) in ((hip, knee), (knee, ank)):
        n = max(abs(q[0] - p[0]), abs(q[1] - p[1]), 1)
        flat = abs(q[0] - p[0]) > abs(q[1] - p[1])
        for s_ in range(int(n) + 1):
            x = round(p[0] + (q[0] - p[0]) * s_ / n); y = round(p[1] + (q[1] - p[1]) * s_ / n)
            for i in range(4):                      # 4 thick: across a steep bone, down a flat one
                col = tones[0] if i == 0 else tones[2] if i == 3 else tones[1]
                if flat: c.put(x, y - 1 + i, col)
                else: c.put(x - 1 + i, y, col)
    fx, fy = foot
    for j in range(3):
        for i in range(4): c.put(fx - 1 + i, fy - j, BOOT[1] if (i, j) == (1, 1) else BOOT[0])
    return knee


def frame_parts(c, f, pedal_a):
    """the bicycle's frame, crank, chain, saddle, bars and basket"""
    # chain: the top run and the bottom run between the chainring and the rear sprocket, links stepping with the crank
    for x in range(RW[0], BB[0] + 1):
        if (x + f) % 2: c.put(x, BB[1] - 3 + (1 if x < RW[0] + 3 else 0), CH[2])
        c.put(x, BB[1] + 2 - (0 if x > RW[0] + 2 else 1), CH[2] if (x - f) % 2 else TY[1])
    # chain stays and seat stays, seat tube, top tube, down tube, head tube, fork (HT: the head tube's top)
    HT = (CX + 7, 38)
    c.line(RW, BB, FR[1]); c.line((SEAT[0] + 1, SEAT[1] + 2), RW, FR[1])
    c.line((SEAT[0] + 1, SEAT[1] + 1), BB, FR[0]); c.line((SEAT[0] + 2, SEAT[1] + 1), (BB[0] + 1, BB[1]), FR[2])
    c.line((SEAT[0] + 1, SEAT[1] + 1), HT, FR[0])
    c.line((HT[0], HT[1] + 1), BB, FR[0]); c.line((HT[0], HT[1] + 2), (BB[0] + 1, BB[1] - 1), FR[1])
    c.line(HT, (HT[0] + 1, HT[1] + 3), FR[0]); c.line((HT[0] + 1, HT[1]), (HT[0] + 2, HT[1] + 3), FR[2])
    c.line((HT[0] + 2, HT[1] + 3), FW, CH[1])
    # the stem and the swept-back bars, the grip
    c.line(HT, (HT[0], HT[1] - 4), CH[1]); c.line((HT[0], HT[1] - 4), (GRIP[0] + 1, GRIP[1] - 1), CH[0]); c.put(HT[0] + 1, HT[1] - 4, CH[2])
    c.put(GRIP[0], GRIP[1], LE[1]); c.put(GRIP[0] + 1, GRIP[1], LE[0])
    # the basket in front of the head tube: rattan in a weave, the rim lit
    for j in range(4):
        for i in range(6):
            col = BA[0] if j == 0 else BA[2] if i == 5 or j == 3 else BA[1] if (i + j) % 2 else BA[0]
            c.put(HT[0] + 3 + i, HT[1] - 4 + j, col)
    # the front lamp under the basket
    c.put(HT[0] + 3, HT[1], CH[0]); c.put(HT[0] + 4, HT[1], 0xf6e6b0)
    # the saddle: brown leather, a spring under it
    for i in range(5): c.put(SEAT[0] - 2 + i, SEAT[1], LE[0] if i < 3 else LE[1])
    for i in range(1, 4): c.put(SEAT[0] - 1 + i, SEAT[1] + 1, LE[1])
    # the rack over the rear wheel
    c.line((SEAT[0] - 1, SEAT[1] + 2), (RW[0] - 2, SEAT[1] + 2), CH[1]); c.line((RW[0] - 2, SEAT[1] + 2), RW, CH[2])
    # the chainring and the crank arms with their pedals
    for y in range(-3, 4):
        for x in range(-3, 4):
            d = math.hypot(x, y)
            if 1.4 < d <= 2.4: c.put(BB[0] + x, BB[1] + y, CH[1] if x + y < 0 else CH[2])
    c.put(BB[0], BB[1], CH[0])


def pedals(f, fast=False):
    """the two pedals for frame f: the crank turns forward (clockwise as drawn) a step of 1/8 a frame"""
    a = f / 8 * 2 * math.pi
    near = (BB[0] + round(math.cos(a) * 2.4), BB[1] + round(math.sin(a) * 2.4))
    far = (BB[0] - round(math.cos(a) * 2.4), BB[1] - round(math.sin(a) * 2.4))
    return near, far


def outline(c, keep):
    edge = set()
    for (x, y) in list(c.c):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in c.c and q not in keep: edge.add(q)
    for q in edge: c.put(q[0], q[1], O)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    im = Image.open(src).convert('RGBA'); px = im.load()
    skin = {0xcf9466, 0xb8774f, 0x8a4f34, 0xf7dbb0}
    hipY = 40                                         # warga's belt row: everything above it rides
    out = Image.new('RGBA', (W * 10, H * 14), (0, 0, 0, 0)); op = out.load()

    def upper(r, fr):
        """the rider's upper body from warga's cell: rows above the belt, his hanging hands taken off; leaning forward
        a px above the chest"""
        u = {}
        for y in range(hipY):
            for x in range(W):
                q = px[fr * W + x, r * H + y]
                if not q[3]: continue
                c = h(q)
                if c in skin and y > 33: continue
                u[(x + (1 if y < 30 else 0), y)] = c
        return u

    def figure_into(c, f):
        """draw a figure layer f into c with the user's dark outline round it (the bicycle itself has none)"""
        edge = set()
        for (x, y) in f.c:
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + ddx, y + ddy)
                if q not in f.c: edge.add(q)
        for q in edge: c.put(q[0], q[1], O)
        for (x, y), v in f.c.items(): c.put(x, y, v)

    def compose(row, col, f, moving, head_row, head_fr):
        c = Cell()
        near, far = pedals(f)
        hip = (HIP[0], HIP[1] + 1)
        # the far leg behind the frame, then the far crank arm, the wheels, the frame
        fl = Cell(); leg(fl, hip, (far[0], far[1] - 1), PANTS_FAR); figure_into(c, fl)
        c.line(BB, far, CH[2])
        wheel(c, RW, f if moving else 0); wheel(c, FW, f if moving else 0)
        frame_parts(c, f if moving else 0, 0)
        # standing still: the near foot comes off its pedal and down onto the road, in front of the crank
        nl = Cell()
        if moving: leg(nl, hip, (near[0], near[1] - 1), PANTS)
        else: leg(nl, hip, (BB[0] + 2, 50), PANTS, thigh=4, shin=5)
        c.line(BB, near, CH[0])
        figure_into(c, nl)
        c.put(near[0], near[1], CH[1]); c.put(near[0] + 1, near[1], CH[2])
        # the upper body from the user's figure, its belt on the saddle; the near arm out to the grip
        u = upper(head_row, head_fr)
        dx, dy = HIP[0] - (CX - 1), HIP[1] - hipY + 1
        body = {}
        for (x, y), col_ in u.items(): body[(x + dx, y + dy)] = col_
        sh = (HIP[0] + 4, HIP[1] - 8)
        arm = []
        n = max(abs(GRIP[0] - sh[0]), abs(GRIP[1] - sh[1]))
        for k in range(n + 1):
            x = round(sh[0] + (GRIP[0] - sh[0]) * k / n); y = round(sh[1] + (GRIP[1] - sh[1]) * k / n)
            arm.append((x, y))
        bl = Cell()
        for (x, y), col_ in body.items(): bl.put(x, y, col_)
        for i, (x, y) in enumerate(arm):
            bl.put(x, y, 0x323640 if i < len(arm) - 2 else 0xcf9466); bl.put(x, y + 1, 0x1b1d22 if i < len(arm) - 2 else 0xb8774f)
        figure_into(c, bl)
        for (x, y), v in c.c.items(): op[col * W + x, row * H + y] = rgba(v)

    for name, (r, n) in ROWS.items():
        for k in range(n):
            if name in ('walk', 'run'): compose(r, k, k, True, 0, k % 8)
            elif name == 'talk': compose(r, k, 0, False, 7, k)
            else: compose(r, k, 0, False, 0, k % 8)
    out.save(dst)
    if len(sys.argv) > 3:
        sc = 5; M = Image.new('RGBA', (8 * (60 * sc + 2), 3 * (40 * sc + 2)), (110, 130, 110, 255))
        for j, r in enumerate((0, 1, 7)):
            for f in range(8):
                cc = out.crop((f * W + 10, r * H + 14, f * W + 70, r * H + 54)).resize((60 * sc, 40 * sc), Image.NEAREST)
                bg = Image.new('RGBA', cc.size, (150, 170, 150, 255)); bg.alpha_composite(cc); M.paste(bg, (f * (60 * sc + 2), j * (40 * sc + 2)))
        M.save(sys.argv[3])
    print('ok', dst)


main()
