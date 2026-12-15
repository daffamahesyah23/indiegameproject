# Semua dialog prolog

Disalin dari `prolog/src/script.js`, urut sesuai alur main. Tulis revisimu langsung di file ini, atau kirim per nomor di chat.
Kode di depan tiap baris (misalnya `feriOpen.2`) menunjuk tempatnya di kode, jadi revisimu bisa dipasang tepat. Kamu tidak perlu mengubah kodenya.

Keterangan:
- **Nama:** baris yang diucapkan, muncul dengan potret wajah dan nama.
- (batin) baris pikiran protagonis, tanpa potret.
- (teks layar) tulisan di layar atau tombol, bukan dialog.
- `{nama}` diganti nama yang diketik pemain.
- Batas canon tetap berlaku: tidak ada nama, jenis, jumlah, atau asal obat; tidak ada close up.

## Sebelum game

1. `warnTitle` (teks layar) Peringatan konten
2. `warn` (teks layar) Game ini membahas depresi, pikiran bunuh diri, dan percobaan bunuh diri (overdosis), termasuk satu adegan percobaan bunuh diri di akhir prolog. Temanya hadir sepanjang cerita.
3. `skip` (teks layar) Lewati adegan sensitif
4. `skipNote` (teks layar) Adegan itu diganti layar gelap dan suara saja. Bisa diubah kapan saja di menu (Esc).
5. `help` (teks layar) Kalau kamu sedang merasa tidak aman, kamu tidak harus menghadapinya sendirian. Hubungi orang yang kamu percaya, atau layanan bantuan:
6. `helpLines.1` (teks layar) Indonesia: SEJIWA, telepon 119 ekstensi 8
7. `helpLines.2` (teks layar) Negara lain: findahelpline.com
8. `helpDraft` (teks layar) Draf: nomor dan layanan diperiksa ulang sebelum rilis.
9. `nameQ` (teks layar) Siapa namamu?
10. `nameNote` (teks layar) Nama ini dipakai di cerita. Ketik, lalu Enter.
11. `lookQ` (teks layar) Seperti apa dirimu?
12. `lookNote` (teks layar) Panah untuk memilih, Enter untuk lanjut.
13. `chapter, title` (teks layar) Prolog: A Life Without Tomorrow

## 1. Minimarket

Dibuka otomatis, lalu yang lain muncul saat diperiksa (E).

14. `feriOpen.1` **Bang Feri:** Maaf, ya.
15. `feriOpen.2` **Bang Feri:** Pusat yang mutusin. Aku juga baru tahu kemarin.
16. `feriOpen.3` **Aku ([nama pemain]):** Nggak apa-apa, Bang.
17. `feriOpen.4` (batin) Aku memang selalu bilang tidak apa-apa. Aku selalu pandai mengucapkannya.

Periksa Bang Feri:
18. `feri` (batin) Bang Feri melihatku dan tidak berkata apa-apa. Mungkin ia mengerti. Mungkin ia cuma capek.

Periksa rak mi instan:
19. `rak.1` (batin) Karena tidak tahu harus berbuat apa dengan tanganku, aku merapikan rak mi instan.
20. `rak.2` (batin) Menghadapkan semua label ke depan. Mendorong yang di belakang ke barisan depan.
21. `rakDone` (batin) Rak yang besok tidak akan dibuka siapa-siapa.
Periksa lagi:
22. `rakAgain` (batin) Sudah rapi. Tidak ada yang akan melihatnya.

Periksa kertas di pintu:
23. `kertas.1` (batin) "Tutup permanen. Mohon maaf atas ketidaknyamanannya."
24. `kertas.2` (batin) Selotipnya sudah tidak lengket. Ujungnya terus melengkung ke dalam, seolah malu dibaca.

Mencoba keluar sebelum merapikan rak:
25. `minimarketBlocked` (batin) Rapihkan rak dulu. Kebiasaan.

## 2. Jalan pulang

Tidak ada dialog. Pikiran yang lewat di atas kepala, satu per satu sambil berjalan.

26. `counting.1` (batin) Uang sewa bulan depan.
27. `counting.2` (batin) Obat Bapak.
28. `counting.3` (batin) Biaya Nala daftar ulang, kalau ia diterima.
29. `counting.4` (batin) Aku sudah menabung untuk itu sih.
30. `counting.5` (batin) Bagaimana denganku?

## 3. Rumah

Periksa Ibu:
31. `ibu` (batin) Ibu tertidur di depan mesin jahit, kepalanya di atas lengan. Kain seragam sekolah orang masih terjepit di bawah jarum.

Periksa tudung saji:
32. `tudung.1` (batin) Di bawah tudung saji: sisa nasi, potongan telur dadar, sedikit sambal.
33. `tudung.2` (batin) Ibu menyiapkannya tadi pagi, seperti setiap pagi.
34. `tudung.3` (batin) Telurnya sudah dingin dan keras di pinggir.
35. `tudungClose` (batin) Aku menutup tudung saji itu lagi.
Periksa lagi:
36. `tudungAgain` (batin) Nanti saja.

Periksa pintu kamar Bapak:
37. `bapak` (batin) Bapak batuk dua kali, lalu diam.

Periksa kardus:
38. `kardus.1` (batin) Seragam minimarket kulipat dan kumasukkan ke kardus bekas air mineral.
39. `kardus.2` (batin) Kuikat dengan tali rafia. Satu lilitan, satu lipatan, ditarik dari bawah.
40. `kardusKnot.1` (batin) Simpul yang tidak akan lepas walau kardusnya dibanting.
41. `kardusKnot.2` (batin) Belajar dari mana, ya, ngiket begini?
42. `kardusKnot.3` (batin) Aku tidak ingat. Tanganku yang ingat.
Periksa lagi:
43. `kardusAgain` (batin) Ikatannya rapi.

Mencoba masuk kamar sebelum selesai:
44. `homeBlocked` (batin) Aku belum mau masuk kamar.

## 4. Kamar

Masuk kamar:
45. `kamarIn` (batin) Kamarku muat untuk kasur, meja kecil, dan satu orang yang tidak bergerak terlalu banyak.

Periksa kardus di bawah kasur:
46. `buku.1` (batin) Di bawah kasur ada kardus lain. Di dalamnya buku sketsa, sampulnya berjamur.
47. `buku.2` (batin) Dulu aku menggambar di situ setiap malam: tempat-tempat yang tidak ada. Kota di atas kura-kura. Tangga yang naik ke awan.
48. `buku.3` (batin) Aku berhenti waktu umur tujuh belas. Sejak itu kardusnya tidak pernah kubuka.
49. `buku.4` (batin) Nanti aja.
Periksa lagi:
50. `bukuAgain` (batin) Nanti aja.

Periksa meja:
51. `pena.1` (batin) Di bawah tumpukan tagihan ada set pena gambar, masih terbungkus plastik.
52. `pena.2` (batin) Hadiah ulang tahun dari Nala tahun lalu. "Iseng aja Kak, lagi diskon," katanya.
53. `pena.3` (batin) Plastiknya masih utuh.
Periksa lagi:
54. `penaAgain` (batin) Dari Nala.

Periksa gambar lama:
55. `gambar` (batin) Gambarku waktu kecil. Kota di atas kura-kura. Masih kutempel, entah kenapa.

Periksa jendela:
56. `jendela` (batin) Di luar, rumah-rumah orang. Lampunya satu-satu padam.

Mencoba keluar kamar:
57. `kamarBlocked` (batin) Nanti dulu.

## 5. Ponsel

Chat dengan Nala di layar ponsel.

58. `buzz` (batin) Ponselku bergetar.
59. `chatIn.1` **Nala (chat):** Kakak
60. `chatIn.2` **Nala (chat):** KAKAK AKU KETERIMA!!!
61. `chatShot` **Nala (foto):** [Pengumuman]
62. `chatAfterRead` (batin) Aku membacanya tiga kali. Dadaku seperti mau lega, tapi lupa caranya.
63. `drafts.1` **Diketik lalu dihapus:** aku juga pengen
64. `drafts.1.after` (batin) Aku menghapusnya.
65. `drafts.2` **Diketik lalu dihapus:** aku (berhenti di sini)
66. `drafts.2.after` (batin) Aku menghapusnya sebelum kalimat itu selesai.
67. `drafts.3` **Diketik lalu dihapus:** kakak senang (berhenti di sini)
68. `drafts.3.after` (batin) Senang. Seharusnya memang itu yang kurasakan.
69. `sent` **Yang terkirim:** selamat ya
70. `typeHint (tombol)` (teks layar) ketik
71. `sendHint (tombol)` (teks layar) kirim

## 6. Malam itu

Tidak bisa dikontrol pemain. Kalau "Lewati adegan sensitif" aktif, bagian ini diganti layar gelap dan suara, lalu langsung ke panggilan Ibu.

Duduk dalam gelap:
72. `dark.1` (batin) Aku duduk di lantai dan tidak menyalakan lampu.
73. `dark.2` (batin) Enam tahun aku bekerja untuk hari ini. Untuk pesan berwarna hijau dengan nama Nala di dalamnya.
74. `dark.3` (batin) Dan hari ini datang. Tapi setelah membaca pesannya, masih tidak ada hari yang kusiapkan untuk diriku sendiri.
75. `dark.4` (batin) Aku selalu bilang nanti. Nanti kalau Nala lulus. Nanti kalau Bapak membaik. Nanti.
76. `dark.5` (batin) Nanti itu kapan?
77. `dark.6` (batin) Aku menunggu jawaban, seperti menunggu bus di halte yang sudah tidak dilewati trayek apa pun.

78. `night.up` (batin) Aku berdiri. Aku tidak ingat memutuskan apa-apa.

Rumah:
79. `night.house` (batin) Rumah sudah gelap, kecuali bohlam di atas mesin jahit.
80. `night.ibu.1` (batin) Ibu masih tertidur di atas lengannya.
81. `night.ibu.2` (batin) Kalau aku membangunkannya sekarang, ia akan bertanya kenapa aku belum tidur.
82. `night.ibu.3` (batin) Dan aku akan bilang tidak apa-apa.

Laci:
83. `night.drawer.1` (batin) Bunyi lacinya lebih keras dari yang kukira. Ibu tidak bergerak.
84. `night.drawer.2` (batin) Tanganku meraba ke dalam laci sampai menemukan bungkusan-bungkusan kecil itu, lalu menggenggamnya.
85. `night.drawer.3` (batin) Aku menutup laci lagi, pelan-pelan.
86. `night.sorry` **Aku ([nama pemain]):** Maaf, Bu.
87. `night.sorryIbu` **Ibu:** *Tanpa Suara*

Kembali ke kamar:
88. `night.back.1` (batin) Aku kembali dan duduk di lantai, bersandar ke kasur.
89. `night.back.2` (batin) Tanganku gemetar sampai permukaan airnya beriak.
90. `night.long.1` (batin) Aku lama sekali duduk begitu.
91. `night.long.2` (batin) Aku tidak ingin mati.
92. `night.long.3` (batin) Aku cuma ingin semuanya berhenti.
93. `night.long.4` (batin) Aku lelah harus selalu menjawab bahwa semuanya baik-baik saja, hanya supaya tidak ada yang bertanya lagi.
94. `night.long.5` (batin) Aku ingin waktu berhenti. Satu malam saja, tanpa hari esok.

Ponsel menyala, chat masuk di layar:
95. `thanks` **Nala (chat, jam 23.52):** Kakak makasih ya.
96. `night.flip` (batin) Aku membalik ponsel itu. Cahayanya masih merembes dari pinggir.
97. `night.nala.1` (batin) Maaf, Nala. Kamu tidak salah apa-apa.
98. `night.nala.2` (batin) Kamu hanya tidak tahu betapa lama aku menunda hidupku sendiri, aku bahkan tidak tahu harus mulai dari mana.

Sesudahnya:
99. `night.did` (batin) Aku melakukannya.
100. `night.after.1` (batin) Tidak ada yang dramatis. Tidak ada musik.
101. `night.after.2` (batin) Cuma bunyi gelas yang diletakkan lagi di lantai, dan napasku sendiri, yang tiba-tiba terdengar terlalu keras.
102. `night.slump` (batin) Badanku merosot ke samping, pelan, sampai pipiku menyentuh lantai. Aku berbaring di situ.
103. `night.regret.1` (batin) Aku takut.
104. `night.regret.2` (batin) Aku pikir aku sudah tidak peduli dengan apa pun.
105. `night.call.1` (batin) Aku mau memanggil Ibu. Mulutku terbuka.
106. `night.call.2` (batin) Suaranya tidak keluar.
107. `night.reach` (batin) Aku meraih ponsel. Tanganku menyenggol gelas.
108. `night.far` (batin) Ponselnya terlalu jauh. Atau tanganku yang terlalu pendek malam itu.

Gelap:
109. `night.power` (batin) Listrik padam.
110. `night.song` (batin) Lagu lama. Suaranya tipis dan pecah-pecah, seperti dari ruangan lain, dari tahun lain.
111. `night.ceiling` (batin) Langit-langit kamar mulai luruh.
112. `night.floor` (batin) Jadi ini akhirnya.

Pintu terbuka:
113. `call` **Ibu:** {nama}? {nama}!
114. `night.answer` (batin) Aku ingin menjawab.

Penutup (teks di layar hitam, tiap baris lanjut dengan E atau klik):
115. `outro.1` (batin) Lagunya masih terdengar.
116. `outro.2` (batin) Lalu, di bawah lagu itu, ada bunyi lain.
117. `outro.3` (batin) Angin.

## Bab 1. Padang Gantung (awal)

Sesudah "Angin." layar hitam langsung fade masuk ke padang, tanpa layar tulisan. Diambil dari `story/buku/01_bagian_satu.md`.

118. `bab1.wake.1` (batin) Rumputnya basah dan bau matahari.
119. `bab1.wake.2` (batin) Itu hal pertama yang kusadari: bahwa rumput bisa bau matahari, dan bahwa aku berbaring di atasnya, dengan langit yang terlalu biru di atasku.
120. `bab1.wake.3` (batin) Hal kedua: di langit itu ada pulau.
121. `bab1.sit` (batin) Aku duduk. Badanku tidak sakit. Itu yang paling aneh.

Periksa tiang jemuran:
122. `bab1.tiang.1` (batin) Dari bawah setiap pulau menjuntai tali, turun ke tanah, terikat di tiang jemuran.
123. `bab1.tiang.2` (batin) Tiang jemuran biasa. Besi, cat hijau yang mengelupas, persis seperti di gang rumahku.

Periksa pulau:
124. `bab1.pulau.1` (batin) Bukan awan. Pulau. Gumpalan tanah sebesar rumah, lengkap dengan rumput dan satu-dua pohon pisang, melayang pelan seperti balon yang kebanyakan isi.
125. `bab1.pulau.2` (batin) Di beberapa pulau malah ada jemuran baju yang berkibar: kaus, sarung, entah milik siapa.

## Menu

126. `menu.1` (teks layar) Lanjut
127. `menu.2` (teks layar) Lewati adegan sensitif
128. `menu.3` (teks layar) Ganti nama
129. `menu.4` (teks layar) Info bantuan
130. `menu.5` (teks layar) Mulai ulang
131. `menuSkipScene` (teks layar) Lewati adegan ini

