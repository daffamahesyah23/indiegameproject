"""Anak kampung Bab 2: kepala dari atlas wardrobe yang di-bake (gambar wajah dan rambut dari sprite user, px asli,
tidak di-resample), badan anak digambar baru per frame dengan gaya yang sama: garis luar gelap 1 px, tiga nada per
bahan, cahaya dari kiri atas. Kaos, celana pendek atau rok, kaki telanjang, sandal.

python3 -I tools/npc/kid.py <base.png> <out.png> <jenis> [pratinjau.png]
  jenis: poni (Anak poni), jambul (Anak jambul), upik (Upik)

Baris yang dibuat (anims.json): idle, walk, run, talk, sit (duduk di bangku, kaki menggantung dan berayun).
Baris lain dipakai untuk adegan Bab 2:
  hurt (8)  : duduk, kena serbet (kepala menunduk, tangan ke kepala)
  guard (11): duduk, mengusap kepala (frame 0 sampai 3, dipilih bab2.js)
  light (9) : Upik menggambar di tembok (tangan terangkat, coretan kecil)
  land (5)  : berdiri, terengah (tangan di lutut), setelah lomba lari
Baris sisanya diisi idle.
"""
import sys, math
from PIL import Image

W, H, FOOT = 80, 56, 51
ROWS = {'idle': (0, 8), 'walk': (1, 8), 'run': (2, 8), 'jump': (3, 4), 'fall': (4, 4), 'land': (5, 4), 'sit': (6, 8), 'talk': (7, 8),
        'hurt': (8, 4), 'light': (9, 8), 'heavy': (10, 10), 'guard': (11, 6), 'dodge': (12, 8), 'defeat': (13, 8)}
h = lambda q: (q[0] << 16) | (q[1] << 8) | q[2]
rgba = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255, 255)

KINDS = {
    # kaos kuning pudar, celana pendek biru tua
    'poni': dict(shirt=(0xf0d878, 0xd8b850, 0xa88a38), stripe=None, pants=(0x4a5a8a, 0x3a4670, 0x2a3252), sandal=(0x3a6a9a, 0x2a4a70), dress=False),
    # kaos belang hijau putih, celana pendek cokelat
    'jambul': dict(shirt=(0x7ac08a, 0x5aa06a, 0x3e7a4e), stripe=(0xeae6da, 0xcfcabc, 0xa8a496), pants=(0x8a6a48, 0x6e5238, 0x523c2a), sandal=(0xc84a3a, 0x8a3028), dress=False),
    # daster merah jambu dengan kerah putih
    'upik': dict(shirt=(0xe88a8a, 0xc86a6e, 0x9a4a54), stripe=None, pants=(0xe88a8a, 0xc86a6e, 0x9a4a54), sandal=(0xe0b040, 0xa8802a), dress=True),
}


class Cell:
    """one 80 x 56 cell being drawn: a colour per px, and which px are body (for the outline)"""
    def __init__(s): s.c = {}
    def put(s, x, y, col):
        if 0 <= x < W and 0 <= y < H: s.c[(int(x), int(y))] = col
    def rect(s, x0, y0, x1, y1, f):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.put(x, y, f(x, y))


def seg(x0, y0, x1, y1):
    """the px of a line, both ends in"""
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    return [(round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n)) for k in range(n + 1)]


def limb(cell, pts, tones, width=2, lead=0):
    """a limb along points: `width` px wide, the left px lit, the right px in shade (light from the upper left)"""
    for (x, y) in pts:
        for i in range(width):
            cell.put(x + i, y, tones[0] if i == 0 and width > 1 else tones[1] if i < width - 1 or width == 1 else tones[2])


def body(cell, K, skin, O, pose):
    """draw a kid's body into `cell` by a pose: {cx, sy (shoulder row), legs: [(hipx, ankle x, ankle y, knee)] back then
    front, arms: [(hand dx, hand dy)] far then near, sit, dress}"""
    cx, sy = pose['cx'], pose['sy']
    S0, S1, S2 = K['shirt']; P0, P1, P2 = K['pants']; K0, K1, K2 = skin
    dark = lambda c: tuple(max(0, int(v * 0.82)) for v in c)
    # ---- the far arm, behind everything (a step darker)
    def arm(dx, dy, tones, sleeve):
        shx, shy = (cx + 4, sy + 1) if sleeve == 'far' else (cx - 6, sy + 1)
        hx, hy = shx + dx, shy + dy
        pts = seg(shx, shy, hx, hy)
        for k, (x, y) in enumerate(pts):
            t = sleeveT if k < 2 else tones
            cell.put(x, y, t[1]); cell.put(x + 1, y, t[2] if sleeve == 'far' else t[1])
            if k == 0 or (k < 2): cell.put(x, y, t[0] if sleeve == 'near' else t[1])
        cell.put(hx, hy + 1, tones[1]); cell.put(hx + 1, hy + 1, tones[2])          # the hand, a 2 x 2
    sleeveT = (S1, S1, S2)
    farSkin = (K1, K2, K2)
    if pose.get('arms'):
        dx, dy = pose['arms'][0]
        arm(dx, dy, farSkin, 'far')
    # ---- the legs: thighs under the shorts, then bare shins, the foot on a sandal
    for li, (hipx, ax, ay, knee) in enumerate(pose['legs']):
        back = li == 0
        tones = (K1, K2, K2) if back else (K0, K1, K2)
        top = sy + (9 if K['dress'] else 10)
        if knee:   # a bent leg: hip to knee to ankle
            kx, ky = knee
            pts = seg(hipx, top, kx, ky) + seg(kx, ky, ax, ay)
        else:
            pts = seg(hipx, top, ax, ay)
        limb(cell, pts, tones)
        # the foot: three px pointing forward, the sandal's sole under it as the outline will be; a strap px
        sd = K['sandal']
        if knee and ay < FOOT - 2:
            cell.put(ax - 1, ay, tones[1]); cell.put(ax - 1, ay + 1, sd[1])
        else:
            for i in range(3): cell.put(ax + i, ay + 1, tones[1] if i else tones[0])
            cell.put(ax + 1, ay, sd[0] if not back else sd[1])
    # ---- the torso: the shirt (or the dress), round at the shoulders
    rows = 9 if K['dress'] else 7
    for j in range(rows):
        y = sy + j
        half = 4 + (1 if K['dress'] and j >= 5 else 0) + (1 if K['dress'] and j >= 7 else 0)
        x0, x1 = cx - half, cx + half
        if j == 0: x0 += 1; x1 -= 1
        for x in range(x0, x1 + 1):
            s = (S0 if x == x0 or (j == 0 and x < x1) else S2 if x >= x1 - 1 else S1)
            if K['stripe'] and j in (2, 4):
                st = K['stripe']; s = st[0] if x == x0 else st[2] if x >= x1 - 1 else st[1]
            if K['dress'] and j == rows - 1 and (x - x0) % 3 == 2: s = S2          # the hem's folds
            cell.put(x, y, s)
    if K['dress']:   # a white collar
        for x in (cx - 1, cx, cx + 1, cx + 2): cell.put(x, sy, 0xf4f0e6 if x < cx + 2 else 0xd8d2c4)
    else:            # the neckline: a skin px under the chin
        cell.put(cx + 1, sy, K1); cell.put(cx, sy, S2)
    # ---- the shorts (not under a dress)
    if not K['dress']:
        sit = pose.get('sit')
        for j in range(3):
            y = sy + 7 + j
            x0, x1 = cx - 4, cx + 4 + (sit if sit and j >= 0 else 0)
            for x in range(x0, x1 + 1):
                cell.put(x, y, P0 if x == x0 or j == 0 and x < x1 else P2 if x >= x1 - 1 or j == 2 else P1)
        if not pose.get('sit'): cell.put(cx, sy + 9, None)   # between the legs
    elif pose.get('sit'):
        for j in range(2):
            for x in range(cx - 4, cx + 5 + pose['sit']):
                cell.put(x, sy + 7 + j, S1 if j == 0 else S2)
    # ---- the near arm, in front
    if pose.get('arms'):
        dx, dy = pose['arms'][1]
        arm(dx, dy, (K0, K1, K2), 'near')


def outline(cell, O, skip_above):
    """a dark px on every empty px that touches the body (4 ways), as the user's figures have"""
    edge = set()
    for (x, y), c in cell.c.items():
        if c is None: continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if (q not in cell.c or cell.c[q] is None) and q[1] >= skip_above: edge.add(q)
    for q in edge: cell.put(q[0], q[1], O)


def palette(im):
    """the head's colours from the idle's first cell: skin (three, light to dark), the outline (the darkest)"""
    px = im.load(); cnt = {}
    for y in range(8, 30):
        for x in range(80):
            q = px[x, y]
            if q[3]: cnt[h(q)] = cnt.get(h(q), 0) + 1
    lum = lambda c: ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11
    sk = [c for c in cnt if ((c >> 16) & 255) > 150 and ((c >> 8) & 255) < ((c >> 16) & 255) * 0.9 and (c & 255) < ((c >> 8) & 255) and cnt[c] >= 3]
    sk.sort(key=lum, reverse=True)
    while len(sk) < 3: sk.append(sk[-1])
    O = min((c for c in cnt if cnt[c] >= 5), key=lum)
    return sk[:3], O


def collar(im, r, f, clothes):
    px = im.load()
    for y in range(24, 50):
        if sum(1 for x in range(80) if px[f * W + x, r * H + y][3] and h(px[f * W + x, r * H + y]) in clothes) >= 2: return y
    return 30


def head_of(im, r, f, cy):
    """the px of the head of one cell: everything above the collar row"""
    px = im.load(); out = {}
    for y in range(cy):
        for x in range(80):
            q = px[f * W + x, r * H + y]
            if q[3]: out[(x, y)] = h(q)
    return out


def main():
    src, dst, kind = sys.argv[1], sys.argv[2], sys.argv[3]
    K = KINDS[kind]
    im = Image.open(src).convert('RGBA'); px = im.load()
    skin, O = palette(im)
    headc = set(); bodyc = set()
    for y in range(8, 27):
        for x in range(80):
            if px[x, y][3]: headc.add(h(px[x, y]))
    for y in range(36, 52):
        for x in range(80):
            if px[x, y][3]: bodyc.add(h(px[x, y]))
    clothes = bodyc - headc
    # where the chin is on the idle's first cell: the body is centred under it
    c0 = collar(im, 0, 0, clothes)
    chin = [x for x in range(80) if px[x, c0 - 1][3] and h(px[x, c0 - 1]) in set(skin)]
    CX = round(sum(chin) / len(chin)) if chin else 40
    SY = 37                       # the shoulder row of a standing kid (the head's last row is SY - 1)
    out = Image.new('RGBA', im.size, (0, 0, 0, 0)); op = out.load()

    def compose(r, f, pose, hr, hf, hdx=0, hdy=0, tufts=True):
        cell = Cell()
        body(cell, K, skin, O, pose)
        outline(cell, O, pose['sy'])
        # the head from the bake's own cell (hr, hf), its last row on the shoulder row - 1, moved by the pose
        cy = collar(im, hr, hf, clothes)
        hd = {k: v for k, v in head_of(im, hr, hf, cy).items() if v in headc}
        dy = SY - c0 + hdy
        for (x, y), c in hd.items(): cell.put(x + hdx + (pose['cx'] - CX), y + dy, c)
        if kind == 'upik' and tufts:   # the second pigtail, low at the back: hers are not tied at the same height
            hx = min(x for (x, y) in hd if y > 16) + hdx + (pose['cx'] - CX); by = 24 + dy
            hairs = sorted({c for c in hd.values() if c != O}, key=lambda c: sum(rgba(c)[:3]))
            d0, d1 = hairs[0], hairs[min(2, len(hairs) - 1)]
            blob = [(0, 0), (-1, 0), (-1, 1), (-2, 1), (-1, 2), (-2, 2), (-2, 3), (-1, 3), (-2, 4)]
            for (i, j) in blob: cell.put(hx + i, by + j, d1 if (i + j) % 3 else d0)
            for (i, j) in blob:
                for (a, b) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (hx + i + a, by + j + b)
                    if q not in cell.c or cell.c[q] is None: cell.put(q[0], q[1], O)
            cell.put(hx, by, 0xd04a3a); cell.put(hx, by + 1, 0xa0302a)          # the red tie
        for (x, y), c in cell.c.items():
            if c is None: continue
            op[x + f * W, y + ROWS_ROW[r] * H] = rgba(c)

    global ROWS_ROW
    ROWS_ROW = {k: v[0] for k, v in ROWS.items()}

    def stand(f, n, swing, lift, armA, run=False, bob=0, lean=0):
        """a standing or moving pose: the back and front foot `swing` px from under the hip, lifted `lift`"""
        cx, sy = CX + lean, SY + bob
        legs = []
        for li, side in enumerate((-1, 1)):
            s = swing * side
            hipx = cx - 3 if li == 0 else cx + 1
            ay = FOOT - 1 - (lift if s < 0 else 0)
            ax = hipx + s - (1 if li == 0 else 0)
            knee = None
            if run and s < -1: knee = (hipx + s // 2 + 1, sy + 12)
            legs.append((hipx, ax, ay, knee))
        return dict(cx=cx, sy=sy, legs=legs, arms=[(armA, 5 if not run else 3), (-armA, 5 if not run else 3)])

    # idle and talk: standing, a breath in the shoulders (the head's own bob from the bake)
    for name in ('idle', 'talk', 'jump', 'fall', 'heavy', 'dodge', 'defeat'):
        r, n = ROWS[name]
        src_row = 7 if name == 'talk' else 0
        for f in range(n):
            ff = f % 8
            bob = 0 if ff in (0, 1, 2, 3, 7) else 0
            p = stand(ff, 8, 0, 0, 0)
            p['sy'] = SY + collar(im, src_row, ff, clothes) - c0
            p['legs'] = [(CX - 3, CX - 4, FOOT - 1, None), (CX + 1, CX + 1, FOOT - 1, None)]
            p['arms'] = [(0, 5), (0, 5)]
            compose(name, f, p, src_row, ff, hdy=0)
    # walk: the legs open and close under the hips without crossing (at this size a crossing reads as a knot): the back
    # leg goes back, the front leg forward, and at the passing frames the leg coming through is lifted a px; the arms the
    # other way; the body rides on the bake's own bob
    for f in range(8):
        ph = f / 8 * 2 * math.pi
        a = round(3 * abs(math.sin(ph))); bob = collar(im, 1, f, clothes) - c0
        p = dict(cx=CX, sy=SY + bob, legs=[], arms=[])
        up = 0 if f < 4 else 1
        for li in range(2):
            hipx = CX - 3 if li == 0 else CX + 1
            ax = hipx - a - 1 if li == 0 else hipx + a
            ay = FOOT - 1 - (1 if a < 2 and li == up else 0)
            p['legs'].append((hipx, ax, ay, None))
        sw = round(1.6 * math.sin(ph))
        p['arms'] = [(-sw, 5), (sw, 5)]
        compose('walk', f, p, 1, f)
    # run: longer strides, the back foot kicked up behind with the knee bent, the front foot reaching, arms bent and
    # pumping; at the passing frames the feet come under the body and one is off the ground
    for f in range(8):
        ph = f / 8 * 2 * math.pi
        a = round(4 * abs(math.sin(ph))); bob = collar(im, 2, f, clothes) - c0
        p = dict(cx=CX + 1, sy=SY + bob, legs=[], arms=[])
        sy = SY + bob
        for li in range(2):
            hipx = CX + 1 - 3 if li == 0 else CX + 1 + 1
            if li == 0 and a >= 2:   # kicked up behind: the shin folds back from the knee
                kx, ky = hipx - a // 2, sy + 12
                p['legs'].append((hipx, kx - 2, ky - 1 - (a > 3), (kx, ky)))
            elif li == 1:
                p['legs'].append((hipx, hipx + a, FOOT - 1 - (2 if a < 2 and f >= 4 else 0), None))
            else:
                p['legs'].append((hipx, hipx - 1, FOOT - 1 - (2 if a < 2 and f < 4 else 0), None))
        sw = round(2.5 * math.sin(ph))
        p['arms'] = [(-sw, 3), (sw, 3)]
        compose('run', f, p, 2, f, hdx=1)
    # land: standing, bent over with the hands on the knees, panting (after the race)
    for f in range(4):
        p = dict(cx=CX + 1, sy=SY + 2 + (f % 2), legs=[(CX - 3, CX - 4, FOOT - 1, None), (CX + 1, CX + 1, FOOT - 1, None)], arms=[(2, 6), (2, 6)])
        compose('land', f, p, 0, 0, hdx=2, hdy=2 + (f % 2))

    # sitting on the bench: the shoulder row as standing, the seat at the shorts' bottom row (SY + 9), thighs forward,
    # shins hanging, feet swinging (one leg a beat behind the other)
    SW = [0, 1, 1, 0, 0, -1, -1, 0]
    def sitpose(f, arms=((1, 6), (1, 6)), sy=SY):
        legs = []
        for li in range(2):
            k = SW[(f + (3 if li == 0 else 0)) % 8]
            kx = CX + 5 + (0 if li else -1); ky = sy + 9
            legs.append((CX - 2 if li == 0 else CX + 1, kx + k, FOOT - 1, (kx, ky)))
        return dict(cx=CX, sy=sy, legs=legs, arms=list(arms), sit=3)
    for f in range(8): compose('sit', f, sitpose(f), 0, f)
    # hurt: sitting, the serbet lands: the head ducks, both hands go up to it
    for f, (dy, arm) in enumerate([(2, (2, 2)), (2, (3, -1)), (1, (3, -1)), (0, (2, 2))]):
        compose('hurt', f, sitpose(0, arms=((arm[0] - 1, arm[1]), arm)), 0, 0, hdy=dy)
    # guard: sitting, rubbing the head (hand on it, a px this way and that)
    for f in range(6):
        compose('guard', f, sitpose(f, arms=((2, 6), (3 + (f % 2), -1))), 0, 0, hdy=1)
    # light: standing, drawing on the wall in front: the near arm up and forward, the hand making a small stroke
    STROKE = [(5, -1), (6, -2), (6, 0), (5, 1), (6, -1), (7, -2), (6, 1), (5, 0)]
    for f in range(8):
        p = dict(cx=CX, sy=SY, legs=[(CX - 3, CX - 4, FOOT - 1, None), (CX + 1, CX + 1, FOOT - 1, None)], arms=[(1, 5), STROKE[f]])
        compose('light', f, p, 0, f % 8 if f < 8 else 0)
    out.save(dst)
    if len(sys.argv) > 4:
        names = ['idle', 'walk', 'run', 'sit', 'hurt', 'guard', 'light', 'land', 'talk']
        sc = 4; cw, ch = 40, 44
        M = Image.new('RGBA', (8 * (cw * sc + 2), len(names) * (ch * sc + 2)), (110, 130, 110, 255))
        for j, nm in enumerate(names):
            r, n = ROWS[nm]
            for f in range(min(8, n)):
                c = out.crop((f * W + 20, r * H + 10, f * W + 20 + cw, r * H + 10 + ch)).resize((cw * sc, ch * sc), Image.NEAREST)
                bg = Image.new('RGBA', c.size, (150, 170, 150, 255) if f % 2 else (135, 155, 140, 255)); bg.alpha_composite(c)
                M.paste(bg, (f * (cw * sc + 2), j * (ch * sc + 2)))
        M.save(sys.argv[4])
    print('ok', dst)


main()
