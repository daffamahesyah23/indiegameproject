"""Anak dari atlas dewasa wardrobe: buang beberapa baris badan (dada dan kaki) di setiap sel, kepala tetap,
lalu geser ke bawah supaya telapak tetap di garis kaki. Tidak ada resample: setiap px yang tersisa adalah px asli.

python3 -I tools/npc/child.py in.png out.png [baris dibuang, koma; bawaan 34,36,38,40,44,46,48]
"""
import sys
from PIL import Image

W, H = 80, 56
src, dst = sys.argv[1], sys.argv[2]
drop = [int(v) for v in (sys.argv[3] if len(sys.argv) > 3 else '34,36,38,40,44,46,48').split(',')]
im = Image.open(src).convert('RGBA')
out = Image.new('RGBA', im.size, (0, 0, 0, 0))
cols, rows = im.width // W, im.height // H
for r in range(rows):
    for c in range(cols):
        cell = im.crop((c * W, r * H, c * W + W, r * H + H))
        keep = [y for y in range(H) if y not in drop]
        n = len(drop)
        for i, y in enumerate(keep):
            out.paste(cell.crop((0, y, W, y + 1)), (c * W, r * H + i + n))
out.save(dst)
