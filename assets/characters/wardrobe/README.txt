Atlas protagonis yang dibake lewat wardrobe, dipakai prolog dan Bab 1 (prolog/src/main.js).

  daffa.png  Protagonis laki laki dengan baju biasanya: badan dan baju dari atlas Daffa,
             wajah versi wardrobe (wajah Najwa di bawah rambutnya sendiri, tanpa hidung,
             rahang lebih tajam), sama dengan seragamnya di assets/characters/uniform.

Atlas aslimu di assets/characters/daffa tidak diubah. Cara membuat ulang (server lokal di
root repo, python3 -m http.server 8765):
  node tools/npc/bake.mjs '[{"out":"assets/characters/wardrobe/daffa.png","look":{"sex":"male"}}]'
