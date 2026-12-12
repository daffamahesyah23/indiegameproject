> Diarsipkan: diganti fantasy RPG atas permintaan user (2026-12-12). Disimpan supaya bisa diambil lagi.

# Story Bible (judul belum ada)

Dokumen kerja cerita game. Disusun bersama lewat diskusi (narrative director + user).

**Aturan gaya penulisan (dari user, berlaku sepanjang pembuatan game):** jangan pakai tanda pisah en dash atau em dash di teks game maupun dokumen, karena terasa seperti tulisan AI. Pakai koma, titik dua, titik, kurung, atau tanda hubung biasa (-) untuk rentang angka.
**Belum ada kode untuk cerita ini.** Setiap keputusan punya status. Canon hanya berubah dengan persetujuan eksplisit user.

| Status | Arti |
|---|---|
| **CANON** | Disetujui eksplisit dan dikunci |
| **APPROVED-DRAFT** | Disetujui sebagai arah ("sesuai rekomendasi"), tapi belum lewat audit continuity (STAGE 7). Bisa berubah lewat audit, dengan izin user |
| **TERBUKA** | Belum diputuskan |
| **REJECTED** | Diputuskan tidak dipakai |

Tahap: STAGE 1-5 **CANON** (STAGE 3-5 dikunci user setelah audit putaran 1-2, §9) · STAGE 6 selesai (Prolog, Bab 1-8, Epilog disetujui user) · STAGE 7 audit putaran 3 diterapkan (§9) · STAGE 8 berjalan: prototipe combat `combat/` dan spesifikasi sprite `story/SPRITE_SPEC.md`.

---

## 0. Canon Registry

### CANON
- **Format.** Story-driven RPG, 2D side-scrolling, kota kecil fiktif, dunia nyata dan dunia surreal, tone balanced (hangat, nostalgik, emosional, kadang mengusik), tema **identitas**, combat simbolik, ending **bittersweet**, durasi 10-14 jam.
- **Judul.** Belum ada (TERBUKA, §7). "ZABUZA" bukan judul game.
- **Inti.** *The Self We Could Have Been*: "Apakah kita masih diri kita kalau dulu memilih berbeda?"
- **Alternate Self.** Selalu punya tiga lapisan:
  - **Unchosen** (asal): sebuah persimpangan nyata;
  - **Imagined** (wujud): dibentuk dari bayangan;
  - **Unfinished** (jiwa): sifat atau keinginan yang ditinggalkan.
- **Kesadaran Alternate Self bertingkat** mengikuti tingkat realitasnya. Satu Alternate Self sadar penuh sejak awal.
- **Protagonis.**
  - Dewasa muda, umur sekitar 25-28, pulang ke kota asal.
  - Ada kilas balik pendek tanpa combat.
  - Pemain memilih wujud (Najwa/Daffa) dan penampilan lewat wardrobe di awal game, lalu memberi nama sendiri.
  - Cerita sama untuk semua pilihan, dengan latar belakang netral gender. Sprite yang tidak dipilih **tidak muncul**.
- **Karakter kedua.** Tokoh baru (sprite baru) yang dulu memilih tetap tinggal, dan kini bersiap pergi: **kakak perempuan, Arunika**.
- **Nama.**

  | Peran | Nama | Makna / payoff |
  |---|---|---|
  | Kota asal | **Kalisunyi** | "Sungai yang sunyi": kota yang makin sepi |
  | Kakak (P) | **Arunika** | "Cahaya matahari terbit": ia berangkat saat epilog *Fajar* |
  | Adik (L) | **Raka** | Dalam bahasa Jawa halus berarti "kakak": si bungsu yang disiapkan jadi pengganti berikutnya |
  | Ayah | **Pak Rangga** | |
  | Ibu | **Bu Rahayu** | "Selamat, sejahtera": ibu yang paling berharap anaknya berhasil |
  | Nenek | **Mbah Lestari** | "Abadi, terjaga": ironis, ia justru sedang menutup warung dan merelakan |
  | Sahabat | **Nugraha** | "Anugerah" |
  | Kota tujuan Arunika | **Teluk Nagara** | Kota pelabuhan. Diubah dari "Teluknaga" karena itu nama tempat nyata |

  Protagonis memakai nama bawaan **Najwa / Daffa**, atau nama dari pemain.
- **Inti emosi.** Pola protagonis **membentuk diri demi harapan orang lain**, berpusat pada satu momen konkret yang juga mengubah hidup orang lain.
- **Tiga lapis misteri.**
  1. Pemicu pulang.
  2. Apa sebenarnya Alternate Self.
  3. Apa arti momen itu bagi orang lain yang terlibat.
- **Dunia.**
  - Negara fiktif ala Indonesia, berbahasa Indonesia, dengan merek, mata uang, kereta, dan pos fiktif.
  - Cerita berlatar akhir 2000-an, masa kecil protagonis di 1990-an. Peristiwa sejarah besar tidak dijadikan poros plot.
- **Kota.**
  - Kota persimpangan rel di lembah, dulu ramai lalu menyusut setelah jalur baru melewati kota lain.
  - Rel **jalur ketiga** yang tak pernah selesai berakhir di hutan.
- **Fenomena: psikologis murni.**
  - Di dunia nyata tidak ada yang gaib. Setiap kejanggalan punya penjelasan manusiawi.
  - Dunia surreal adalah **panggung latihan** di batin protagonis, ditambah mekanik **peta orang**.
- **Aturan panggung.** Tujuh aturan, lihat §2.3.
- **Prinsip.**
  - Lore tidak dijelaskan lewat dialog atau dokumen.
  - Pemain mengamati pola dan membangun teori.
  - Hindari moral "hidupmu yang sekarang sudah yang terbaik".

### CANON sejak audit (dulu APPROVED-DRAFT)
- Semua isi §3 (karakter), §4 (timeline dan kebenaran objektif), §5 (alur, ending, side quest), dengan perbaikan audit §9.
- **Twist utama** (§4.2): kakak sudah lebih dulu memilih tinggal. Rasa bersalah protagonis adalah *tafsiran* yang salah, bukan ingatan yang salah. User **memilih twist ini**, bukan versi yang lebih pahit.
- **Pemicu pulang:** paket berisi **kaset rekaman masa kecil**, dikirim kakak tanpa catatan. Sebelumnya status ini TERBUKA dan ditunda; diisi oleh draf ini.

### TERBUKA
Lihat §7.

### REJECTED
- Protagonis salah ingat tragedi masa lalu (terlalu dekat dengan OMORI).
- Masuk ke mimpi teman yang koma (klise).
- Wardrobe sebagai bagian cerita. Wardrobe hanya untuk penampilan di awal game.
- Karakter yang tidak dipilih menjadi Alternate Self atau saudara (terlalu mirip kembar di Genshin), dan sprite yang tidak dipilih muncul di cerita.
- Model "lembah yang menyimpan" (supernatural), termasuk penjelasan asal-usulnya.
- Model psikologis dengan tepi ambigu.
- Elemen khas OMORI:
  - dunia mimpi sebagai pelarian;
  - masuk lewat tidur;
  - trauma dipendam yang terungkap sebagai twist;
  - persona alter-ego yang menguasai dunia batin;
  - tampilan imut yang berubah jadi horor.
- Pitch awal "Penjaga Lampu", "Sampai Pagi", "Dua Malam", dan kota yang akan ditenggelamkan waduk. Tergantikan; boleh dipakai sebagai bahan kalau user minta.
- Tradisi menulis pilihan yang tak diambil di tiket lama. Ditunda; bisa dibuka lagi dalam bentuk jauh lebih halus.

---

## 1. STAGE 1: Pondasi (CANON)

**Logline**
> Seorang dewasa muda yang seumur hidup membentuk dirinya sesuai harapan orang lain pulang ke kota asal yang lama ia hindari. Di panggung dalam batinnya ia bertemu versi-versi dirinya yang lahir dari pilihan-pilihan yang tak pernah ia ambil, dan untuk pertama kalinya ia harus memutuskan apakah akan bicara dengan suaranya sendiri.

**Pertanyaan tematik**
- "Apakah kita masih diri kita kalau dulu memilih berbeda?"
- Pertanyaan pribadinya: "Siapa aku kalau bukan bentukan harapan orang lain?"

**Inti emosi**
- Bukan satu keputusan, tapi sebuah *pola*: diam dan menyesuaikan diri.
- Pusatnya satu momen konkret, yaitu kalimat yang tidak diucapkan (§4).

**Identitas naratif**
- **Dunia nyata:** hangat, sehari-hari, nostalgik.
- **Panggung:** indah tapi janggal.
- **Combat:** penampilan, bukan kekerasan. Tidak semua konflik selesai dengan bertarung; ada yang harus dipahami, diterima, atau dilepaskan.
- **Ending:** memilih satu diri berarti melepas yang lain, dan sebagian yang dilepas memang lebih baik.

---

## 2. STAGE 2: Dunia (CANON)

### 2.1 Negara dan era
- **Negara fiktif ala Indonesia.** Warung, angkot, seragam sekolah, jajanan, pos, dan kereta semuanya terasa akrab, tapi nama-namanya fiktif.
- **Masa kini: 2009.** HP lipat dan HP kamera pertama, SMS dan pulsa, warnet, kaset yang mulai tergeser MP3.
- **Sinyal di lembah buruk.** Tanpa smartphone, protagonis harus bertanya langsung ke warga.
- **Masa kecil: 1990-an**, hanya muncul lewat kilas balik dan benda.

### 2.2 Kota: Kalisunyi
- **Kota persimpangan dua jalur kereta** di lembah pegunungan. Latarnya memakai konsep parallax yang sudah ada: gunung, hutan, rumah, lampu jalan.
- **Dulu ramai, sekarang menyusut.** Jalur cepat yang baru melewati kota lain, kereta makin jarang berhenti, dan anak mudanya pergi.
- **Jalur ketiga** dulu direncanakan menuju kota yang dijanjikan makmur. Relnya berhenti di tengah lembah dan berakhir di hutan. Bagi warga itu pemandangan biasa, tempat main anak-anak.
- **Di panggung,** jalur ketiga mengarah ke "kota yang seharusnya", yaitu masa depan yang protagonis bayangkan.

### 2.3 Fenomena: panggung latihan (psikologis murni)
**Dasarnya** kebiasaan nyata: melatih percakapan di kepala dan memutar ulang "bagaimana kalau". Protagonis melakukannya sepanjang hidup.

**Bentuk panggung:** kota versi teater. Latarnya properti, warganya figuran, dan ada naskah untuk setiap momen.

**Tujuh aturan**
1. **Panggung hanya berisi apa yang protagonis tahu atau yakini.** Tidak pernah ada informasi baru. Semua kebenaran tentang orang lain ditemukan di dunia nyata.
2. **Pemicu masuk:**
   - keputusan atau percakapan penting, benda dari masa kecil, tempat masa kecil;
   - selalu dalam keadaan terjaga, **bukan tidur**;
   - di dunia nyata hanya beberapa detik melamun, dan warga bisa menegur ("kok bengong?").
3. **Panggung tumbuh mengikuti kota nyata.** Tempat yang belum didatangi lagi masih berupa properti setengah jadi.
4. **Figuran adalah warga menurut persepsi protagonis**, dan mereka membawakan naskah yang ia kira akan mereka ucapkan. Setelah kebenaran tentang orang nyatanya ditemukan, naskah itu berubah. Mekanik "peta orang": pemain membandingkan figuran dengan orang nyata.
5. **Pemeran pengganti (Alternate Self):**
   - lahir dari persimpangan nyata dan punya tiga lapisan;
   - tingkat realitasnya sebesar seberapa banyak yang protagonis benar-benar tahu tentang hidup itu;
   - kesadarannya bertingkat;
   - tidak bisa tahu apa pun yang protagonis tidak tahu. Kalau tampak tahu, itu sesuatu yang protagonis tahu tapi enggan akui.
6. **Combat adalah penampilan.** "HP" diganti **keyakinan**. Yang menang adalah yang paling meyakinkan.
7. **Kalah:**
   - pertarungan biasa cukup diulang;
   - di **adegan kunci**, cerita tetap jalan dengan akibat berbeda: kalah berarti protagonis mengucapkan "naskah" di dunia nyata.

**Aturan bayangan orang lain:** orang lain tidak bisa masuk ke panggung. Yang membentuk wujud Alternate Self adalah *bayangan protagonis tentang harapan orang lain*, dan bayangan itu bisa salah.

---

## 3. STAGE 3: Character Bible (CANON)

Nama-nama di bawah sudah CANON (§0). Di teks lain, sebutan peran (kakak, adik, ayah, dan seterusnya) tetap dipakai supaya ringkas.

### Protagonis
- Nama dan wujud diatur pemain. Lahir 1984, umur 25 pada 2009.
- **Posisi:** anak tengah dari tiga bersaudara, dalam rumah tiga generasi.
- **Hidup sekarang:**
  - penulis pesanan lepas di kota besar: pidato pernikahan, surat, sambutan, kata pengantar, kadang tugas kuliah orang lain;
  - mengejar tenggat dan harga per halaman;
  - fasih dengan suara orang lain, kehilangan suaranya sendiri.
- **Masa lalu:**
  - **2002:** dikirim kuliah ke kota besar sesuai rencana keluarga ("mengangkat nama keluarga"). Ia menerima tanpa protes, kecuali satu malam ketika ia hampir menolak (§4).
  - Lulus, gagal di pekerjaan kantor, lalu menjadi penulis pesanan.
- **Rahasia:**
  - Keluarga mengira ia kerja kantoran yang mapan.
  - Bertahun-tahun ia "menulis" versi itu lewat SMS dan telepon.
  - Ia menyimpan secarik kertas: *"Biar kakak saja yang berangkat, aku tinggal."*
- **Motivasi:** tidak merepotkan siapa pun, dan tidak membuat siapa pun kecewa.
- **Arc:** **diam → bersuara.** Ia belajar mengucapkan kata-katanya sendiri, walaupun itu mengecewakan orang yang ia sayangi. Pilihan tinggal atau pergi baru diambil *setelah* ia bersuara.

### Arunika (kakak, perempuan, karakter kedua, sprite baru)
- Lahir 1982, umur 27. Anak sulung perempuan.
- **Anak yang "benar":** tinggal, memikul rumah, menjaga nenek, dan selalu dipuji.
- **Mimpi masa kecil:** melaut.
- **2009:** menerima pekerjaan di **Teluk Nagara**, kota pelabuhan yang jauh, dan berangkat dalam 30 hari.
- **Motivasi sendiri:** untuk pertama kalinya memilih hidupnya, dan memastikan adik-adiknya tidak mewarisi peran yang ia tanggung.
- **Rahasia (twist, §4.2):**
  - Ia sudah lebih dulu memilih tinggal, sebelum rapat keluarga 2002.
  - Ia pernah menemukan kertas protagonis dan memilih diam.
  - Dialah yang mengirim kaset.
  - Ia **sudah lama curiga** kisah "kantor mapan" protagonis tidak benar: waktu ikut membaca SMS yang disalin ibu, kalimatnya terasa "seperti ditulis orang lain". Ia tak pernah bertanya. Kaset itu juga berarti: "aku tahu kamu sedang memerankan seseorang."
- **Arc:** dari peran yang ia pilih karena takut menjadi pilihan yang ia ambil dengan sadar. Ia juga belajar bicara, karena ia sama pendiamnya.
- **Gema tiga generasi:** ia tinggal demi nenek seperti ayah dulu, lalu akhirnya pergi seperti nenek dulu datang sendirian.

### Pak Rangga (ayah)
- Mantan petugas sinyal di stasiun. Identitasnya ikut meredup bersama stasiun.
- Pendiam dan keras kepala.
- **Persimpangan sendiri:** waktu muda ia menolak dipindah ke jalur kota besar demi ibunya (nenek). Ia tidak pernah tahu apakah itu pilihan yang benar.
- **Motivasi:** rumah tetap utuh.
- **Arc:** mengakui persimpangannya sendiri di depan anak-anaknya (Bab 3).

### Bu Rahayu (ibu)
- Usaha kue dan katering pesanan dari rumah. Dialah suara "harapan" di keluarga.
- **Rahasia:**
  - Ia menyalin setiap SMS protagonis ke sebuah buku.
  - Sudah lama ia curiga kisah kantor itu karangan, tapi ikut berpura-pura karena takut pada kebenarannya, dan karena kisah itu juga membuatnya bangga di depan tetangga.
- **Motivasi:** keluarganya "berhasil" di mata kota.
- **Arc:** melepaskan cerita yang ia butuhkan (Bab 8).

### Mbah Lestari (nenek)
- Datang ke kota ini sendirian waktu muda. Ia orang yang pernah memilih dirinya sendiri.
- Membuka warung di stasiun pada masa ramainya, dan kini sedang menutupnya.
- Satu-satunya yang bicara apa adanya.
- **Motivasi:** menutup warung dengan caranya sendiri, dan tidak menjadi alasan siapa pun untuk tinggal.
- **Arc:** sudah selesai dengan dirinya sendiri, tapi baru sadar bahwa dua orang tinggal "untuknya": ayah dulu, dan kakak sekarang. Ia tidak pernah meminta keduanya (Bab 3 dan Bab 7).

### Raka (adik, laki-laki)
- Lahir 1992, umur 17, kelas akhir SMA.
- **Cermin masa kini:** keluarga ingin ia kuliah ke kota seperti protagonis, padahal ia ingin tinggal.
- Ia menemukan kebohongan protagonis (Bab 2) dan menyimpannya.
- Ia meminta protagonis menuliskan surat motivasi beasiswa kuliahnya, karena tanpa beasiswa keluarga tidak sanggup (gema tabungan 2002 yang hanya cukup untuk satu anak).
- **Motivasi:** tidak diperlakukan sebagai anak kecil, dan punya pilihan sendiri.
- **Arc:** tergantung apakah protagonis menulis untuknya atau membantunya bersuara.

### Nugraha (sahabat masa kecil)
- Mengelola warnet terakhir di kota dan radio amatir.
- **2002:** mereka berdua berencana membuat radio komunitas. Pada minggu keberangkatan, sahabat menunggu di stasiun, tapi protagonis menghindar dengan naik kereta lebih awal.
- **Sekarang:** hidupnya penuh dan punya tujuan sendiri. Ia akan menjual warnetnya dan **tidak menunggu siapa pun**.
- **Motivasi:** menutup bab hidupnya dengan baik.
- **Arc:** bukan menunggu dimaafkan, tapi memaafkan diri karena pernah menunggu.

### NPC warga (bahan side quest)
- Kepala stasiun yang akan pensiun.
- Janda yang anaknya merantau.
- Kawan lama nenek.
- Om, tante, dan sepupu yang sering mampir ke rumah.

### Pemeran pengganti (Alternate Self)
| Nama | Unchosen (asal) | Imagined (wujud) | Unfinished (jiwa) | Realitas dan kesadaran |
|---|---|---|---|---|
| **Si Mapan** | Diri kantoran yang ia karang lewat SMS | Bayangan bangga keluarga menurut protagonis | Keinginan dianggap berhasil | Hampir seluruhnya fantasi. **Tidak sadar**, sempurna dengan cara yang janggal |
| **Yang Datang** | Datang ke stasiun dan tinggal untuk radio | Hidup kecil yang hangat | Kesetiaan dan kehangatan | Cukup nyata. **Sadar pelan-pelan.** Hidupnya *memang lebih baik* dalam beberapa hal |
| **Si Pendongeng** | Tidak berhenti bercerita | Pendongeng radio dari kaset 1995 | Suara sendiri dan kegembiraan bercerita | Kekanakan, lalu sadar dan bertanya: "kenapa kamu berhenti?" |
| **Yang Bicara** | Mengucapkan kalimat itu pada 2002 dan tinggal | Anak yang dibutuhkan keluarga | Keberanian, yang dipakai untuk harapan orang lain | **Sadar penuh sejak awal.** Agendanya: hidup sekarang, yaitu tinggal dan menggantikan kakak. Ia mengenal protagonis lebih baik daripada protagonis sendiri. |

**Inti antagonis:** Yang Bicara adalah jebakan tema. Ia tampak seperti "keberanian", padahal ia pola lama yang memakai kostum baru, yaitu tetap menyesuaikan diri dengan harapan keluarga. Penyelesaiannya bukan mengalahkan, tapi **memisahkan suara dari peran**: protagonis mengambil keberaniannya dan menolak perannya.

---

## 4. STAGE 4: Timeline kebenaran objektif (CANON)

### 4.1 Kronologi
| Waktu | Kejadian |
|---|---|
| Puluhan tahun lalu | Kalisunyi dibangun sebagai persimpangan, dan jalur ketiga dihentikan. Nenek datang sendirian dan membuka warung di stasiun. |
| Ayah muda | Menolak dipindah ke jalur kota besar demi nenek. |
| 1982 / 1984 / 1992 | Arunika, protagonis, dan Raka lahir. |
| ±1995 | Kakak (13) dan protagonis (11) merekam "siaran radio" di kaset. Sisi A: protagonis bercerita dan menyebut mimpinya jadi pendongeng radio, lalu ditutup dengan *"Kalau nanti aku lupa mau jadi apa, putar ini ya."* Sisi B: kakak menyebut mimpinya melaut. Kakak menempel label **"RAHASIA! JANGAN DIPUTAR"** di sisi B. Kaset disimpan di gudang warung nenek. |
| Akhir 1990-an | Jalur cepat baru melewati kota lain, dan stasiun mulai sepi. |
| 2000 | Kakak lulus SMA dan bekerja membantu di warung nenek. Tabungan keluarga baru cukup untuk satu biaya kuliah, dan itu pun baru terkumpul pada 2002. |
| 2002, sebelum rapat | Kakak (20) diam-diam berkata ke orang tua, **"aku yang tinggal"**, karena takut pada dunia luar dan sayang pada nenek. Kakak menemukan kertas protagonis di tasnya, lalu memilih diam. |
| 2002, rapat keluarga | Rapat diadakan karena uang kuliah untuk satu anak akhirnya terkumpul. Orang tua mengumumkan rencana: kakak tinggal, protagonis kuliah ke kota. Protagonis memegang kertasnya dan **diam**. |
| 2002, minggu keberangkatan | Sahabat menunggu di stasiun untuk rencana radio mereka. Protagonis naik kereta lebih awal. |
| 2002-2006 | Kuliah. |
| 2006-2007 | Gagal di pekerjaan kantor. Mulai menulis pesanan. Kebohongan lewat SMS dimulai. |
| 2007-2009 | Ibu menyalin SMS ke buku dan mulai curiga. |
| 2009, H-30 | Kakak menerima pekerjaan di kota pelabuhan dan mulai membantu nenek mengosongkan gudang warung menjelang penutupan. |
| 2009, ±H-14 | Saat mengosongkan gudang, kakak menemukan kaset itu. Ia membungkusnya dengan **kertas kantong warung nenek**, lalu mengirimkannya lewat kantor pos **tanpa catatan**, karena ia juga tidak bisa merangkai kata. Label alamat **diisi petugas pos**, dengan alamat yang ia salin dari buku ibu (ibu sering mengirim kue ke kota). Maksudnya: "dengar suaramu sendiri sebelum kamu menggantikanku." Kakak tidak memberi tahu keluarga soal kaset itu. |
| 2009, H-30 | Keluarga sengaja belum memberi tahu protagonis soal kepergian kakak, karena ingin memintanya tinggal secara langsung. |
| 2009, H-10 (mulai cerita) | Kaset tiba. Protagonis SMS ibu bahwa ia "ambil cuti dua minggu" lalu pulang. Keluarga mengira itu kebetulan yang menguntungkan. |

### 4.2 Misteri: kebenaran dan pengetahuan
**M1. Siapa yang mengirim kaset?**
- **Kebenaran:** kakak.
- **Pemain:**
  - Paket punya cap pos kota asal, label diisi petugas pos (tulisan rapi dan asing), dan tidak ada catatan.
  - **Pengalih yang jujur:** bungkusnya kertas kantong warung nenek, jadi protagonis dan pemain mencurigai nenek dulu (Bab 1-2). Di Bab 2, Bu Rahayu ternyata memakai kertas yang sama untuk membungkus kue, jadi ibu ikut dicurigai. Di Bab 3 nenek menyangkal, dan memang bukan dia.
  - Petugas pos ingat "anak muda yang mau pergi jauh". Petunjuk ini opsional, bisa didapat di Bab 3.
- **Tokoh:** hanya kakak yang tahu. Raka ikut tahu sejak Bab 5 (ia memutar sisi B), dan protagonis dikonfirmasi di Bab 7.
- **Akhirnya:** rahasia ini **tetap milik tiga bersaudara**. Orang tua dan Mbah Lestari tak pernah tahu.
- **Terungkap:** Bab 5, saat adik memutar sisi B, dan dikonfirmasi di Bab 7.

**M2. Siapa yang menentukan siapa tinggal pada 2002? (twist utama)**
- **Kebenaran:** kakak memilih tinggal *sebelum* rapat. Diamnya protagonis tidak mengubah keputusan itu.
  - Tetapi diam itu tetap nyata: ia tidak pernah bertanya.
  - Kakak memikul rasa bersalah karena membiarkan protagonis "dikirim".
  - Ingatan keduanya benar. Yang salah adalah **tafsirannya**.
- **Pemain:**
  - Bab 1-6: versi protagonis.
  - Bab 3: nenek menyebut "kakakmu memilih menemaniku". Pemain bisa membacanya sebagai basa-basi.
  - Bab 5: sisi B kaset (mimpi kakak melaut).
  - Bab 6: kilas balik rapat, dalam batas yang protagonis tahu (aturan 1).
- **Tokoh:**
  - Kakak tahu semuanya.
  - Orang tua tahu kakak meminta tinggal, tapi tidak tahu soal kertas itu.
  - Nenek tahu sebagian, dan mengira kakak tinggal demi dirinya.
- **Terungkap:** Bab 7, percakapan di ujung jalur ketiga.

**M3. Apakah keluarga tahu kebohongan soal pekerjaan?**
- **Kebenaran:** adik tahu sejak Bab 2. Ibu sudah lama curiga. Arunika juga curiga (dari SMS yang disalin ibu), dan menyinggungnya dengan satu kalimat di Bab 7.
- **Pemain:** buku catatan ibu terlihat sekilas di Bab 1 dan 4.
- **Terungkap:** Bab 8.

**M4. Apa sebenarnya panggung itu?**
- **Kebenaran:** batin protagonis sendiri (§2.3). Tidak pernah dijelaskan lewat dialog.
- **Pemain:** menyimpulkan dari pola. Panggung tidak pernah tahu lebih dari protagonis, dan naskah figuran berubah setelah kebenaran ditemukan.

---

## 5. STAGE 5: Alur (CANON, sekitar 11-13 jam)

| Bagian | Dunia nyata | Panggung | Reveal dan foreshadowing |
|---|---|---|---|
| **Prolog: Naskah** | Menulis pidato pernikahan klien. Mengirim SMS palsu ke ibu. Kaset datang dan ia mendengar sisi A, yang ditutup suaranya sendiri waktu kecil: *"Kalau nanti aku lupa mau jadi apa, putar ini ya."* Ia tidak memutar sisi B karena label "RAHASIA". Perjalanan kereta ke lembah. | Tutorial melamun dan penampilan | Kaset tanpa nama, bungkus kertas warung |
| **1. Pulang** | Stasiun, rumah, ternyata kakak akan pergi. Makan malam keluarga. | Meja makan, figuran keluarga membacakan naskah. **Figuran kakak tidak pernah bicara.** | Tidak ada yang mengaku mengirim. Curiga ke nenek dimulai. Buku ibu terlihat sekilas. |
| **2. Si Mapan** | Warga bertanya soal pekerjaannya. Side quest menulis untuk warga dimulai. Adik menemukan kebohongan. | Kantor di panggung. Boss: **Si Mapan**. **Adegan kunci:** jujur kepada adik. | Kertas kantong warung nenek → kecurigaan ke nenek makin kuat |
| **3. Stasiun** | Ayah dan stasiun. Warung nenek tutup. Pertama kali ke jalur ketiga bersama adik. | Halaman rel, figuran ayah yang keras. | Persimpangan ayah sendiri. Naskah figuran ayah berubah. Nenek menyangkal mengirim kaset. Ucapan nenek, "memilih menemaniku". Petunjuk opsional dari petugas pos. |
| **4. Yang Menunggu** | Warnet sahabat. Diminta menulis pengumuman penutupan. | Stasiun malam. Boss: **Yang Datang**. **Adegan kunci:** mengakui kenapa ia naik kereta lebih awal. | Hidup "yang datang" memang lebih baik dalam beberapa hal. Panggung membangunnya dari hidup sahabat yang nyata, yang baru dilihat protagonis di bab ini (aturan 1). |
| **5. Pita Kaset** (tengah) | **Adik memutar sisi B tanpa izin**, dan isinya suara kakak kecil. Kertas protagonis jatuh di depan kakak. | Studio radio, **Si Pendongeng** (bukan lawan, melainkan teka-teki untuk bercerita lagi). | M1 hampir terjawab. **Yang Bicara** mulai menunjukkan agendanya. |
| **6. Rapat Keluarga** | Rapat soal siapa yang mengurus rumah. Kilas balik 2002 (*vintage*, tanpa combat, hanya sejauh yang protagonis tahu). | **Adegan kunci (aturan 7):** kalah berarti protagonis menjawab "iya, aku tinggal". | |
| **7. Sisi Kakak** | Percakapan di ujung jalur ketiga. | Panggung runtuh dan dibangun ulang. **Figuran kakak akhirnya berbicara.** | **M2, twist utama** |
| **8. Yang Bicara** | Makan malam perpisahan. | Seluruh kota jadi panggung. Lawan: **Yang Bicara**. **Adegan kunci penentu.** Menangnya dengan memisahkan suara dari peran. | M3: ibu dan buku SMS-nya |
| **Epilog: Fajar** | Pagi keberangkatan kakak (*golden*). | | |

### 5.1 Ending (semua bittersweet)
**Penentunya:**
- Adegan kunci **Bab 8** menentukan cabang besar.
- Adegan kunci **Bab 2, 4, dan 6**, ditambah pilihan di side quest, mewarnai epilog: adik, sahabat, ibu, dan warga.

**Naskah** (kalah di Bab 8)
- Protagonis tinggal karena mengucapkan naskah.
- Keluarga tenang, dan kakak pergi tanpa beban.
- Adegan terakhir: ia menulis pidato orang lain di meja kakak, dan Yang Bicara tersenyum.

**Suara, lalu tinggal**
- Ia jujur, lalu *memilih* tinggal dengan caranya sendiri dan menghidupkan radio komunitas bersama sahabat.
- Kakak pergi dengan bebas, tapi adik ikut pergi, dan hubungan dengan ibu jadi canggung.

**Suara, lalu pergi**
- Ia jujur dan kembali ke kota untuk menulis atas namanya sendiri.
- Rumah akan dijual, dan nenek pindah.
- Gambar terakhir: dua kereta, kakak dan protagonis, berangkat dari persimpangan ke arah yang berlawanan, sementara jalur ketiga tetap kosong.

**Di setiap ending:**
- **Si Pendongeng menyatu kembali** dengan protagonis.
- **Yang Datang harus dilepas**, walaupun hidupnya lebih baik. Di situlah rasa pahitnya.

### 5.2 Side quest: menulis untuk warga (6-8)
Di setiap quest, protagonis memilih: **menuliskan apa yang ingin didengar orang**, atau **membantu warga itu bersuara sendiri**. Pilihan ini memengaruhi epilog.
1. Pidato pensiun kepala stasiun.
2. Surat janda untuk anaknya di rantau.
3. Surat nenek untuk kawan lamanya.
4. Pengumuman penutupan warnet (Bab 4).
5. **Surat motivasi beasiswa adik** (pusat arc adik).
6. Sambutan untuk acara kota (TERBUKA).
7. Tambahan lain (TERBUKA).

---

## 6. Foreshadowing → payoff
| Setup | Payoff |
|---|---|
| Kaset tanpa catatan, dan kakak yang "tidak pandai bicara" | Bab 7: kakak tidak bisa merangkai kata, makanya mengirim suara |
| Bungkus kertas warung nenek (pengalih ke nenek); kunci gudang dipegang Arunika (Bab 3) | Bab 3: nenek menyangkal. Bab 5 dan 7: kakak membungkusnya saat membantu nenek mengosongkan gudang |
| Label "RAHASIA" di sisi B | Bab 5: adik memutarnya. Protagonis yang patuh tak pernah berani |
| "Kalau nanti aku lupa mau jadi apa, putar ini ya" | Si Pendongeng di Bab 5, dan penyatuan di semua ending |
| Ayah tinggal demi nenek (Bab 3) | Kakak juga tinggal demi nenek (Bab 7). Nenek tak pernah meminta keduanya |
| Arunika melipat kertas protagonis mengikuti bekas lipatan lamanya (Bab 5) | Bab 7: ia sudah menemukan kertas itu sejak 2002 |
| Wajah Arunika kosong di kilas balik rapat 2002 (Bab 6) | Bab 7: ingatan dibangun ulang dengan wajah aslinya |
| Figuran kakak yang tidak pernah bicara | Bab 7: ia bicara setelah protagonis mendengar sisi kakak (aturan 1) |
| Nenek: "kakakmu memilih menemaniku" | Bab 7: kakak memang memilih, dan nenek tidak pernah meminta |
| Sisi B kaset: mimpi melaut | Arunika menerima pekerjaan di Teluk Nagara, kota pelabuhan |
| Nama Arunika ("fajar") | Epilog *Fajar*: ia berangkat pagi-pagi |
| Buku catatan ibu | Bab 8: salinan semua SMS |
| Siluet diam di ujung peron panggung (Bab 4) | Bab 5: Yang Bicara mulai menunjukkan agendanya. Bab 8: lawan terakhir |
| Perintah "Lepas pedang" abu-abu di menu combat sejak Bab 1 | Bab 8: terbuka di fase 2 melawan Yang Bicara |
| Kertas "Biar kakak saja yang berangkat, aku tinggal" | Bab 8: tulisannya memudar jadi kertas kosong untuk kalimatnya sendiri |
| Cold open "Selamat malam, pendengar Radio Kamar" | Epilog, ending Suara, lalu tinggal: "Selamat pagi, pendengar Radio Kamar" |
| "Nanti kamu yang di kamar Arunika ya" (Bab 3) | Ending Naskah: ia pindah ke kamar itu |
| Persimpangan ayah (Bab 3) | Ayah memahami pilihan anak-anaknya di ending |
| Jalur ketiga yang buntu | Ending "Suara, lalu pergi": jalur ketiga tetap kosong, dan itu bukan kegagalan |
| "Kok bengong?" dari warga | Pola melamun protagonis terlihat dari luar, tanpa penjelasan lore. Bab 5: melamun di atas rel, Raka menariknya |
| Kursi kosong bernaskah nama protagonis di setiap panggung (sejak Prolog) | Bab 6: Yang Bicara duduk di kursi itu |

---

## 6A. STAGE 6: Detail naratif (selesai)

### 6A.1 Combat "Adu Peran" (konsep disetujui user)
**Bentuk dasar**
- Real-time dan side-scroll, hanya di panggung. Dunia nyata tanpa combat.
- Sengaja bukan turn-based, supaya jauh dari OMORI dan supaya animasi yang sudah ada terpakai.

**Pedang**
- Pedang **properti teater dari kayu**. Sprite Najwa/Daffa tidak diubah.

**Serangan musuh**
- Musuh melontarkan **balon kata**, yaitu kalimat harapan atau naskah: "Kantor gimana?", "Kamu kan anak baik", dan sejenisnya.

**Gerakan pemain**
- **Guard:** menahan kalimat.
- **Guard tepat waktu:** membalas. Kalimat memantul balik ke lawan.
- **Light attack:** menyanggah, mengurangi keyakinan lawan.
- **Jalan:** berpindah posisi di panggung.

**Keyakinan**
- Bar keyakinan menggantikan HP, di kedua pihak.
- Menang ketika lawan "lupa naskah" dan keluar panggung.

**Lampu sorot**
- Di bawah sorotan: sanggahan lebih kuat, tapi kamu jadi sasaran.
- Di bayangan: aman, tapi keyakinan pelan-pelan turun.
- Arti mekaniknya: *diam itu aman tapi menggerogoti*.
- Memakai sistem cahaya lampu yang sudah ada.

**Tahu kebenaran = lawan melemah**
- Kalimat musuh berasal dari persepsi protagonis (aturan 1).
- Setelah kebenaran tentang orang nyatanya ditemukan di dunia nyata, kalimat palsu itu hilang dari serangan.
- Menjelajah dunia nyata adalah cara naik level.

**"Kalimat sendiri"**
- Hal-hal jujur dari dunia nyata dan dari side quest jadi jurus spesial.
- Membantu warga bersuara sendiri memberi jurus yang lebih kuat.

**Boss**
| Boss | Cara bertarung | Cara menang |
|---|---|---|
| **Si Mapan** | Cepat, kalimat mengilap dan sempurna. Pertarungan paling "biasa" | Seperti combat biasa |
| **Yang Datang** | Hampir tidak menyerang, bercerita tentang hidupnya yang lebih baik | Menahan dan mendengarkan sampai ia selesai |
| **Si Pendongeng** | Bukan lawan: puzzle ritme atau bercerita | Menyusun kembali cerita kaset |
| **Yang Bicara** | Meniru semua gerakan pemain | Melepas pedang properti dan bicara dengan "kalimat sendiri" (memisahkan suara dari peran) |

**Kalah**
- Mengikuti aturan panggung 7.

### 6A.2 Prolog dan Bab 1 (disetujui user)

**Prolog: "Naskah" (±30-40 menit)**
- **Target hook (putaran 3):** P1 maksimal 5 menit, paket datang sekitar menit 8, panggung pertama sekitar menit 12-15.
- **P0. Cold open** (dipilih user). Layar hitam 10 sampai 15 detik, hanya suara anak dari kaset: "Selamat malam, pendengar Radio Kamar…", lalu *klik*, dan pindah ke kamar kos 2009.
- **P1. Kamar kos, malam.**
  - Tenggat pidato nikahan klien.
  - Tutorial "menyusun naskah" versi singkat; sisanya diajarkan lewat side quest Bab 2.
  - Lingkungan bercerita: nota pesanan, kalender tenggat, foto keluarga dibalik.
- **P2. SMS dari Bu Rahayu: "Kantor gimana?"**
  - Tiga balasan, semuanya bohong.
  - Pilihan keempat, "Bu, sebenarnya…", abu-abu dan tidak bisa dipilih.
- **P3. Paket datang lewat ibu kos.**
  - Bungkus kertas kantong "Warung Mbah Lestari, Stasiun Kalisunyi".
  - Sisi B kaset berlabel "RAHASIA! JANGAN DIPUTAR".
- **P4. Walkman pinjaman.** Sisi A diputar: siaran pura-pura, ditutup "Kalau nanti aku lupa mau jadi apa, putar ini ya."
- **P5. Panggung pertama (tutorial).**
  - Figuran Bu Rahayu, dan protagonis menjawab dengan dialog Si Mapan.
  - Suara kaset memotong panggung, dan properti retak.
  - Di pinggir panggung ada **kursi kosong** dengan naskah bertuliskan nama protagonis. Kursi ini ada di setiap panggung sampai Bab 6.
  - Menu combat sudah memuat perintah **"Lepas pedang"** yang abu-abu, tanpa penjelasan. Terbuka di Bab 8.
  - SMS: "Bu, aku ambil cuti dua minggu. Pulang, ya."
- **P6. Kereta malam (pamer parallax).** NPC penumpang yang menulis surat (opsional). Tiba di Kalisunyi saat senja.

**Bab 1: "Pulang" (±60-75 menit)**
- **1.1 Stasiun sepi.** Raka menjemput naik motor bebek dan melirik sepatu murah protagonis (benih Bab 2).
- **1.2 Jalan ke rumah.**
  - Warnet Nugraha dari luar.
  - Warung Mbah Lestari dikemasi. Kertas kantongnya sama dengan bungkus paket (kecurigaan ke nenek).
- **1.3 Rumah.**
  - Arunika belum pulang.
  - Kardus berlabel "Teluk Nagara" di kamarnya: protagonis tahu Arunika akan pergi *dari benda*, sebelum ada yang memberi tahu.
- **1.4 Makan malam.**
  - Pengumuman pekerjaan Arunika, lalu semua mata beralih ke protagonis.
  - Panggung meja makan: figuran Arunika diam.
  - Mekanik peta orang mulai diperkenalkan.
  - Kembali ke dunia nyata, Raka: "Kok bengong?"
- **1.5 Malam.**
  - Tidak ada yang mengaku mengirim paket.
  - Buku catatan Bu Rahayu terlihat sekilas, lalu disimpan.
- **1.6 Penutup.** Di teras, diam yang panjang. Arunika: "Kamu jadi lama di sini?"

### 6A.3 Bab 2: "Si Mapan" (disetujui user, ±70-80 menit)

**2.1 Pagi: antar kue Bu Rahayu**
- Protagonis mengantar pesanan kue ke warga, sekaligus pengenalan peta kota.
- Setiap warga bertanya "Kerja di mana sekarang? Kantor besar, ya?"
- **Mekanik "pilihan abu-abu":** pilihan jujur selalu tampil abu-abu dan tidak bisa dipilih. Pilihan itu baru terbuka seiring protagonis menemukan suaranya, setiap kali adegan kunci dimenangkan.
- **Petunjuk:** kue dibungkus kertas kantong yang sama dengan bungkus paket, karena Bu Rahayu membeli kertas dari warung Mbah Lestari. Tersangka pengirim jadi dua: nenek atau ibu.

**2.2 Side quest pertama: pidato pensiun kepala stasiun**
- Sistem side quest diperkenalkan.
- Pilihan "tulis yang ingin ia dengar": cepat, tapi kosong.
- Pilihan "bantu ia bicara sendiri": minigame wawancara sampai ia menemukan kata-katanya. Hadiahnya "kalimat sendiri" pertama.

**2.3 Raka menemukan kebohongan**
- Ponsel tertinggal di rumah, lalu masuk SMS klien: "Revisi pidatonya ya, DP setengah dulu."
- Raka menyambungkannya dengan sepatu murah di Bab 1.
- Sore hari, saat diantar beli pulsa, ia bertanya santai: "Kantornya namanya apa sih?"

**2.4 Panggung: kantor dari kardus (boss Si Mapan, adegan kunci pertama)**
- Si Mapan: protagonis yang sempurna, berkemeja rapi, selalu di bawah lampu sorot.
- **Fase 1:** kalimat cepat dan mengilap ("Gajiku naik", "Aku dipromosikan"). Mudah dipantulkan karena kosong.
- **Fase 2:** ia menyerang dengan balasan SMS yang dipilih pemain sendiri di prolog. Pemain harus merebut lampu sorot.

**2.5 Hasil adegan kunci**
- **Menang:**
  - Protagonis jujur ke Raka: "Aku nggak kerja kantoran."
  - Raka berjanji menyimpan rahasia.
  - Pilihan abu-abu pertama terbuka, dan "kalimat sendiri" baru didapat.
  - Raka langsung minta dituliskan surat motivasi beasiswanya.
- **Kalah:**
  - Protagonis berbohong lagi, dan Raka tahu itu bohong.
  - Raka tetap menyimpan rahasia, tapi jadi dingin.
  - Ia baru minta surat beasiswa di Bab 3, dengan nada seperti transaksi.
- **Sesuai canon** di kedua cabang: Raka tahu dan menyimpan rahasia itu.

**2.6 Penutup**
- Dua kertas kantong yang sama: bungkus paket dan bungkus kue.
- Protagonis memutuskan bertanya ke Mbah Lestari besok.

### 6A.4 Bab 3: "Stasiun" (disetujui user, ±70-80 menit, struktur "kalah dulu")
**Tujuan bab:** pemain melihat bahwa ayah juga pernah berdiri di persimpangan, dan belajar aturan "tahu kebenaran = lawan melemah" dengan cara kalah dulu.

**3.0 Pembuka wajib: panggung halaman rel (kalah dulu)**
- Malam hari ke-2, protagonis melamun di teras dan masuk panggung halaman rel.
- Figuran ayah keras dan besar: "Kamu mengecewakan Bapak." Terlalu kuat; pertarungan tidak bisa dimenangkan.
- Peluit kereta memotong, pemain terlempar keluar tanpa hukuman. Bab dibuka dengan kekalahan.

**3.1 Pagi: warung Mbah Lestari**
- **Minigame berkemas:** barang warung dipilah ke kardus "bawa" atau "tinggal": stoples kerupuk, foto stasiun waktu masih ramai, papan nama warung, setumpuk kertas kantong.
- Protagonis menunjukkan bungkus paket. Nenek menyangkal dengan tenang: "Kalau aku mau ngomong, aku ngomong. Nggak pakai kaset." Itu benar: bukan dia pengirimnya.
- Sambil lalu: "Kakakmu memilih menemaniku. Padahal aku nggak minta." Pemain bisa membacanya sebagai basa-basi.
- Gudang belakang terkunci. "Arunika yang pegang kuncinya." (benih Bab 5 dan 7)

**3.2 Siang: Pak Rangga di rumah sinyal**
- Protagonis mengantar makan siang dari Bu Rahayu.
- **Mekanik "diam bersama":** diam di sini berarti mendengarkan, bukan menghindar. Kalau pemain tidak memilih apa pun beberapa detik, ayah bicara sendiri. Kalau pemain terus mendesak, ayah menutup diri.
- Ayah bercerita pernah ditawari pindah ke kota besar dan menolak karena ibunya sendirian di warung. "Bapak nggak nyesel. Cuma kadang mikir."
- Protagonis boleh menarik tuas rel tua yang sudah tidak tersambung ke mana pun. Bunyinya keras, dan ayah tertawa untuk pertama kali di game.

**3.3 Panggung: halaman rel, kembali**
- Kalimat figuran ayah kini "Bapak juga pernah ragu". Serangannya melemah dan bisa dibalas.
- Ini tutorial aturan: kebenaran dari dunia nyata menghapus kalimat palsu di panggung. Pemain merasakannya karena sudah kalah di 3.0.

**3.4 Sore: jalur ketiga bersama Raka**
- Pertama kali ke ujung rel mati. Di bantalan kayu ada ukiran masa kecil: inisial tiga bersaudara dan "RADIO KAMAR".
- Raka mengaku tidak ingin kuliah di kota. Ia ingin tinggal di Kalisunyi dan takut itu dianggap kalah.
- **Cabang Bab 2:** kalau Bab 2 kalah, Raka meminta surat motivasi beasiswanya di sini, dengan nada transaksi.
- "Kenapa dulu kamu pergi?" Jawaban jujur tampil abu-abu, hanya jawaban aman yang bisa dipilih.

**3.5 Opsional**
- **Kantor pos:** petugas pos ingat menuliskan label untuk "anak muda yang mau pergi jauh", tanpa ingat namanya. Pemain akan mengira itu protagonis dulu, atau Raka.
- **Side quest:** surat janda untuk anaknya di rantau. Pilihannya sama: tulis surat yang rapi, atau bantu ia bicara dengan kata-katanya sendiri.

**3.6 Malam: kardus Arunika**
- Protagonis membantu Arunika mengangkat kardus ke teras. Arunika banyak bercanda dan tidak menyinggung kaset.
- Bu Rahayu dari dapur: "Nanti kamu yang di kamar Arunika ya." Kalimat biasa yang terasa seperti penggantian.
- Penutup: protagonis memutar Sisi A sampai "Kalau nanti aku lupa mau jadi apa, putar ini ya", lalu menatap Sisi B yang belum berani diputar.

### 6A.5 Bab 4: "Yang Menunggu" (disetujui user, ±70-80 menit, satu malam penuh)
**Tujuan bab:** pemain bertemu hidup yang bisa saja dijalani protagonis, dan hidup itu memang lebih baik dalam beberapa hal. Menangnya bukan mengalahkan, tapi mendengarkan sampai selesai, lalu jujur.
- **Struktur (putaran 3):** seluruh bab berlangsung dalam satu malam, dari magrib sampai subuh, tanpa siang.

**4.1 Magrib: buku ibu (sekilas)**
- Buku catatan Bu Rahayu terbuka di meja makan. Protagonis sempat melihat kolom tanggal dan nama panggilannya sendiri.
- Ibu menutupnya santai: "Catatan arisan." Tidak ada dialog lanjutan. (benih M3, terbayar di Bab 8)

**4.2 Malam: warnet Nugraha menjelang tutup**
- Warnet terakhir di Kalisunyi, jam-jam terakhir sebelum tutup: anak-anak main game, bapak-bapak mencetak formulir, sopir truk menumpang cek e-mail.
- Nugraha menyambut hangat, tanpa sindiran. Justru itu yang membuat protagonis tidak nyaman.
- Ia menjual warnetnya bulan depan dan tidak tampak sedih.
- "Kamu kan dari kecil jago nulis. Bikinin pengumuman penutupan, ya." (side quest 4)
- Bisa dijelajahi: antena radio amatir di atap, buku log pendengar, stiker "RADIO KAMAR" pudar di monitor lama.

**4.3 Tengah malam: siaran radio amatir**
- Protagonis ikut duduk saat Nugraha siaran. Penelepon tetap: penjaga malam stasiun, ibu penjual nasi goreng, anak SMA yang malu-malu.
- Di udara, ringan: "Dulu ada yang janji bikin radio bareng. Nggak apa-apa, radionya tetap jalan."
- **Aturan 1:** semua yang dilihat di sini menjadi bahan Yang Datang. Panggung tidak mengarang, hanya memakai apa yang baru disaksikan.

**4.4 Panggung: stasiun malam 2002 (boss Yang Datang)**
- Peron 2002, kereta pagi menunggu dengan pintu terbuka.
- Yang Datang duduk di bangku peron: versi protagonis yang turun lagi dan tinggal, penyiar radio komunitas bersama Nugraha, dan pendengar memanggil namanya.
- **Cara bertarung:**
  - Ia hampir tidak menyerang. Balon katanya adalah cerita, satu kenangan per babak: siaran pertama, penelepon tengah malam, siaran semalam suntuk saat banjir.
  - Menyanggah atau membalas memutus ceritanya, dan ia mulai lagi dari awal.
  - Satu-satunya cara maju adalah **menahan** sambil berdiri di sorotan. Di bayangan keyakinan turun, karena mendengar dari jauh tidak dihitung.
- **Sadar pelan-pelan:** di babak terakhir ia berhenti bercerita dan bertanya: "Kenapa kamu naik kereta pagi itu?"

**4.5 Adegan kunci: pengakuan di peron nyata**
- Peron Kalisunyi saat subuh, jam yang sama dengan kereta pagi 2002. Nugraha mengantar protagonis dan menanyakan hal yang sama, tanpa marah.
- **Menang** (jawaban jujur terbuka):
  - "Kalau aku ketemu kamu, aku bakal bilang yang sebenarnya: aku mau tinggal. Dan kalau aku bilang ke kamu, aku harus bilang ke rumah juga. Jadi aku kabur dari kalimatku sendiri."
  - Nugraha diam lama: "Aku nunggu sampai kereta terakhir. Tapi itu pilihanku, bukan salahmu." (arc Nugraha: memaafkan diri karena pernah menunggu)
  - "Kalimat sendiri" baru.
- **Kalah** (naskah):
  - "Jadwal keretanya dimajukan."
  - Nugraha tersenyum dan menerima. Hubungan tetap baik tapi tertutup, dan epilog sahabat lebih dingin.

**4.6 Pengumuman penutupan (side quest 4)**
- **Rapi:** pengumuman manis, cepat, dan kosong.
- **Bersuara:** protagonis membantu Nugraha mengucapkannya sendiri di siaran terakhir warnet. Lebih berat, tapi memberi jurus terkuat sejauh ini.

**4.7 Penutup**
- Pulang saat langit mulai terang, lewat stasiun. Di ujung peron panggung yang masih setengah jadi, satu sosok berdiri diam dan tidak ikut naskah.
- Benih pertama **Yang Bicara**, sebelum ia menunjukkan agendanya di Bab 5.

**Catatan canon:**
- **Alasan naik kereta lebih awal** (menghindari kalimatnya sendiri) adalah tambahan yang disetujui. Ini diam yang sama dengan kertas "Biar kakak saja yang berangkat, aku tinggal", dan tidak mengubah M2.

### 6A.6 Bab 5: "Pita Kaset" (disetujui user, bab tengah, ±80-90 menit)
**Tujuan bab:** rahasia bocor lewat tangan yang tidak patuh, pemain mendengar suara kakak untuk pertama kali, dan Yang Bicara mulai menawarkan "keberanian" yang sebenarnya jebakan.

**5.1 Siang: gudang warung**
- Nenek minta tolong mengambil sisa barang. Arunika meminjamkan kunci gudang sambil lalu.
- Di rak berdebu ada bekas kotak kecil yang sudah tidak ada, seukuran kotak kaset. Di sebelahnya bertumpuk kertas kantong yang sama dengan bungkus paket.
- Pemain bisa menyimpulkan sendiri: yang memegang kunci hanya satu orang. Protagonis belum mau mengucapkannya.
- **Opsional:** side quest 3, surat nenek untuk kawan lamanya, ditulis di gudang yang sama.

**5.2 Malam: Raka memutar sisi B**
- Orang tua sedang kondangan, di rumah hanya tiga bersaudara. Arunika sedang mandi.
- Raka menemukan kaset di tas protagonis dan memutarnya di radio tape lama, walau berlabel "RAHASIA! JANGAN DIPUTAR".
- **Cabang Bab 2:** menang, Raka penasaran: "Kita kan saudara." Kalah, ia setengah menyindir: "Kamu kan suka rahasia."
- **Isi sisi B:** suara Arunika umur 13. Ia ingin melaut, naik kapal sampai ujung peta, melihat kota yang lampunya di atas air. Penutup: "Jangan bilang siapa-siapa ya. Nanti aku malu."
- Raka langsung mengenalinya: "Ini Kak Arunika." Sejak ini Raka ikut tahu (M1).

**5.3 Kertas yang jatuh**
- Protagonis buru-buru merebut tape, tasnya tumpah, dan kertasnya jatuh: "Biar kakak saja yang berangkat, aku tinggal."
- Arunika keluar dari kamar mandi, memungut, membaca, lalu mengembalikannya tanpa kata.
- Protagonis dan pemain mengira kakak baru tahu malam itu.
- **Petunjuk jujur:** tangan Arunika tidak gemetar, dan ia melipat kertas itu persis mengikuti bekas lipatan lamanya. Terbayar di Bab 7.
- Ketiganya sepakat tanpa diucapkan: orang tua tidak perlu tahu.

**5.4 Panggung: studio radio (Si Pendongeng)**
- "Radio Kamar" versi 1995 dari kardus, antena jemuran, dan lampu belajar.
- Si Pendongeng: protagonis umur 11, ceria, menyiarkan cerita ke pendengar yang tidak ada.
- **Teka-teki bercerita, bukan pertarungan:**
  - Potongan cerita Sisi A tercecer, dan pemain menyusunnya mengikuti putaran pita dengan tempo yang pas.
  - Kalimat "naskah" yang rapi membuat Si Pendongeng bosan dan pitanya kusut.
  - "Kalimat sendiri" dari side quest membuat ceritanya hidup.
- **Sadar:** di akhir ia bertanya, "Kenapa kamu berhenti?" Jawaban jujur masih abu-abu. Ia belum menyatu; penyatuan terjadi di semua ending.

**5.5 Yang Bicara melangkah maju**
- Siluet dari Bab 4 keluar dari bayangan: protagonis umur 18, tahun 2002, memegang kertas yang sama.
- Ia mengucapkan kalimat di kertas itu dengan lantang, lalu menawarkan: "Kali ini kita ucapkan. Kakak pergi, kamu tinggal. Itu yang berani, kan?"
- Tawaran ini harus terasa *benar* di titik ini. Jebakannya baru terlihat di Bab 7-8.

**5.6 Pagi berikutnya**
- Arunika bersikap biasa dan membuatkan teh untuk semua.
- Bu Rahayu bertanya soal suara radio semalam. Raka menjawab duluan: "Aku dengerin lagu."
- Pak Rangga mengumumkan rapat keluarga hari Minggu: siapa yang mengurus rumah. (pengantar Bab 6)

**5.7 Siang: rel (momen gelap, putaran 3)**
- Memikirkan rapat dan tawaran Yang Bicara, protagonis berjalan di atas rel dan melamun.
- Kereta barang datang. Peluitnya terdengar jauh, seperti dari panggung. Raka menariknya dengan keras dari rel.
- Tidak ada yang terluka, tapi Raka gemetar dan tidak bicara sepanjang jalan pulang.
- "Kok bengong?" yang selama ini lucu berubah jadi bahaya. Ini juga alasan SMS Raka di 6.1. Tetap psikologis murni: tidak ada yang gaib.

**Catatan canon:** tambahan kecil yang disetujui: bekas kotak di rak gudang, lipatan kertas, dan orang tua sedang kondangan (agar rahasia tetap milik tiga bersaudara). Aturan 1 aman: Si Pendongeng dari Sisi A, Yang Bicara dari kertas milik protagonis sendiri.

### 6A.7 Bab 6: "Rapat Keluarga" (disetujui user, ±60-70 menit)
**Tujuan bab:** meja yang sama dengan 2002, pertanyaan yang hampir sama. Pemain bisa menjawab, atau mengulang diam lama dalam bentuk baru: mengucapkan naskah.

**6.1 Sabtu: surat beasiswa Raka (side quest 5)**
- Batas pendaftaran beasiswa Raka tinggal dua hari.
- **Tulis:** surat rapi dan meyakinkan; Raka lolos dengan kalimat orang lain.
- **Bersuara:** minigame wawancara seperti Bab 2. Raka menulis sendiri: ia mau kuliah, tapi bukan karena ingin pergi.
- **Efek di rapat:** kalau Raka dibantu bersuara, ia mengirim SMS dari bawah meja: "Kamu boleh bilang nggak." Ini membuka satu "kalimat sendiri" tambahan di adegan kunci.

**6.2 Minggu: kursi yang sama (kilas balik 2002)**
- Duduk di kursi lamanya membuat protagonis melamun. Kilas balik *vintage*, tanpa combat.
- Rapat 2002: orang tua mengumumkan kakak tinggal dan protagonis kuliah ke kota. Pemain mengendalikan protagonis umur 18, tangan menggenggam kertas di saku. Semua pilihan abu-abu; satu-satunya tindakan adalah diam.
- **Menekan, bukan horor (putaran 3):** setiap kali pemain mencoba memilih pilihan abu-abu, ruangan makin redup dan suara kaset di latar melambat dan memberat.
- **Subuh 2002 (bukan combat):** protagonis 18 tahun mengendap ke stasiun membawa tas, menghindari pandangan figuran Nugraha yang menunggu di peron, lalu naik kereta lebih awal. Pemain memainkan penghindarannya sendiri (gema pengakuan Bab 4).
- **Aturan 1 terlihat:** wajah Arunika tidak tergambar, kosong seperti figuran, karena dulu protagonis tidak pernah berani menatapnya. Terbayar di Bab 7.
- Narasi batin: "Kalau waktu itu aku bilang sesuatu, kakak yang berangkat." Tafsiran yang salah, dibongkar di Bab 7.

**6.3 Panggung: meja rapat (adegan kunci, aturan 7)**
- Meja makan Bab 1 kembali, dengan naskah figuran yang sebagian sudah berubah:
  - Ayah: "Bapak juga pernah ragu." (Bab 3)
  - Nenek: "Aku nggak pernah minta siapa-siapa tinggal." (Bab 3)
  - Ibu: masih naskah lama, "Kamu kan bisa cari kerja di sini." (protagonis belum tahu apa-apa tentang ibu)
  - Kakak: tetap diam.
- **Yang Bicara** akhirnya duduk di kursi kosong bernaskah nama protagonis, yang ada di setiap panggung sejak Prolog, lalu menyerang bersama figuran: "Ucapkan saja. Aku tinggal. Itu yang berani."
- **Menang:** bertahan di sorotan, membalas kalimat palsu, lalu memakai "kalimat sendiri" untuk menjawab, bukan menyerang. Yang Bicara tidak kalah; ia mundur dan tersenyum: "Masih ada makan malam terakhir."

**6.4 Rapat nyata: hasil adegan kunci**
- Pak Rangga: "Kamu bisa pindah kerja ke sini, kan? Rumah ini butuh orang."
- **Menang:**
  - "Aku belum bisa jawab. Aku nggak mau jawab cuma karena kalian berharap. Kasih aku waktu sampai Arunika berangkat."
  - Rahasia pekerjaan belum dibuka (M3 di Bab 8).
  - Ibu diam, lalu melirik bukunya. Epilog ibu lebih hangat.
- **Kalah** (naskah):
  - "Iya, aku tinggal." Keluarga lega, ibu memeluknya, protagonis merasa kosong. Di kaca jendela bayangannya tersenyum lebih dulu.
  - Yang Bicara jauh lebih kuat di Bab 8. Cabang besar tetap ditentukan di Bab 8, tapi protagonis harus menarik kembali kata "iya".

**6.5 Malam**
- Arunika mengetuk pintu tanpa masuk: "Besok sore ikut aku ke ujung rel, ya." (pengantar Bab 7)

**Catatan canon:** kemenangan Bab 6 sengaja bukan "tidak", melainkan menolak menjawab dari naskah, supaya cabang besar tetap di Bab 8.

### 6A.8 Bab 7: "Sisi Kakak" (disetujui user, ±60-70 menit, twist utama M2)
**Tujuan bab:** ingatan yang benar ternyata ditafsirkan salah. Kakak yang "tidak pandai bicara" akhirnya bicara, dan protagonis harus belajar mendengarkan.

**7.1 Pagi: warung yang sudah kosong**
- Mbah Lestari menyerahkan papan nama warung untuk disimpan protagonis.
- "Diam bersama" dengan nenek. Arc nenek selesai di sini: "Bapakmu dulu tinggal untukku. Kakakmu juga. Aku nggak pernah minta satu pun." Jeda. "Jangan kamu juga."
- Kalimat ini mulai menggoyang tawaran Yang Bicara, walau pemain belum tahu kenapa.

**7.2 Sore: ujung jalur ketiga bersama Arunika**
- Berjalan di atas rel berdampingan, permainan masa kecil: minigame keseimbangan santai, tempo jalan harus sama.
- **Diam bersama** (Bab 3 dan 4) jadi kunci: didesak, Arunika tertawa dan mengalihkan; ditunggu, ia bicara sedikit demi sedikit.
- **Pengakuannya, terbata, dengan kata-katanya sendiri:**
  - Ia bilang ke orang tua "aku yang tinggal" **sebelum** rapat 2002, karena takut pada dunia luar dan sayang pada nenek.
  - Ia menemukan kertas protagonis di tasnya waktu itu dan memilih diam (lipatan di Bab 5).
  - Ia merasa bersalah karena membiarkan adiknya "dikirim".
  - Dialah pengirim kaset: ditemukan saat mengosongkan gudang, dibungkus kertas warung, tanpa catatan karena tidak tahu harus menulis apa (M1 dikonfirmasi).
  - "Aku cuma mau kamu dengar suaramu sendiri. Bukan supaya kamu pulang dan ambil kursiku."
  - Satu kalimat soal pekerjaan (M3): "Kerjaanmu di kota nggak usah cerita sekarang. Aku juga lama nggak cerita."
- Pilihan jawaban protagonis bergantung pada jumlah adegan kunci yang dimenangkan. Banyak kalah: hanya "Maaf". Ini warna, bukan cabang.

**7.3 Panggung runtuh dan dibangun ulang**
- Matahari turun, protagonis melamun di ujung rel. Seluruh panggung kota roboh.
- **Sekuens tanpa combat:** pemain menyusun ulang rapat 2002 dari sisi yang baru diketahui. Wajah Arunika kini tergambar.
- **Figuran kakak akhirnya bicara:** "Aku yang minta tinggal. Aku takut."
- Studio radio 1995 dibangun ulang dengan dua mikrofon, bukan satu.

**7.4 Yang Bicara berganti kostum**
- Alasan lamanya runtuh: kakak tidak butuh digantikan.
- Ia pindah pijakan: "Kakak nggak butuh kamu. Tapi rumah butuh. Ibu butuh." Pola lama, kostum baru, dan kini pemain mulai bisa melihatnya. (pengantar Bab 8)

**7.5 Malam: tiga bersaudara**
- Di atap rumah, mereka memutar Sisi A lalu Sisi B pelan-pelan supaya orang tua tidak bangun.
- Raka: "Ini rahasia kita bertiga, ya." (M1, akhir)
- Arunika mengembalikan kaset: "Punyamu. Sisi B-nya juga."

**Catatan canon:** "Jangan kamu juga" dari nenek dan kostum baru Yang Bicara adalah tambahan yang disetujui; keduanya tidak menambah twist.

### 6A.9 Bab 8: "Yang Bicara" (disetujui user, ±80-90 menit)
**Tujuan bab:** memisahkan suara dari peran: mengambil keberanian Yang Bicara, menolak naskahnya, lalu memilih jalan hidup dengan suara sendiri.

**8.1 Siang: persiapan makan malam perpisahan**
- Seisi rumah memasak untuk Arunika. Om, tante, dan sepupu datang; rumah ramai.
- Side quest yang tersisa bisa diselesaikan. Ini kesempatan terakhir sebelum titik tanpa kembali.
- Nugraha mampir mengantar radio tape yang sudah ia perbaiki. Sikapnya hangat atau tertutup sesuai Bab 4.

**8.2 Malam: meja makan, lalu seluruh kota jadi panggung**
- Di tengah makan, Bu Rahayu: "Jadi nanti kamu pindah kerja ke sini?" Protagonis melamun.
- **Seluruh Kalisunyi menjadi panggung:** perjalanan terakhir lewat warung, rumah sinyal, warnet, peron, dan jalur ketiga.
- **Payoff "peta orang":**
  - Figuran yang kebenarannya sudah ditemukan kini berdiri di pihak protagonis; kalimat aslinya jadi perisai.
  - Warga yang dibantu bersuara sendiri di side quest ikut muncul dan menahan balon kata musuh.
  - Warga yang hanya dituliskan kalimatnya tetap figuran kosong.
- Si Pendongeng muncul di studio radio dan memberi kalimat pertama dari kaset: "Selamat malam, pendengar."

**8.3 Boss: Yang Bicara (adegan kunci penentu)**
- **Fase 1, cermin:** ia meniru semua gerakan. Serangan dipantulkan, tangkisan ditiru, keyakinan keduanya terkuras bersama. Tidak bisa dimenangkan dengan pedang.
- **Fase tambahan (kalau Bab 6 kalah):** ia melempar balik "Iya, aku tinggal" milik protagonis sendiri, yang harus ditarik kembali dengan kalimat sendiri.
- **Fase 2, lepas pedang:** perintah **"Lepas pedang"** yang abu-abu di menu combat sejak Bab 1 akhirnya terbuka. Tanpa pedang properti, Yang Bicara tidak punya gerakan untuk ditiru. Ia menyerang dengan kostum terakhir: "Rumah butuh. Ibu butuh. Siapa lagi kalau bukan kamu?"
- **Fase 3, kalimat sendiri:** semua "kalimat sendiri" yang dikumpulkan dipakai untuk menjawab. Penutup: "Aku mau bicara. Tapi bukan pakai naskah siapa pun, termasuk naskahmu."
- **Menang:** Yang Bicara tersenyum tanpa kemenangan dan menyerahkan kertas 2002. Tulisannya memudar sampai kosong, siap diisi kalimatnya sendiri. Keberanian dikembalikan, peran ditinggalkan.
- **Kalah:** Yang Bicara duduk di kursi protagonis di meja makan nyata. Menuju ending **Naskah**.

**8.4 Kembali ke meja makan: M3**
- **Menang:**
  - "Aku nggak kerja kantoran. Aku nulis pesanan orang. Sudah tiga tahun."
  - Bu Rahayu membuka bukunya: salinan semua SMS sejak 2007, bertanggal. "Ibu tahu dari lama. Ibu cuma nunggu kamu yang cerita."
  - Pak Rangga: "Bapak dulu tinggal dan nggak nyesel. Kamu boleh pergi dan nggak nyesel juga." (payoff persimpangan ayah)
- **Kalah:**
  - Naskah: "Iya, aku cari kerja di sini, aku tinggal."
  - Setelah semua tidur, hanya pemain yang melihat Bu Rahayu menyalin kalimat itu ke bukunya. M3 terungkap untuk pemain, tidak untuk protagonis.

**8.5 Pilihan akhir (hanya kalau menang)**
- Keluarga bertanya sekali lagi; dua jawaban jujur sama-sama terbuka:
  - **"Aku tinggal."** Alasannya radio komunitas bersama Nugraha, bukan "rumah butuh orang". Menuju ending Suara, lalu tinggal.
  - **"Aku pulang ke kota, nulis atas namaku sendiri."** Menuju ending Suara, lalu pergi.
- **Pembeda visual:** "aku tinggal" di ending Naskah tampil dengan huruf balon kata Yang Bicara; di ending Suara, dengan tulisan tangan protagonis. Kalimatnya sama, suaranya beda.

**Catatan canon:** perintah "Lepas pedang" yang abu-abu sejak Bab 1 dan kertas yang memudar jadi kosong adalah tambahan yang disetujui. Penyatuan Si Pendongeng dan pelepasan Yang Datang terjadi di epilog, karena berlaku di semua ending.

### 6A.10 Epilog: "Fajar" (disetujui user, ±20-30 menit, *golden*)
**Tujuan:** pagi keberangkatan Arunika. Tiga ending berbagi kerangka yang sama, diwarnai semua pilihan sebelumnya.

**E.1 Subuh: dua perpisahan di panggung (semua ending)**
- Protagonis bangun sebelum fajar dan melamun untuk terakhir kali. Panggung sepi, lampunya dimatikan satu per satu.
- **Si Pendongeng menyatu kembali:** ia menyerahkan mikrofon kardusnya, lalu memudar ke dalam protagonis. "Jangan lupa lagi, ya."
- **Yang Datang dilepas:** ia duduk di bangku peron 2002 bersama pendengarnya. "Hidupku memang lebih baik dalam beberapa hal. Tapi bukan punyamu." Pemain harus berjalan pergi tanpa menoleh.
  - Di ending Suara, lalu tinggal, ia menambahkan: "Radiomu nanti beda dari radioku. Nggak apa-apa."

**E.2 Malam sebelumnya (kilas singkat): hadiah untuk Arunika**
- **Ending Suara:** protagonis dan Raka merekam kaset baru, "Radio Kamar, siaran perpisahan": cerita tentang laut, dengan suara protagonis sendiri.
- **Ending Naskah:** kartu ucapan yang rapi dan indah, tanpa suara.

**E.3 Pagi: peron Kalisunyi**
- Pak Rangga meminta izin menarik tuas sinyal untuk kereta Arunika, terakhir kali sebagai mantan petugas (callback Bab 3). Di ending Suara: "Pilihanmu ya pilihanmu."
- Arunika berangkat membawa kaset atau kartu itu.

| Siapa | Menang atau dibantu bersuara | Kalah atau hanya dituliskan |
|---|---|---|
| **Raka** (Bab 2 dan surat beasiswa) | Memberi tahu orang tua sendiri soal rencananya, di peron | Melambai dari jauh, dingin |
| **Nugraha** (Bab 4 dan pengumuman) | Pengeras suara stasiun menyiarkan "untuk yang berangkat pagi ini" lewat radionya | Radionya hanya memutar lagu |
| **Ibu** (Bab 6) | Menyerahkan bukunya: "Mulai sekarang kamu yang nulis." | Memeluk erat, tanpa kata |
| **Warga** (side quest) | Mengantar dan bicara dengan kata-kata sendiri | Membawa kalimat rapi yang dulu ditulis protagonis |

**E.4 Gambar penutup**
- **Naskah:** protagonis pindah ke kamar Arunika (Bab 3) dan menulis pidato orang lain di meja kakak. Di kaca jendela, Yang Bicara tersenyum. Kaset tergeletak di laci, tidak diputar.
- **Suara, lalu tinggal:** protagonis dan Nugraha memindahkan antena dari warnet yang segera dijual ke rumah. Siaran pertama radio komunitas dibuka dengan suara dewasanya: "Selamat pagi, pendengar Radio Kamar." Pahitnya: Raka ikut berangkat kuliah beberapa minggu kemudian, dan suasana dengan ibu masih canggung.
- **Suara, lalu pergi:** dua kereta berangkat dari persimpangan ke arah berlawanan, Arunika ke Teluk Nagara dan protagonis ke kota. Jalur ketiga tetap kosong, dan itu bukan kegagalan. Di kereta, protagonis mengisi kertas kosong dari Bab 8 dengan kalimat pertama ceritanya sendiri, atas namanya sendiri. Pahitnya: rumah akan dijual, Mbah Lestari pindah.

**Catatan canon:** "Selamat pagi" sebagai jawaban cold open, kaset siaran perpisahan, dan buku ibu yang diserahkan adalah tambahan yang disetujui, tanpa mengubah §5.1. Tempat pindah Mbah Lestari (sementara: ikut om) masih PROVISIONAL.

### 6A.11 Kalender dan momen ikonik (putaran 3)
**Kalender cerita** (H = hari keberangkatan Arunika)
| Hari | Waktu cerita | Bab |
|---|---|---|
| H-10, hari 1 | Tiba senja | Bab 1 |
| Hari 2 | Siang sampai malam | Bab 2; malamnya 3.0 |
| Hari 3 | Pagi sampai malam | Bab 3 |
| Hari 4 sampai subuh hari 5 | Magrib sampai subuh | Bab 4 |
| Hari 5 | Siang sampai malam | Bab 5.1-5.5 |
| Hari 6 | Pagi dan siang | 5.6-5.7 |
| Hari 7-8 (Sabtu, Minggu) | | Bab 6 |
| Hari 9 | Pagi sampai malam | Bab 7 |
| Hari 10 | Siang sampai malam | Bab 8 |
| Hari 11 (H) | Subuh sampai pagi | Epilog |

**Momen ikonik per bab** (satu gambar yang harus diingat)
- Prolog: layar hitam, suara anak, lalu *klik*.
- Bab 1: kardus "Teluk Nagara" sebelum ada yang memberi tahu.
- Bab 2: Si Mapan menyerang dengan balasan SMS pemain sendiri.
- Bab 3: kalah dulu, lalu tawa ayah di tuas rel tua.
- Bab 4: boss yang dimenangkan dengan mendengar, dan pengakuan saat subuh.
- Bab 5: suara Sisi B di rumah gelap; kereta barang dan tangan Raka.
- Bab 6: wajah Arunika yang kosong.
- Bab 7: dua mikrofon.
- Bab 8: "Lepas pedang".
- Epilog: "Selamat pagi" dan dua kereta.

---

## 7. TERBUKA (untuk STAGE 6-7)
- **Judul game.** Ditentukan user **setelah game selesai**. Kandidat yang sudah dibahas: *Sisi B / Side B*, *Senandika*, *Gladi Resik*, *Understudy*, *Sebelum Fajar*, *Kalisunyi*, *Unsaid*.
- Nama negara fiktif.
- Nama warga sampingan: kepala stasiun, petugas pos, janda, kawan lama nenek, om, tante, dan sepupu.
- Nama warnet Nugraha dan para penelepon siaran radio amatir (Bab 4).
- Tempat tinggal Mbah Lestari di ending Suara, lalu pergi (sementara: ikut om).
- Durasi per bab, porsi dunia nyata dan panggung per bab, dan angka-angka combat (kerusakan, kecepatan, sorotan).
- Side quest 6-7, dan bentuk persimpangan kecil lain per bab.
- Peran om, tante, dan sepupu.

## 8. Catatan implementasi (STAGE 8 berjalan)
- **Prototipe combat:** `combat/` (satu pertarungan melawan Si Mapan, aturan §6A.1). Lihat `combat/README.md`.
- **Spesifikasi sprite tokoh baru** untuk digambar user: `story/SPRITE_SPEC.md`.
- **Sprite yang ada:** Najwa dan Daffa sebagai protagonis yang bisa dipilih, dengan wardrobe di awal game.
- **Sprite baru:** Arunika, Raka, Pak Rangga, Bu Rahayu, Mbah Lestari, Nugraha, dan warga.
- **Pemeran pengganti** memakai wujud protagonis pilihan pemain (wajah dan skin tone sama), dibedakan lewat gaya rambut, pakaian, dan postur.
- **Teks:** dialog memakai variabel `{nama}`. Sapaan seperti Mas/Mbak ditukar sesuai pilihan pemain, atau diganti "Kak".
- **Preset VFX** yang sudah ada:
  - *night / golden / sunset / rainy* untuk dunia nyata;
  - *vintage* untuk kilas balik;
  - *dream / fantasy* untuk panggung.
- Latar memakai konsep parallax yang sudah ada.
- **Menu combat:** perintah "Lepas pedang" tampil abu-abu sejak Bab 1 dan baru aktif di Bab 8. Dua gaya huruf dialog: balon kata naskah dan tulisan tangan protagonis.

## 9. Log audit (STAGE 7)
### Putaran 1 (disetujui user, diterapkan)
1. **Label paket.** Tulisan tangan kakak akan langsung dikenali dan misterinya runtuh. Sekarang label diisi petugas pos, dan petunjuknya pindah ke bungkus kertas warung nenek, yang jadi pengalih jujur ke nenek.
2. **Sisi B baru diputar di Bab 5.** Label "RAHASIA" dari kakak kecil membuat protagonis yang patuh tak pernah memutarnya. Adik yang memutarnya.
3. **Kaset cukup kuat untuk membuat pulang.** Sisi A ditutup *"Kalau nanti aku lupa mau jadi apa, putar ini ya."*
4. **Yang Datang "lebih baik" tidak melanggar aturan 1.** Ia dibangun dari hidup sahabat yang nyata, yang dilihat di Bab 4.
5. **Kenapa hanya satu anak dikirim.** Tabungan keluarga baru cukup untuk satu biaya kuliah pada 2002, sementara kakak sudah bekerja di warung sejak 2000.
6. **Alamat protagonis.** Kakak menyalinnya dari buku ibu.
7. **Ibu curiga tapi tetap berharap protagonis tinggal.** Konsisten: kalau anaknya tak benar-benar mapan, pulang terasa jalan terbaik baginya.
8. **Gema tiga generasi.** Ayah dan kakak sama-sama tinggal demi nenek tanpa diminta. Arc nenek dipertajam.
9. Tidak ada pelanggaran aturan panggung di Bab 6 dan 7.
10. **Kaset selama 14 tahun** tersimpan di gudang warung nenek, dan baru ditemukan Arunika saat gudang dikosongkan menjelang warung ditutup (±H-14, diperbaiki di putaran 3). Ini menutup pertanyaan terbuka yang tersisa.

### Putaran 2
1. **Apakah Arunika tahu protagonis gagal?** Ya, ia curiga lewat SMS yang disalin ibu, tapi tak pernah bertanya. Di Bab 7 cukup satu kalimat, bukan twist baru. Ini memperkuat cermin dua bersaudara yang sama-sama diam.
2. **Apakah keluarga tahu siapa pengirim kaset?** Tidak. Hanya Arunika, protagonis, dan Raka yang tahu. Kaset itu jadi rahasia bersama yang milik mereka sendiri, bukan milik harapan keluarga. Bab 8 tidak ditambah konfrontasi.

### Putaran 3 (disetujui user, diterapkan): konsistensi dan "peak"
**Konsistensi**
1. **Timeline.** Kaset dikirim ±H-14 (bukan H-30), protagonis tiba H-10, dan cuti menjadi dua minggu. Kalender hari ada di §6A.11.
2. **Anakronisme 2009.** "Kerja dari sini" diganti "pindah kerja ke sini" atau "cari kerja di sini".
3. **Surat motivasi beasiswa** menggantikan esai kuliah Raka, menyambung ke tabungan keluarga yang hanya cukup untuk satu anak.
4. **Warnet di epilog** "segera dijual", sesuai Bab 4.

**Peak**
1. **Momen gelap di dunia nyata:** melamun di atas rel di Bab 5.7, Raka menariknya.
2. **Kilas balik Bab 6 menekan:** ruangan meredup tiap pilihan abu-abu dicoba, dan sekuens subuh 2002 menghindari Nugraha.
3. **Hook awal:** target waktu prolog, panggung pertama sebelum menit 15.
4. **Variasi struktur:** Bab 3 "kalah dulu", Bab 4 satu malam penuh.
5. **Yang Bicara hadir sejak awal:** kursi kosong bernaskah nama protagonis di setiap panggung.
6. **Momen ikonik per bab** dicatat di §6A.11.
