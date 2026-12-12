# Story Bible: Penjaga Lampu (judul kerja)

Status: STAGE 1 (premis) CANON, disetujui user 2026-12-12. STAGE 2 (dunia dan wilayah) berikutnya.
Cerita sebelumnya (mudik dan panggung teater) diarsipkan di `story/archive/STORY_BIBLE_mudik.md` atas permintaan user.

## Cara kerja
- Status setiap keputusan: **CANON** (disetujui user), **PROVISIONAL** (usulan, belum disetujui), **REJECTED**.
- Tidak ada perubahan canon tanpa persetujuan user. Satu pertanyaan fokus per kali.
- Tanpa en dash dan em dash di teks game dan dokumen.

## Arah yang disetujui user
- **CANON:** fantasy RPG dengan banyak boss fight.
- **CANON:** dunia dibagi wilayah; satu boss per wilayah, plus boss akhir.
- **CANON:** combat sederhana, real-time side-scroll: jalan, serang, tangkis. Prototipe di `combat/`.

## 1. Premis (CANON)
- Tujuh tahun lalu matahari padam. Sisa cahayanya pecah jadi delapan api, kini dipegang delapan penguasa wilayah.
- Protagonis: penjaga lampu terakhir dari sebuah desa kecil (tubuh Najwa atau Daffa, tampilan dari wardrobe).
- Gurunya, penjaga lampu tua yang membesarkannya, menyuruhnya merebut kedelapan api dan membawanya pulang supaya
  matahari bisa dinyalakan lagi.

### Twist tengah cerita (CANON)
- Para penguasa tidak mencuri api. Mereka menyembunyikannya dari sang guru, yang memadamkan matahari dan ingin
  menelan cahayanya sendirian.
- Setiap api yang direbut masuk ke lampu protagonis, dan lampu itu menyalurkannya ke guru. Protagonis tanpa sadar
  menjadi kurirnya.
- Petunjuk sejak awal: tidak ada boss yang pernah memukul lampu protagonis. Setiap boss yang kalah berkata
  "Jangan bawa pulang", yang awalnya terdengar seperti ancaman.
- Setelah twist, boss sisanya melawan untuk menghentikan, bukan membunuh. Boss yang diampuni datang membantu di
  pertarungan terakhir.
- Pembeda dari OMORI: protagonis bukan pelaku yang menyangkal, melainkan orang baik yang dipakai orang yang ia percaya.

### Daftar boss (CANON, nama boleh diganti di STAGE 4)
Dasarnya sama untuk semua: jalan, serang, tangkis. Tiap boss menambah satu aturan sendiri.

| # | Boss | Mekanik khas |
|---|---|---|
| 1 | Penjaga Gerbang | tutorial: baca aba-aba, tangkis, serang saat ia diam |
| 2 | Ratu Kabut | tak terlihat dalam kabut; hanya lingkar cahaya lampu yang menampakkannya |
| 3 | Pandai Besi | tiga tangkisan memecah pertahanan; ayunannya harus dihindari |
| 4 | Si Kembar | dua boss; yang satu menyembuhkan yang lain kalau tidak dipukul hampir bersamaan |
| 5 | Pemukul Lonceng | menyerang mengikuti irama lonceng (boss ritme) |
| 6 | Raja Tikus | bersembunyi di tengah kawanan; cari satu tikus yang membawa api |
| 7 | Penjaga Pasang | arena tergenang lalu surut; pijakan berubah |
| 8 | Anak Mercusuar | tidak mau bertarung; menang dengan bertahan sampai ia percaya |
| Akhir | Guru | merebut lampu, arena gelap; cahaya hanya dari wilayah yang dinyalakan lagi dan boss yang diampuni |

## Tahap
1. Premis (3 kalimat): siapa, mau apa, apa yang menghalangi.
2. Dunia dan wilayah: nama, suasana, cahaya, musuh biasa.
3. Tokoh: protagonis, teman, penjahat utama.
4. Daftar boss: satu per wilayah, pola serangan, cara menang.
5. Alur per wilayah.
6. Audit: celah logika, tempo, jumlah boss.

## Registri canon
| Hal | Status | Catatan |
|---|---|---|
| Genre fantasy RPG, banyak boss | CANON | permintaan user |
| Combat: jalan, serang, tangkis | CANON | permintaan user ("make it simple") |
| Premis Penjaga Lampu, 8 api, 8 boss + guru | CANON | disetujui user 2026-12-12 |
| Twist: guru pemadam matahari, lampu = saluran | CANON | disetujui user 2026-12-12 |
| Tiap boss punya mekanik sendiri | CANON | permintaan user ("tiap boss beda beda mekaniknya") |
| Boss yang diampuni membantu di akhir | CANON | disetujui user 2026-12-12 |

## Yang dipakai ulang
- Sprite user: Najwa dan Daffa (sudah memegang pedang), versi ancient, versi guard (`assets/characters/`). Tidak digambar ulang.
- Wardrobe: rambut, warna, kulit, pakaian.
- Tampilan: preset Dark fantasy di playground, cahaya malam pada karakter, film grade.
- Engine combat `combat/` dan animator `playground/src/world/animator.js`.

## Terbuka
- Judul (Penjaga Lampu hanya judul kerja), nama dunia, nama dan suasana 8 wilayah.
- Cara mengampuni boss (pilihan setelah menang, atau cara menang tertentu).
- Sprite boss khusus: digambar user setelah daftar boss disetujui. Sampai itu boss memakai atlas user yang sudah ada.
