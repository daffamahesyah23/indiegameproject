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
7. Bab 2 (satu look per perintah; bake kadang macet, pakai timeout 120). Hasil -base ke satu folder, lalu:
   node tools/npc/bake.mjs '[{"out":"b2/sumi-base.png","look":{"sex":"female","style":4,"color":4,"skin":4,"outfit":0}}]'
   node tools/npc/bake.mjs '[{"out":"b2/upik-base.png","look":{"sex":"female","style":2,"color":1,"skin":3,"outfit":4}}]'
   node tools/npc/bake.mjs '[{"out":"b2/anak1-base.png","look":{"sex":"male","style":5,"color":0,"skin":4,"outfit":0}}]'
   node tools/npc/bake.mjs '[{"out":"b2/anak2-base.png","look":{"sex":"male","style":4,"color":3,"skin":2,"outfit":3}}]'
   node tools/npc/bake.mjs '[{"out":"b2/pakpos-o5-base.png","look":{"sex":"male","style":1,"color":4,"skin":3,"outfit":4}}]'
   node tools/npc/bake.mjs '[{"out":"b2/pelari-base.png","look":{"sex":"male","style":1,"color":1,"skin":3,"outfit":0}}]'
   node tools/npc/bake.mjs '[{"out":"b2/jemur-base.png","look":{"sex":"female","style":1,"color":3,"skin":2,"outfit":5}}]'
   node tools/npc/bake.mjs '[{"out":"b2/ronda-base.png","look":{"sex":"male","style":4,"color":4,"skin":5,"outfit":1}}]'
   node tools/npc/bake.mjs '[{"out":"b2/warga-base.png","look":{"sex":"male","style":0,"color":3,"skin":4,"outfit":5}}]'
   python3 -I tools/npc/bab2.py b2 assets/characters/npc
   (bab2.py: anak dan Upik lewat kid.py, Nek Sumi tiga baris lebih pendek dengan kebaya merah tua, kain batik dan serbet di
   bahu, Pak Pos baju oranye, Pelari kaos biru dan tanda nomor.)
   kid.py sendiri: python3 -I tools/npc/kid.py base.png out.png poni|jambul|upik [preview.png]
   (kepala tetap px asli dari bake; badan anak digambar baru: kaos atau rok, celana pendek, kaki telanjang, sandal.)
8. Bab 2, bapak bersepeda (dari atlas warga, badan atas px asli, kaki sepanjang dan setebal kaki aslinya, sepeda ontel
   seukuran kakinya; baris walk dan run mengayuh, idle berhenti dengan satu kaki di jalan):
   python3 -I tools/npc/rider.py assets/characters/npc/warga.png assets/characters/npc/sepeda.png [preview.png]
   child.py sendiri: python3 -I tools/npc/child.py in.png out.png [baris yang dibuang, default 34,36,38,40,44,46,48]
