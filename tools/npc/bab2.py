"""Bab 2: NPC kampung dari atlas wardrobe yang sudah di-bake (sprite user tidak disentuh, hanya warna yang dipetakan
dan baris badan yang dibuang). Satu perintah untuk semuanya:

python3 -I tools/npc/bab2.py <folder bake> assets/characters/npc

Masukan di folder bake: sumi-base, upik-base, anak1-base, anak2-base, pakpos-o5-base, pelari-base, jemur-base,
ronda-base, warga-base (.png), dibuat dengan tools/npc/bake.mjs (lihat README).
"""
import sys, os
from PIL import Image

W, H = 80, 56
src, dst = sys.argv[1], sys.argv[2]
h = lambda q: (q[0] << 16) | (q[1] << 8) | q[2]
rgb = lambda c: ((c >> 16) & 255, (c >> 8) & 255, c & 255, 255)

def load(n): return Image.open(os.path.join(src, n + '.png')).convert('RGBA')

def drop_rows(im, drop):
    """buang baris `drop` di setiap sel, geser ke bawah supaya telapak tetap di garis kaki"""
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for r in range(im.height // H):
        for c in range(im.width // W):
            cell = im.crop((c * W, r * H, c * W + W, r * H + H))
            keep = [y for y in range(H) if y not in drop]
            for i, y in enumerate(keep):
                out.paste(cell.crop((0, y, W, y + 1)), (c * W, r * H + i + len(drop)))
    return out

def remap(im, m):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            q = px[x, y]
            if q[3] and h(q) in m: px[x, y] = rgb(m[h(q)])
    return im

def sumi_dress(im):
    """Nek Sumi: atasan krem (sama dengan protagonis) jadi kebaya merah tua dengan bros, rok gelap jadi kain batik
    (cokelat tua, motif titik miring keemasan), dan serbet kotak-kotak tersampir di bahu belakang (kecuali di baris
    light: di adegan serbet ia memegangnya, bab2.js menggambarnya di tangan)"""
    TOP = {0xefe1b9: 0xb0525a, 0xe6d8ad: 0x9a4450, 0xd5c49f: 0x7e3442, 0xae9978: 0x6a2a38, 0xa38c69: 0x5a2230}
    KAIN = {0x626057: 0x8a6040, 0x454745: 0x6a4630, 0x333537: 0x4a2e20}
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            q = px[x, y]
            if not q[3]: continue
            c = h(q)
            if c in TOP: px[x, y] = rgb(TOP[c])
            elif c in KAIN:
                k = KAIN[c]
                if c != 0x333537 and (x + y) % 4 == 0 and y % 2 == 0: k = 0xc89a50 if c == 0x454745 else 0xd8b064
                px[x, y] = rgb(k)
    tops = set(TOP.values())
    for r in range(im.height // H):
        if r == 9: continue
        for cl in range(im.width // W):
            cell = [(x, y) for y in range(H) for x in range(W) if px[cl * W + x, r * H + y][3] and h(px[cl * W + x, r * H + y]) in tops]
            if not cell: continue
            ty = min(y for x, y in cell); row = sorted(x for x, y in cell if y <= ty + 1)
            bx = row[0] + 1; X0, Y0 = cl * W, r * H
            # the brooch on the front of the kebaya
            fr = sorted(x for x, y in cell if y == ty + 3)
            if fr: px[X0 + fr[-1] - 2, Y0 + ty + 3] = rgb(0xf0c850)
            # the serbet over the back shoulder: white with red checks, hanging four rows, a dark edge
            for j in range(5):
                for i in range(3):
                    if j == 4 and i == 2: continue
                    col = 0xc8423a if (i + j) % 2 == 0 and j > 0 else 0xf2eee4 if i < 2 else 0xd8d2c4
                    px[X0 + bx - 1 + i, Y0 + ty - 1 + j] = rgb(col)
                px[X0 + bx - 2, Y0 + ty - 1 + j] = rgb(0x302526)
    return im

# Nek Sumi: kecil dan bungkuk, tiga baris kaki dibuang (kepala dan badan tetap ukuran dewasa), kebaya dan kain batik
sumi_dress(drop_rows(load('sumi-base'), [43, 45, 47])).save(os.path.join(dst, 'sumi.png'))
# anak-anak dan Upik: kepala dari bake, badan anak digambar baru (tools/npc/kid.py)
import subprocess
for k, kind in [('anak1', 'poni'), ('anak2', 'jambul'), ('upik', 'upik')]:
    subprocess.run([sys.executable, '-I', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kid.py'), os.path.join(src, k + '-base.png'), os.path.join(dst, k + '.png'), kind], check=True)
# Pak Pos: atasan zaitun jadi oranye seragam pos; tali kulit dan kantong tetap (tas suratnya)
remap(load('pakpos-o5-base'), {0x3d402b: 0x8a4418, 0x5b6040: 0xc06a26, 0x727951: 0xe4903a}).save(os.path.join(dst, 'pakpos.png'))
# Pelari: Pak Pos muda (rambut hitam), jaket jadi kaus lomba biru; di bagian depan yang krem, angka nomor dada
# sebagai dua titik gelap di setiap sel (di ukuran ini angka tidak terbaca, nomor dadanya terbaca jelas saat jatuh)
TOPC = {0x584739: 0x3a5a8a, 0x866953: 0x4e78b0, 0xac8665: 0x6a96c8}
pel = remap(load('pelari-base'), TOPC)
px = pel.load(); shirt = set(TOPC.values()); cream = {0xefe1b9, 0xd5c49f}
for r in range(pel.height // H):
    for c in range(pel.width // W):
        top = None
        for y in range(H):
            if any(px[c * W + x, r * H + y][3] and h(px[c * W + x, r * H + y]) in shirt for x in range(W)): top = y; break
        if top is None: continue
        y = r * H + top + 4
        xs = [c * W + x for x in range(W) if px[c * W + x, y][3] and h(px[c * W + x, y]) in cream]
        if len(xs) >= 2:
            for X in xs[:2]: px[X, y] = rgb(0x3a3a44)
pel.save(os.path.join(dst, 'pelari.png'))
for k in ['jemur', 'ronda', 'warga']: load(k + '-base').save(os.path.join(dst, k + '.png'))
print('ok')
