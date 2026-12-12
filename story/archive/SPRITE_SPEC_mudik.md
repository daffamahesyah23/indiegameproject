> Diarsipkan: diganti fantasy RPG atas permintaan user (2026-12-12). Disimpan supaya bisa diambil lagi.

# Spesifikasi sprite tokoh baru (untuk digambar user)

Pegangan untuk menggambar tokoh di luar protagonis. Gaya, outline, dan cara shading mengikuti atlas Najwa dan Daffa
yang sudah ada (`assets/characters/`). Game hanya **mencerminkan** dan **mengalikan sprite dengan cahaya**, tidak pernah
menggambar ulang. Jadi albedo digambar sebagai warna tengah, tanpa cahaya lampu yang dilukis.

Status: **PROVISIONAL**. Usia orang tua dan nenek di bawah ini saran, belum canon.

## 1. Format teknis (sama dengan atlas yang ada)

- **Sel** 80 x 56 px, atlas **10 kolom**, satu baris per animasi.
- **Menghadap kanan.** Kiri didapat dengan mencerminkan.
- **Garis kaki** di tengah bawah sel. Kaki berdiri di baris piksel terbawah yang terisi, sama untuk semua frame idle.
- **PNG transparan**, tanpa anti-alias di tepi. Satu piksel seni = satu piksel.
- **Tinggi tubuh** mengikuti skala Najwa dan Daffa:
  - orang dewasa setinggi mereka;
  - Raka (17) hampir setinggi;
  - Mbah Lestari sedikit lebih pendek dan agak membungkuk.
- **Nama file:** `assets/characters/<nama>/<nama>-atlas.png`, lalu didaftarkan di `anims.json` seperti tokoh lain.

## 2. Baris animasi

**Minimum untuk semua NPC:**

| Baris | Animasi | Frame (saran) | fps (saran) | Catatan |
|---|---|---|---|---|
| 0 | idle | 8 | 1.8 | napas pelan, seperti idle Najwa |
| 1 | walk | 8 | 9 | |
| 2 | talk | 8 | 5 | dipakai di semua dialog |
| 3 | sit | 8 | 1.7 | meja makan (Bab 1, 6, 8) |

Urutan baris NPC sengaja dibuat lebih pendek dari atlas protagonis. Barisnya dicatat di `anims.json` per tokoh.

**Baris khusus per tokoh**: lihat bagian 3. Semuanya opsional. Kalau belum ada, adegan memakai idle atau talk.

## 3. Per tokoh (urutan prioritas gambar)

### 3.1 Arunika (prioritas 1)
- **Usia:** 27, kakak sulung perempuan.
- **Siluet pembeda:** rambut panjang diikat rendah (praktis, orang yang bekerja di warung), bahu sedikit tegap.
- **Pakaian 2009:**
  - kaus atau kemeja lengan pendek yang sudah sering dicuci, celana kain;
  - sandal jepit di rumah;
  - untuk epilog: jaket dan tas ransel besar.
- **Palet saran:** biru laut pudar sebagai warna pribadi (mimpi melaut, Sisi B), krem, dan cokelat.
- **Properti:** kunci gudang di gantungan celana.
- **Baris khusus:**
  - carry (mengangkat kardus, Bab 3);
  - balance-walk (berjalan di atas rel, Bab 7);
  - wave (melambai dari kereta, Epilog).
- **Bab:** semua bab.

### 3.2 Raka (prioritas 2)
- **Usia:** 17, kelas akhir SMA.
- **Siluet pembeda:** kurus, agak bungkuk karena malu, rambut sedikit berantakan.
- **Pakaian:** seragam SMA (kemeja putih, celana abu-abu) untuk siang, kaus band lokal dan celana pendek untuk sore.
- **Palet saran:** putih dan abu-abu seragam, aksen hijau.
- **Properti:** HP lipat. Motor bebek digambar terpisah sebagai properti, bukan bagian sprite.
- **Baris khusus:**
  - phone (mengetik SMS, Bab 2 dan 6);
  - pull (menarik protagonis dari rel, Bab 5);
  - shake (gemetar sesudahnya).
- **Bab:** semua bab.

### 3.3 Pak Rangga (prioritas 3)
- **Usia (saran):** sekitar 55. Mantan petugas sinyal.
- **Siluet pembeda:** berbadan kokoh, berdiri tegak, tangan sering di belakang punggung.
- **Pakaian:** kemeja dinas lama yang sudah pudar, celana kain, sandal.
- **Palet saran:** biru dinas pudar dan cokelat tua.
- **Properti:** termos atau rantang makan siang (Bab 3).
- **Baris khusus:**
  - lever (menarik tuas, Bab 3 dan Epilog);
  - laugh (tawa pertama, Bab 3).
- **Bab:** 1, 3, 6, 8, Epilog.

### 3.4 Bu Rahayu (prioritas 4)
- **Usia (saran):** sekitar 52. Usaha kue dan katering dari rumah.
- **Siluet pembeda:** celemek, gerak cepat, selalu membawa sesuatu.
- **Pakaian:** daster atau blus rumahan, celemek, kerudung opsional (keputusan user).
- **Palet saran:** merah bata dan krem.
- **Properti:** buku catatan SMS (benda penting, Bab 1, 4, 8, Epilog), loyang kue.
- **Baris khusus:**
  - write (menyalin ke buku);
  - close-book (menutup buku cepat, Bab 4);
  - hug (memeluk, Bab 6 dan Epilog).
- **Bab:** semua bab.

### 3.5 Mbah Lestari (prioritas 5)
- **Usia (saran):** sekitar 78.
- **Siluet pembeda:** pendek, sedikit membungkuk, tapi langkahnya mantap. Orang yang pernah memilih dirinya sendiri.
- **Pakaian:** kebaya sederhana atau baju kurung, kain, selendang.
- **Palet saran:** hijau tua dan cokelat batik.
- **Properti:** papan nama warung (diserahkan di Bab 7).
- **Baris khusus:**
  - pack (mengemas barang, Bab 3);
  - hand-over (menyerahkan papan nama, Bab 7).
- **Bab:** 1, 3, 5, 7, 8, Epilog.

### 3.6 Nugraha (prioritas 6)
- **Usia:** 25, sahabat masa kecil.
- **Siluet pembeda:** headphone di leher, gerak santai, berat badan sedikit lebih dari protagonis.
- **Pakaian:** kemeja flanel terbuka di atas kaus, celana jins.
- **Palet saran:** merah flanel dan jins biru.
- **Properti:** mikrofon radio amatir, buku log pendengar.
- **Baris khusus:**
  - broadcast (siaran, duduk di depan mikrofon, Bab 4);
  - wait (menunggu di peron, Bab 6, kilas balik 2002).
- **Bab:** 1 (dari luar), 4, 6, 8, Epilog.

### 3.7 Warga (prioritas 7)
- Kepala stasiun, petugas pos, janda, kawan lama nenek, om, tante, sepupu, penjual nasi goreng.
- Cukup idle, walk, dan talk.
- Boleh berbagi tubuh dasar dengan palet dan kepala yang berbeda.

## 4. Figuran panggung

- Di panggung, warga muncul sebagai **figuran**: versi "properti" dari tokoh yang sama.
- Cukup baris idle dan talk. Warnanya diturunkan dari palet kardus (lihat `combat/src/stage.js`), dengan tepi kardus dan selotip.
- **Figuran Arunika** punya varian khusus: **wajah kosong** (Bab 1-6) dan **wajah asli** (Bab 7).
- Figuran bisa dibuat dari sprite tokoh aslinya dengan pemetaan warna saat game berjalan. Kalau begitu, cukup gambar tokoh aslinya dulu.

## 5. Pemeran pengganti (tidak perlu digambar baru)

- Si Mapan, Yang Datang, Si Pendongeng, dan Yang Bicara memakai **tubuh protagonis** pilihan pemain.
- Pembedanya lewat rambut, pakaian, dan postur dari sistem wardrobe (§8 bible):
  - **Si Mapan:** kemeja rapi dan rambut klimis.
  - **Yang Datang:** kaus radio dan headphone.
  - **Si Pendongeng:** versi anak 11 tahun. Ini perlu atlas sendiri, dan menjadi satu-satunya pengecualian.
  - **Yang Bicara:** baju 2002 dan kertas di tangan.
- Di prototipe combat, Si Mapan sementara memakai sprite protagonis apa adanya di bawah cahaya dingin.
