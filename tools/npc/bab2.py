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

KID = [34, 36, 38, 40, 44, 46, 48]
# Nek Sumi: kecil dan bungkuk, tiga baris kaki dibuang (kepala dan badan tetap ukuran dewasa)
drop_rows(load('sumi-base'), [43, 45, 47]).save(os.path.join(dst, 'sumi.png'))
# anak-anak: tujuh baris dada dan kaki dibuang, kepala tetap
for k in ['upik', 'anak1', 'anak2']: drop_rows(load(k + '-base'), KID).save(os.path.join(dst, k + '.png'))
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
