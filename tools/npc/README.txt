Membuat ulang atlas NPC prolog dan atlas seragam dari atlas user (sprite user tidak diubah).

Butuh server lokal di root repo (python3 -m http.server 8765) dan Playwright.

1. Bake badan dasar lewat wardrobe (window.__bakeAtlas), satu atlas per perintah:
   node tools/npc/bake.mjs '[{"out":"feri-base.png","look":{"sex":"male","style":2,"color":1,"skin":4,"outfit":"uniform"}}]'
   node tools/npc/bake.mjs '[{"out":"ibu-base.png","look":{"sex":"female","style":3,"color":1,"skin":3}}]'
   node tools/npc/bake.mjs '[{"out":"assets/characters/uniform/najwa-uniform.png","look":{"sex":"female","outfit":"uniform"}}]'
   node tools/npc/bake.mjs '[{"out":"assets/characters/uniform/daffa-uniform.png","look":{"sex":"male","outfit":"uniform"}}]'
2. Bang Feri (kumis):
   python3 -I tools/npc/feri.py feri-base.png assets/characters/npc/feri.png feri-preview.png
3. Ibu (tertidur; angka: tinggi dingklik, geser kepala x, y, depan badan, pangkal lengan):
   python3 -I tools/npc/ibu.py ibu-base.png assets/characters/npc/ibu.png ibu-preview.png 15 6 8 45 38  (tambah "legs" di akhir kalau mau betisnya digambar)
4. Potret Ibu terjaga untuk kotak dialog: salin ibu-base.png ke assets/characters/npc/ibu-awake.png
5. Bab 1, Bang Simpul (tali melintang di dada, gulungan di pinggang):
   node tools/npc/bake.mjs '[{"out":"simpul-base.png","look":{"sex":"male","style":2,"color":1,"skin":4,"outfit":4}}]'
   python3 -I tools/npc/simpul.py simpul-base.png assets/characters/npc/simpul.png
6. Bab 1, penjual singkong (rambut Ash, abu, supaya tidak mirip protagonis; tanpa ubahan lain):
   node tools/npc/bake.mjs '[{"out":"assets/characters/npc/penjual.png","look":{"sex":"female","style":3,"color":4,"skin":3,"outfit":2}}]'
