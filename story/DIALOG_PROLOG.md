# Semua dialog prolog dan Bab 1

Disalin dari `prolog/src/script.js` (prolog) dan `prolog/dialog/bab1.js` (Bab 1), urut sesuai alur main. Dialog Bab 1 bisa kamu edit langsung di `prolog/dialog/bab1.js` (petunjuk dan alurnya ada di kepala file itu). Untuk yang lain, tulis revisimu di file ini atau kirim per nomor di chat.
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

## Bab 1. Padang Gantung

Sesudah "Angin." layar hitam langsung fade masuk ke padang, tanpa layar tulisan. Diambil dari `story/buku/01_bagian_satu.md`, urut tujuh beat di `MAIN_STORY.md`. Halaman tes per beat: `bab1/`.


Buka mata (cutscene POV: hanya langit cerah dan matahari; kelopak, kedip; dialog di bawah):
118. `bab1.eyes1.1` (batin) Terang.
119. `bab1.eyes1.2` (batin) Terlalu terang.
120. `bab1.eyes2.1` (batin) Inikah neraka?
121. `bab1.eyes2.2` (batin) Langit. Birunya terang sekali.
122. `bab1.eyes2.3` (batin) Dan matahari. Bulat, hangat, tidak menyilaukan lagi, seperti sedang menunggu aku bangun.
123. `bab1.eyes2.4` (batin) Aku tidak ingat kapan terakhir aku melihat langit selebar ini.

Bangun (dari samping, setelah POV):
124. `bab1.wake.1` (batin) Rumputnya basah dan bau matahari.
125. `bab1.wake.2` (batin) Itu hal pertama yang kusadari: bahwa rumput bisa bau matahari, dan bahwa aku berbaring di atasnya, dengan langit yang terlalu biru di atasku.
126. `bab1.wake.3` (batin) Hal kedua: di langit itu ada pulau.
127. `bab1.wake.4` (batin) Bukan awan. Gumpalan tanah, lengkap dengan rumput dan pohon, melayang seperti balon.
128. `bab1.wake.5` (batin) Dan dari bawah setiap pulau menjuntai tali, turun ke tanah, terikat di tiang jemuran?
129. `bab1.wake.6` (batin) Di beberapa pulau malah ada jemuran baju yang berkibar: kaus, sarung, entah milik siapa.
130. `bab1.sit` (batin) Aku duduk. Badanku tidak sakit. Itu yang paling aneh.

Bang Simpul memanggil dari tiang Si Gendut:
131. `bab1.call.1` **Bang Simpul:** Selamat pagi!
132. `bab1.call.2` (batin) Seorang laki-laki berdiri di dekat tiang terdekat, menarik tali dengan dua tangan. Badannya kurus tapi lengannya seperti akar pohon.
133. `bab1.call.3` **Aku ([nama pemain]):** Maaf?
134. `bab1.call.4` **Bang Simpul:** Tali nomor tiga dari tadi rewel. Sini, pegangin.

Memegang tali nomor tiga:
135. `bab1.hold.1` (batin) Aku tidak tahu kenapa aku nurut. Mungkin karena enam tahun di minimarket mengajariku bahwa kalau orang menyuruh dengan yakin, lebih cepat dituruti daripada ditanya.
136. `bab1.hold.2` (batin) Aku memegang tali itu. Pulau di atas kami bergoyang, menyentak, seperti kucing yang tidak mau dimandikan.
137. `bab1.names.1` **Bang Simpul:** Nah. Diem, Si Gendut. Diem.
138. `bab1.names.2` **Aku ([nama pemain]):** Pulaunya punya nama?
139. `bab1.names.3` **Bang Simpul:** Semuanya punya nama. Itu Si Gendut, itu Mbak Lurus, yang di sana Pak Bandel, dia paling susah.
140. `bab1.names.4` **Bang Simpul:** Aku Simpul. Orang-orang manggil Bang Simpul. Kamu?
141. `bab1.names.5` **Aku ([nama pemain]):** {nama}.
142. `bab1.names.6` (batin) Ia mengangguk.
143. `bab1.names.7` **Bang Simpul:** Iket. Ke tiang.
144. `bab1.tieIntro` (batin) Aku melilitkannya. Tanganku tahu urutannya lebih dulu dari kepalaku: depan tiang, belakang tiang, depan lagi, selang seling seperti anyaman tikar.

(Puzzle simpul: lilitan depan atau belakang tiang harus selang seling, lalu tarik tepat waktu.)

Sesudah simpul jadi:
145. `bab1.tie` (batin) Satu lilitan, satu lipatan, ditarik dari bawah.
146. `bab1.remember.1` (batin) Bang Simpul menatap ikatan itu, lalu menatapku.
147. `bab1.remember.2` **Bang Simpul:** Anak pintar.
148. `bab1.remember.3` **Aku ([nama pemain]):** Eh?
149. `bab1.remember.4` (batin) Ia membuka mulut, lalu menutupnya lagi. Keningnya berkerut, seperti orang yang mencari kacamata yang sedang ia pakai.
150. `bab1.remember.5` **Bang Simpul:** ...
151. `bab1.chores` **Bang Simpul:** Mbak Lurus sama Pak Bandel juga kendor. Kencengin.

Mengencangkan Mbak Lurus (puzzle, empat lilitan, satu simpul mati), lalu:
152. `bab1.lurus` (batin) Mbak Lurus diam saja ditarik. Satu tarikan, dan talinya kencang.

Mengencangkan Pak Bandel (puzzle, enam lilitan, dua simpul mati, Pak Bandel menyentak):
153. `bab1.bandel.1` (batin) Pak Bandel terus mencoba kabur ke arah timur.
154. `bab1.bandel.2` **Aku ([nama pemain]):** Diem, Pak Bandel.
155. `bab1.bandel2` (batin) Ia menyentak sekali lagi, lalu diam. Kencang.

Sesudah dua tambatan:
156. `bab1.joy.1` (batin) Sepanjang pagi aku membantunya. Ternyata pekerjaan itu menyenangkan dengan cara yang sulit dijelaskan: ada tali yang kendur, kau tarik, lalu ia kencang. Selesai.
157. `bab1.joy.2` (batin) Tidak ada yang menunggu di baliknya.

Surat untuk Pak Haji (kamera menoleh ke kucing):
158. `bab1.letter.1` (batin) Selembar amplop terbang terbawa angin, berbelok tajam, menukik, dan menempel di wajahku.
159. `bab1.letter.2` (batin) Untuk: Pak Haji.
160. `bab1.letter.3` **Bang Simpul:** Itu surat. Dianter angin. Angin di sini nggak bisa baca, jadi sering nyasar.
161. `bab1.letter.4` **Aku ([nama pemain]):** Pak Haji siapa?
162. `bab1.letter.5` (batin) Ia menunjuk dengan dagunya.
163. `bab1.cat.1` (batin) Di bawah tiang jemuran nomor empat, seekor kucing belang tidur dengan perut ke atas.
164. `bab1.cat.2` **Aku ([nama pemain]):** Pak Haji? Kucing? Kucing dapat surat?
165. `bab1.cat.3` **Bang Simpul:** Kenapa nggak? Kalau nyasar ke kamu, kamu boleh baca. Asal dibales.
166. `bab1.letterRead.1` (batin) Aku membukanya. Isinya satu kalimat, ditulis dengan huruf yang besar-besar: Ikan asinnya jangan diambil lagi.
167. `bab1.letterRead.2` (batin) Aku menulis balasan di baliknya "Maaf, nanti tidak lagi. Salam, Pak Haji." lalu melepaskannya ke angin.
168. `bab1.laugh.1` (batin) Amplop itu melayang, ragu-ragu, lalu terbang ke arah yang benar.
169. `bab1.laugh.2` (batin) Untuk pertama kali sejak entah kapan, aku hampir tertawa.

Siang, gerobak singkong (Beli singkong):
170. `bab1.noon` **Bang Simpul:** Udah siang. Makan dulu.
171. `bab1.cart.1` (batin) Gerobak singkong itu mangkal di bawah Si Gendut: gerobak kayu beroda sepeda, beratap terpal biru, dengan dandang aluminium yang tidak berhenti mengepul.
172. `bab1.cart.2` (batin) Penjualnya seorang ibu yang mengipasi tungku dengan kipas bambu.
173. `bab1.seller.1` **Penjual singkong:** Baru, ya?
174. `bab1.seller.2` **Aku ([nama pemain]):** Kelihatan, Bu?
175. `bab1.seller.3` **Penjual singkong:** Kelihatan. Yang baru biasanya laper. Yang lama biasanya lupa laper.
176. `bab1.seller.4` (batin) Ia menyendok singkong ke selembar daun pisang. Uapnya naik, wangi, manis.
177. `bab1.seller.5` **Aku ([nama pemain]):** Ibu udah lama jualan di sini?
178. `bab1.seller.6` (batin) Kipasnya berhenti, sebentar saja.
179. `bab1.seller.7` **Penjual singkong:** Dari dulu. Singkongnya juga dari dulu. Tiap sore dandangnya kosong, tiap pagi penuh lagi.
180. `bab1.seller.8` **Aku ([nama pemain]):** Siapa yang ngisi, Bu?
181. `bab1.seller.9` (batin) Ia menatapku, lalu menatap dandangnya, seolah pertanyaan itu belum pernah lewat di kepalanya.
182. `bab1.seller.10` **Penjual singkong:** Ya dandangnya.
183. `bab1.two` **Bang Simpul:** Pesan Dua ya, Bu.

Tikar di bawah Si Gendut (Duduk):
184. `bab1.pay` (batin) Siangnya kami makan singkong rebus di bawah Si Gendut. Bang Simpul membayar penjualnya dengan tiga kancing baju.
185. `bab1.buttons` **Bang Simpul:** Kancing jas lebih mahal. Kancing celana jeans, wah, itu bisa buat beli kambing.
186. `bab1.ask.1` (batin) Aku cukup lama berbincang santai dengan Bang Simpul. Setelah itu aku bertanya, pertanyaan yang selalu kutanyakan pada orang yang baru kukenal:
187. `bab1.ask.2` **Aku ([nama pemain]):** Maaf diluar topik, selama hidup Abang, Abang ada hal yang... disesalin?
188. `bab1.ask.3` (batin) Bang Simpul mengunyah lama.
189. `bab1.nothing.1` **Bang Simpul:** Aku?
190. `bab1.nothing.2` **Bang Simpul:** Nggak ada yang nyangkut di aku. Hidupku ya ini. Megangin pulau.
191. `bab1.hum.1` (batin) Lalu ia mulai bersenandung. Lagunya aneh, nadanya naik-turun seperti ombak.
192. `bab1.hum.2` (batin) Aku tidak tahu lagu itu. Ia sepertinya tidak sadar sedang menyanyikannya.
193. `bab1.hum.3` (batin) Di padang yang tidak punya laut.

Senja pertama (sesudah baris ini semua berhenti tanpa teks):
194. `bab1.duskComes` (batin) Lalu senja datang.
195. `bab1.everyone` (batin) Langit mendadak menjadi warna jeruk, lalu warna kunyit, lalu warna yang tidak ada namanya. Dan semua orang berhenti.
196. `bab1.what.1` (batin) Lalu selesai. Semua meneruskan apa yang tadi mereka kerjakan, seolah tidak ada yang terjadi.
197. `bab1.what.2` **Aku ([nama pemain]):** Itu tadi apa?
198. `bab1.what.3` **Bang Simpul:** Apa?
199. `bab1.what.4` **Aku ([nama pemain]):** Semua orang berhenti. Liat ke sana.
200. `bab1.what.5` (batin) Bang Simpul menatapku seperti aku bertanya kenapa air basah.
201. `bab1.what.6` **Bang Simpul:** Udah jamnya.

Senja ke malam (langit ungu, penjual pulang mendorong gerobak, lampu teplok):
202. `bab1.purple` (batin) Langit pelan-pelan meredup.
203. `bab1.pack` (batin) Penjual singkong menutup dandangnya, melipat terpal, dan mendorong gerobaknya pulang. Roda sepedanya berderit di jalan tanah.
204. `bab1.bye` **Penjual singkong:** Besok lagi, ya. Kalau dandangnya mau.
205. `bab1.bed.1` (batin) Bang Simpul menggulung sisa tali di bahunya dan menunjuk ke atas, ke Mbak Lurus.
206. `bab1.bed.2` **Bang Simpul:** Kamu tidur di situ. Paling tenang dia. Nggak pernah ngigo.
207. `bab1.bed.3` **Aku ([nama pemain]):** Di atas?
208. `bab1.bed.4` **Bang Simpul:** Di mana lagi? Di bawah banyak semut.
209. `bab1.lamp.1` (batin) Di kaki tiang Mbak Lurus, Bang Simpul mengeluarkan lampu teplok kecil dari tasnya, menyalakannya dengan sebatang korek, lalu menggantungnya di ujung palang.
210. `bab1.lamp.2` (batin) Apinya kuning, kecil, bergoyang pelan, dan tiba-tiba padang terasa lebih sempit dan lebih ramah.
211. `bab1.lamp.3` **Bang Simpul:** Biar Mbak Lurus nggak kaget kalau gelap.

Menarik Mbak Lurus turun (tekan E berulang), naik:
212. `bab1.lower` (batin) Ia mengendurkan simpul di tiang, dan kami menarik talinya bersama-sama, pelan, tangan di atas tangan.
213. `bab1.lowered.1` (batin) Mbak Lurus turun sedikit demi sedikit, seperti perahu yang ditarik ke dermaga, sampai akar-akar di bawahnya bisa kuraih dari palang tiang.
214. `bab1.lowered.2` **Bang Simpul:** Naik.
215. `bab1.climb` (batin) Aku memanjat. Tiang, palang, akar, lalu rumput. Rumput di atas pulau itu lebih lembut dari kasur di kamarku.
216. `bab1.rise` (batin) Bang Simpul menunggu dibawah.
217. `bab1.firstStar` (batin) Bintang-bintang muncul tepat di atas kepala, seperti seseorang baru saja menyalakannya.
Tulisan saat menarik tali:
218. `bab1.lowerHint` (teks layar) Tekan E berulang untuk menarik
219. `bab1.lowerHintTouch` (teks layar) Ketuk berulang untuk menarik

Malam di Mbak Lurus:
220. `bab1.night` (batin) Malam itu aku tidur di pulau kecil bernama Mbak Lurus, yang menurut Bang Simpul paling tenang. Langitnya penuh bintang yang terlalu dekat.
221. `bab1.count` (batin) Aku mencoba menghitungnya. Sampai dua puluh tiga, lalu satu bintang bergeser sedikit ke kiri, seperti orang yang membetulkan duduknya, dan aku harus mulai lagi dari satu.
222. `bab1.talk1.1` (batin) Dari bawah, dari kaki tiang, terdengar suara Bang Simpul.
223. `bab1.talk1.2` **Bang Simpul:** Belum tidur?
224. `bab1.talk1.3` **Aku ([nama pemain]):** Bintangnya kedeketan, Bang.
225. `bab1.talk1.4` **Bang Simpul:** Ya namanya juga di atas.
226. `bab1.talk1.5` **Bang Simpul:** Jangan ditunjuk-tunjuk. Nanti pada ge-er.
227. `bab1.talk1.6` (batin) Aku menurunkan tanganku. Aku bahkan tidak sadar sedang menunjuk.
228. `bab1.firefly` (batin) Seekor kunang-kunang naik dari rumput, lewat di depan mukaku, lalu terus naik, seperti mau ikut jadi bintang.
229. `bab1.talk2.1` **Aku ([nama pemain]):** Bang.
230. `bab1.talk2.2` **Bang Simpul:** Hm.
231. `bab1.talk2.3` **Aku ([nama pemain]):** Besok aku ngapain?
232. `bab1.talk2.4` (batin) Lama tidak ada jawaban. Kukira ia sudah tidur. Talinya berderit sekali, pelan, waktu angin lewat.
233. `bab1.talk2.5` **Bang Simpul:** Besok ya besok. Malem ya tidur.
234. `bab1.sway` (batin) Mbak Lurus bergoyang sedikit, ke kiri, ke kanan, seperti ayunan yang didorong angin, lalu diam.
235. `bab1.nothingThought` (batin) Aku tidak memikirkan apa-apa. Bahkan tidak sadar sejak kapan pikiranku menjadi sesunyi ini.

Pagi, mengulur tali Mbak Lurus (puzzle ulur tali; paySlipped hanya kalau tali pernah lolos):
236. `bab1.morning` (batin) Paginya aku melompat turun ke rumput. Bang Simpul masih dibawah, lalu ia mengulur tali Mbak Lurus
237. `bab1.payAsk.1` **Bang Simpul:** Bantu ulur.
238. `bab1.payAsk.2` **Bang Simpul:** Pelan. Kalau dilepas sekaligus, dia kaget, terus ngambek seharian.
239. `bab1.payGrab` (batin) Tali itu hidup di tanganku. Mbak Lurus ingin pulang ke tempatnya di atas sana, dan setiap kali angin lewat, tarikannya jadi dua kali lebih kuat.
240. `bab1.paySlipped` (batin) Sekali tali itu lolos sejengkal dan pulaunya tersentak, dan Bang Simpul menangkap tali di belakangku tanpa berkata apa-apa.
241. `bab1.payDone.1` (batin) Lalu Mbak Lurus sampai di tempatnya, dan talinya tegak lagi, tenang, seperti tidak pernah diganggu.
242. `bab1.payDone.2` (batin) Bang Simpul mengikat ujungnya ke tiang dengan satu simpul yang tidak sempat kulihat.
243. `bab1.village.1` **Bang Simpul:** Ke Nek Sumi sana.
244. `bab1.village.2` (batin) Ia menunjuk ke kanan, ke arah atap-atap rendah dan asap dapur di kejauhan.
245. `bab1.breakfast.1` **Bang Simpul:** Belum sarapan kan, mukamu.
246. `bab1.breakfast.2` (batin) Aku mau bilang aku tidak lapar.
247. `bab1.laughs` (batin) Lalu perutku berbunyi, keras, dan Bang Simpul tertawa sampai Si Gendut ikut bergoyang.
248. `bab1.sumi.1` **Bang Simpul:** Tuh kan. Udah, sana ke Nek Sumi.
249. `bab1.sumi.2` **Bang Simpul:** Jangan singkong melulu. Kemarin siang singkong, lama-lama lidahmu ikut bosen.
Tulisan di panel puzzle ulur tali:
250. `bab1.payHint` (teks layar) Tekan terus E untuk mengulur
251. `bab1.payHintTouch` (teks layar) Tekan terus layar untuk mengulur
252. `bab1.payWind` (teks layar) Angin datang! Lepas dulu
253. `bab1.paySlip` (teks layar) Lolos! Tunggu anginnya lewat

Kalau pemain ke ujung kanan sebelum pagi:
254. `bab1.notYet` **Bang Simpul:** Eh, mau ke mana? Talinya belum beres.

Layar akhir:
255. `endTitle` (teks layar) Bersambung
256. `endNext` (teks layar) Bab 2: Kampung Jam Tujuh (belum dibuat)
257. `endAgain` (teks layar) Main lagi

## Menu

258. `menu.1` (teks layar) Lanjut
259. `menu.2` (teks layar) Lewati adegan sensitif
260. `menu.3` (teks layar) Ganti nama
261. `menu.4` (teks layar) Info bantuan
262. `menu.5` (teks layar) Mulai ulang
263. `menuSkipScene` (teks layar) Lewati adegan ini

