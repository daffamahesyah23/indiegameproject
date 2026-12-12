# Adu Peran: prototipe combat

Satu pertarungan panggung melawan **Si Mapan** (Bab 2, "kantor dari kardus"), untuk menguji rasa main combat yang
dirancang di `story/STORY_BIBLE.md` §6A.1. Bukan bab utuh: hanya pertarungannya.

Jalankan dari root repo:

```bash
python3 -m http.server 8000
```

lalu buka http://localhost:8000/combat/ . Online: https://daffamahesyah23.github.io/indiegameproject/combat/

## Kontrol

| Tombol | Aksi |
|---|---|
| A / D atau panah | jalan di panggung |
| J (atau Z) | **menyanggah**: serangan dekat, juga memecah balon kata di depanmu |
| K (atau X) tahan | **menahan** balon kata: hanya sedikit keyakinan yang hilang |
| K tepat sebelum balon kena | **membalas**: balon memantul ke lawan dan mengisi meter |
| L (atau C) | **kalimat sendiri**, saat meter penuh |
| R | ulangi |
| P / Esc | jeda |
| F | layar penuh |

## Aturan

- **Keyakinan** menggantikan HP, di kedua pihak. Lawan yang keyakinannya habis "lupa naskah" dan keluar panggung.
- **Lampu sorot** bergeser pelan di panggung.
  - Di sorotan: sanggahan dan balasan 1,5x lebih kuat, tapi balon kata dibidik ke kamu.
  - Di bayangan: tidak ada yang membidikmu, tapi keyakinanmu turun pelan dan Si Mapan memulihkan keyakinannya.
  - Diam itu aman tapi menggerogoti.
- **Fase 2** (keyakinan Si Mapan di bawah separuh): ia melempar balasan SMS yang kamu kirim di prolog, lebih cepat.
- **Tahu kebenaran** (`?truth=1`): kalimat palsu hilang dari serangan, balon lebih jarang, dan Si Mapan lebih lemah.
- **"Lepas pedang"** tampil abu-abu di daftar perintah. Terbuka di Bab 8.
- Kalah berarti "naskah diucapkan" (aturan panggung 7). Di prototipe, cukup R untuk mengulang.

## Parameter URL

- `?truth=1`: kebenaran sudah ditemukan.
- `?char=najwa|daffa`: tokoh. Tanpa parameter, dipakai tampilan dari wardrobe kalau ada.
- `?seed=N`: urutan kalimat.
- `?demo=1`: dimainkan otomatis.
- `?t=8`: gambar diam pada detik ke-8 dari demo (untuk capture).
- `?gl=0`: paksa renderer CPU.

## Struktur

```
src/fight.js   aturan pertarungan: murni, deterministik, tanpa DOM, tick 1/60 s
src/lines.js   kalimat Si Mapan (fase 1, fase 2, yang palsu) dan kalimat sendiri
src/stage.js   panggung teater dilukis prosedural: tirai, latar kota kardus, properti kantor kardus, lantai, lampu kaki
src/hud.js     bar keyakinan, balon kata, daftar perintah, kartu akhir (tanpa grade, supaya terbaca)
src/smear.js   jejak tebasan sanggahan, dihitung dari posisi pedang di frame user sendiri
src/main.js    memuat atlas user, menyusun frame untuk renderer playground, input dan loop
tools/test-fight.mjs   node combat/tools/test-fight.mjs
```

Renderer, cahaya malam pada karakter, dan film grade dipakai ulang dari `playground/src/` tanpa disalin. Sprite user
digambar apa adanya: hanya dicerminkan dan dikalikan cahaya. Si Mapan memakai atlas protagonis yang sama, di bawah
cahaya yang lebih dingin, sampai ada kostum kemejanya sendiri dari wardrobe.

## Animasi

Sel mana yang tampil diatur `playground/src/world/animator.js`, dipakai bersama playground: setiap frame user ditahan
sejumlah tick utuh (60 Hz), tidak pernah digambar ulang.

- Idle: napas 1,2 detik (pose A 36 tick, pose B 36 tick). Kedip setiap napas ketiga: setengah 3, tutup 6, setengah 3
  tick; setiap kedip kedua dobel. Atlas asli tidak punya sel setengah, jadi di sana mata langsung tertutup 6 tick.
- Bicara: frame mulut 8 tick, kedip di sela setiap putaran kedua. Jalan: 5 tick per frame.
- Sanggah (light): 25 tick. Ancang-ancang ditahan, dorongan ditahan saat kena (tick 10 sampai 18, juga jendela kena
  di `fight.js`), lalu jejak tebasan putih di belakang tubuh.
- Terkena: mundur 2, 3, 2, 1 px, kilat 3 tick (warna dikalikan). Membalas tepat waktu: kilat emas 5 tick.
- Si Mapan bernapas dan berkedip dengan fase sendiri, tidak serempak dengan protagonis.
- Tampilan wardrobe dipakai kalau bake-nya versi 7 (semua baris). Bake lama hanya berisi idle, walk, run: buka
  wardrobe sekali supaya dibake ulang; sampai itu, combat memakai atlas asli tubuh yang sama.

## Belum ada

- Boss lain: Yang Datang (menahan dan mendengarkan), Si Pendongeng (teka-teki bercerita), Yang Bicara (cermin, lepas pedang).
- Kostum Si Mapan dari wardrobe, suara, dan angka tuning final.
- Kalimat sendiri yang terkumpul dari dunia nyata dan side quest. Sekarang hanya ada satu.
