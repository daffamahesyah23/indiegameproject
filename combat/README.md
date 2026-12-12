# Prototipe boss fight

Pertarungan melawan boss satu per satu, di arena malam dekat api unggun (dunia playground). Arah cerita: fantasy RPG
dengan banyak boss (`story/STORY_BIBLE.md`). Nama boss di sini sementara sampai daftar boss disetujui.

Jalankan dari root repo:

```bash
python3 -m http.server 8000
```

lalu buka http://localhost:8000/combat/ . Online: https://daffamahesyah23.github.io/indiegameproject/combat/

## Kontrol

| Tombol | Aksi |
|---|---|
| A / D atau panah | jalan |
| J (atau Z) | serang |
| K (atau X) tahan | tangkis |
| N | boss berikutnya (setelah menang) |
| R | ulangi |
| P / Esc | jeda |
| F | layar penuh |

## Aturan

1. Habiskan HP boss sebelum HP kamu habis.
2. Sebelum menyerang, boss selalu berkedip merah dan diam sebentar, dengan tanda **!** di atas kepalanya.
3. Tanda kuning **TANGKIS**: tahan K. Tebasan dan bola api berhenti di pedangmu. Sambil menangkis kamu tidak bisa jalan atau menyerang.
4. Tanda merah **MENJAUH**: tanah di bawahmu ditandai garis merah. Tangkis tidak menolong, jalan keluar dari garis itu.

Setelah boss menyerang ia diam sebentar: itu saat paling aman untuk menyerang. Di bawah separuh HP, boss lebih cepat.

## Parameter URL

- `?boss=2`: mulai dari boss ke-2.
- `?char=najwa|daffa`: tokoh. Tanpa parameter, dipakai tampilan dari wardrobe kalau ada.
- `?seed=N`: urutan gerakan boss.
- `?demo=1`: dimainkan otomatis.
- `?t=8`: gambar diam pada detik ke-8 dari demo (untuk capture).
- `?gl=0`: paksa renderer CPU.

## Menambah boss

Tambah satu entri di `src/bosses.js`: nama, HP, atlas (milik user, dari `assets/characters/`), tint, bobot tiap
gerakan (`slash`, `shot`, `slam`), jeda antar gerakan, dan kecepatan jalan. Angka tiap gerakan (aba-aba, damage,
jangkauan) ada di `MOVES` di file yang sama.

## Struktur

```
src/fight.js   aturan: murni, deterministik, tanpa DOM, tick 1/60 s
src/bosses.js  daftar boss dan gerakannya, sebagai data
src/hud.js     bar HP, tanda aba-aba, tanda tanah, kontrol, kartu akhir (tanpa grade, supaya terbaca)
src/smear.js   jejak tebasan, dihitung dari posisi pedang di frame user sendiri
src/main.js    memuat atlas, arena dari dunia playground, susunan frame untuk renderer, input dan loop
tools/test-fight.mjs   node combat/tools/test-fight.mjs
```

## Animasi

Sel mana yang tampil diatur `playground/src/world/animator.js`, dipakai bersama playground: setiap frame user ditahan
sejumlah tick utuh (60 Hz), tidak pernah digambar ulang. Kedip setiap napas ketiga, serangan dengan dorongan yang
ditahan saat kena, jejak tebasan di belakang tubuh, mundur beberapa px dan kilat saat terkena, kilat emas saat
menangkis. Tampilan wardrobe dipakai kalau bake-nya versi 7 (semua baris); bake lama: buka wardrobe sekali.

## Belum ada

- Cerita: premis, dunia, wilayah, dan daftar boss (menunggu persetujuan).
- Sprite boss sendiri (digambar user setelah daftar boss disetujui), arena per wilayah, musik dan suara.
