# Story Bible: fantasy RPG (judul belum ada)

Status: STAGE 1 (premis) berjalan. Belum ada yang CANON.
Cerita sebelumnya (mudik dan panggung teater) diarsipkan di `story/archive/STORY_BIBLE_mudik.md` atas permintaan user.

## Cara kerja
- Status setiap keputusan: **CANON** (disetujui user), **PROVISIONAL** (usulan, belum disetujui), **REJECTED**.
- Tidak ada perubahan canon tanpa persetujuan user. Satu pertanyaan fokus per kali.
- Tanpa en dash dan em dash di teks game dan dokumen.

## Arah yang disetujui user
- **CANON:** fantasy RPG dengan banyak boss fight.
- **CANON:** dunia dibagi wilayah; satu boss per wilayah, plus boss akhir.
- **CANON:** combat sederhana, real-time side-scroll: jalan, serang, tangkis. Prototipe di `combat/`.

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

## Yang dipakai ulang
- Sprite user: Najwa dan Daffa (sudah memegang pedang), versi ancient, versi guard (`assets/characters/`). Tidak digambar ulang.
- Wardrobe: rambut, warna, kulit, pakaian.
- Tampilan: preset Dark fantasy di playground, cahaya malam pada karakter, film grade.
- Engine combat `combat/` dan animator `playground/src/world/animator.js`.

## Terbuka
- Premis, judul, nama dunia, jumlah wilayah.
- Sprite boss khusus: digambar user setelah daftar boss disetujui. Sampai itu boss memakai atlas user yang sudah ada.
