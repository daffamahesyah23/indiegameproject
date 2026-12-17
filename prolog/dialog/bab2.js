// DIALOG BAB 2. KAMPUNG JAM TUJUH (Hari 1: datang, warung, Upik, Pak Pos dan Pelari, malam pertama)
// File ini yang dibaca game untuk semua dialog Bab 2. Edit kalimatnya di sini, simpan, lalu muat ulang halaman.
//
// Cara menulis satu baris:
//   { who: 'Nek Sumi', text: 'Kalimat yang diucapkan.' }   ucapan tokoh. Nama tokoh: 'Aku', 'Nek Sumi', 'Upik', 'Pak Pos',
//                                                          'Ibu di jemuran', 'Bapak bersepeda', 'Anak poni', 'Anak jambul',
//                                                          'Dua anak', 'Pak Ronda'. 'Aku' otomatis diganti nama pemain.
//   { inner: 'Kalimat dalam hati.' }                       narasi atau batin protagonis (tampil lebih redup, tanpa nama).
//   slow: true                                             baris diketik lebih pelan, untuk momen yang hening.
//   {nama}                                                 diganti nama pemain.
//
// Aturan supaya game tidak rusak:
//   1. Jangan ganti nama kunci di depan titik dua (arrive, tower, dan seterusnya): game memanggil dialog lewat nama itu.
//      Isi di dalam [ ] boleh ditambah, dikurangi, atau ditulis ulang, asal tiap baris diakhiri koma.
//   2. Kalimat ditulis di antara tanda petik satu ' '. Kalau butuh petik satu, tulis \'.
//   3. Kunci yang isinya teks biasa, bukan daftar (title, hintKeys, hintTouch, dan label), tetap satu kalimat pendek.
//   4. Hindari tanda pisah panjang, pakai koma, titik, atau titik dua.
//
// Komentar "Alur" menjelaskan kapan dialog muncul dan apa yang terjadi di antaranya. Komentar tidak dibaca game.
// Versi buku dari bab ini ada di story/buku/01_bagian_satu.md, bagian "Bab 2. Kampung Jam Tujuh".

export default {
  chapter: 'Bab 2',
  title: 'Kampung Jam Tujuh',

  // ===== ADEGAN 1. DATANG =====
  // Alur: kartu judul, layar terang, protagonis di gapura kampung.
  //   arrive dibaca, lalu kamera bergeser ke menara jam (jarum merah di angka tujuh), tower dibaca, kamera kembali.
  arrive: [
    { inner: 'Semua jam di kampung itu menunjuk pukul tujuh.', slow: true },
  ],
  tower: [
    { inner: 'Jam besar di menara kecil di tengah kampung, yang jarumnya dicat merah. Pukul tujuh.' },
    { inner: 'Padahal matahari sudah tinggi.' },
  ],

  // ===== ADEGAN 2. SAPAAN =====
  // Alur: berjalan ke kanan. Di depan rumah pertama ibu yang menjemur kasur menyapa (jemur).
  //   Lalu seorang bapak menuntun sepeda lewat dari kanan (sepeda), lalu dua anak berlari lewat (anak), lalu seven.
  //   Setelah itu sapaan orang kampung muncul sebagai gelembung kecil saja (greet), tanpa kotak dialog.
  jemur: [
    { who: 'Ibu di jemuran', text: 'Pagi! Udah sarapan?' },
    { who: 'Aku', text: 'Belum, Bu.' },
    { who: 'Ibu di jemuran', text: 'Ya sarapan dulu, ini kan udah jam tujuh.' },
  ],
  sepeda: [
    { inner: 'Lima langkah kemudian, seorang bapak dengan sepeda:' },
    { who: 'Bapak bersepeda', text: 'Pagi! Udah sarapan?' },
  ],
  anak: [
    { inner: 'Lalu dua anak kecil, berbarengan:' },
    { who: 'Dua anak', text: 'Pagi! Udah sarapan belum?' },
  ],
  seven: [
    { inner: 'Belakangan aku tahu waktu tetap berjalan di kampung itu. Siang datang, sore datang, malam datang.' },
    { inner: 'Tapi orang-orang di sana menganggap pukul tujuh itu jam yang benar, jadi semua orang selalu merasa baru mau sarapan, sepanjang hari.' },
    { inner: 'Tidak ada yang menganggapnya aneh. Tidak ada yang bisa menjelaskan kenapa.' },
  ],
  greet: ['Pagi!', 'Udah sarapan?', 'Sarapan dulu, Nak.', 'Jam tujuh, jam tujuh.'],

  // ===== PERIKSA (pilihan): tiga jam =====
  // Alur: panah di pos ronda, di menara, di jam dinding warung. Setelah ketiganya dilihat, muncul pikiran clocks.
  ronda: [
    { who: 'Pak Ronda', text: 'Pagi, Nak. Udah sarapan?' },
    { inner: 'Ia mengangkat pergelangan tangannya seperti mau menunjukkan sesuatu yang penting. Jam tangannya menunjuk pukul tujuh.' },
    { who: 'Pak Ronda', text: 'Tuh. Pas.' },
  ],
  menara: [{ inner: 'Jarum merahnya tidak bergerak. Bukan rusak. Seperti memang tidak perlu ke mana-mana.' }],
  jamWarung: [{ inner: 'Jam dinding di warung. Pukul tujuh juga.' }],
  clocks: 'Pukul tujuh, pukul tujuh, pukul tujuh.',

  // ===== ADEGAN 3. WARUNG NEK SUMI =====
  // Alur: sampai di mulut gang, kamera bergeser ke warung. warungIn dibaca. Panah di bangku ("Duduk").
  warungIn: [
    { inner: 'Warung Nek Sumi ada di ujung gang, di bawah jalinan kabel jemuran dan setidaknya enam kucing.' },
    { inner: 'Nek Sumi sendiri kecil, bungkuk, serbet tersampir di bahu, dan bergerak lebih cepat dari siapa pun yang pernah kulihat.' },
    { inner: 'Ia menyendok nasi uduk ke piring, menyiramkan sambal kacang, menaruh tempe, menyerahkan piring, menerima kancing, dan menghitung kembalian dalam satu gerakan yang tidak putus.' },
    { who: 'Nek Sumi', text: 'Duduk.' },
    { inner: 'Katanya padaku, tanpa bertanya siapa aku.' },
  ],
  // Alur: pemain menekan E di bangku. Protagonis duduk, dua anak duduk di sebelahnya. sit dibaca,
  //   kamera ke kursi biru. Lalu ghost (anak berbisik), serbet mendarat (suara plak plak), notYetCome.
  sit: [
    { inner: 'Aku duduk di bangku panjang.' },
    { inner: 'Di ujung meja ada satu kursi yang berbeda dari yang lain. Kursi kayu bersandaran, dicat biru muda, dengan sepiring nasi uduk lengkap di depannya.' },
    { inner: 'Masih hangat. Tidak ada yang duduk di situ.' },
  ],
  ghost: [
    { who: 'Anak poni', text: 'Itu buat hantu, Kakak.' },
    { who: 'Anak jambul', text: 'Buat hantu.' },
    { inner: 'Ulang anak satunya, mengangguk dengan serius.' },
  ],
  plak: [{ inner: 'Serbet Nek Sumi mendarat di kepala mereka berdua, plak, plak, tanpa ia menoleh.' }],
  notYetCome: [
    { who: 'Nek Sumi', text: 'Itu buat yang belum dateng.' },
    { who: 'Aku', text: 'Siapa, Nek?' },
    { inner: 'Ia berhenti menyendok. Sebentar saja. Lalu melanjutkan.' },
    { who: 'Nek Sumi', text: 'Ya yang belum dateng.' },
  ],
  // Alur: kamera mendekat ke kursi biru (stiker bunga di sandarannya). chair dibaca.
  chair: [
    { inner: 'Aku memperhatikan kursi itu. Terlalu tinggi untuk anak-anak; kaki mereka pasti menggantung.' },
    { inner: 'Tapi catnya, biru muda dengan stiker bunga yang sudah pudar, terlalu muda untuk orang tua.' },
    { inner: 'Seperti kursi seseorang yang umurnya enam belas, tujuh belas.' },
  ],
  // Alur: piring datang di depan protagonis, habis dalam dua langkah, piring kedua. eat dibaca.
  eat: [
    { inner: 'Nasi uduknya enak sekali. Aku makan dua piring.' },
    { inner: 'Aku tidak ingat kapan terakhir aku makan dua piring.', slow: true },
  ],

  // ===== ADEGAN 4. UPIK =====
  // Alur: protagonis berdiri. Panah di tembok samping warung ("Lihat gambar"). upik dibaca.
  upik: [
    { inner: 'Di tembok samping warung, seorang anak perempuan menggambar dengan krayon. Rambutnya dikuncir, kuncirannya tidak sama tinggi.' },
    { inner: 'Ia menggambar sebuah lapangan dengan lampion-lampion, panggung kecil, dan hujan. Hujan yang cuma turun di atas lapangan itu, sementara di pinggirnya ia gambar matahari.' },
    { who: 'Aku', text: 'Bagus.' },
    { inner: 'Ia menatapku dari atas sampai bawah, menilai.' },
    { who: 'Upik', text: 'Kakak siapa?' },
    { inner: 'Aku menyebut namaku.' },
    { who: 'Upik', text: 'Aku Upik.' },
    { inner: 'Ia kembali ke gambarnya.' },
    { who: 'Upik', text: 'Itu bukan bagus. Itu cuma yang kelihatan.' },
    { who: 'Aku', text: 'Kelihatan dari mana?' },
    { inner: 'Upik mengangkat bahu, seperti pertanyaanku tidak masuk akal.' },
    { who: 'Upik', text: 'Ya kelihatan aja. Upik cuma gambar yang kelihatan.' },
  ],

  // ===== ADEGAN 5. SORE: PAK POS DAN PELARI =====
  // Alur: layar memudar, cahaya berubah jadi sore. Pak Pos datang dari kiri, terengah, membungkuk.
  //   kamera terkunci di ujung kampung. pos dibaca. Pelari muncul di ujung jalan, berlari di tempat. runner dibaca.
  pos: [
    { inner: 'Pak Pos datang sore itu dengan napas putus-putus dan tas surat yang lebih besar dari badannya.' },
    { who: 'Pak Pos', text: 'Ada... ada yang liat... surat warna pink?' },
    { inner: 'Ia membungkuk, tangan di lutut.' },
    { who: 'Pak Pos', text: 'Angin... kurang ajar...' },
  ],
  runner: [
    { inner: 'Di belakangnya, di ujung jalan, ada seseorang. Laki-laki muda bercelana pendek dan kaus tanpa lengan, dengan nomor dada tersemat di kausnya.' },
    { inner: 'Ia berlari di tempat, lututnya naik tinggi, seperti atlet yang menunggu tembakan pistol start.' },
    { inner: 'Wajahnya wajah Pak Pos. Lebih muda dua puluh tahun, tanpa uban, tanpa perut. Tapi itu Pak Pos.' },
    { who: 'Aku', text: 'Pak. Itu...' },
  ],
  // Alur: Pak Pos menoleh ke kiri dan ke kanan, bingung. forget dibaca. Pelari berhenti, menatap, lalu melesat.
  forget: [
    { who: 'Pak Pos', text: 'Itu apa?' },
    { inner: 'Pak Pos menoleh, dan wajahnya berubah. Bukan takut. Bingung.' },
    { who: 'Pak Pos', text: 'Itu... aku kenal. Kayaknya. Rumahku di mana, ya?' },
    { who: 'Aku', text: 'Rumah Bapak?' },
    { who: 'Pak Pos', text: 'Rumahku. Tadi pagi aku dari rumah. Gang... gang apa...' },
    { inner: 'Pelari itu berhenti berlari di tempat. Ia menatap Pak Pos. Lalu melesat ke arah kami.' },
  ],
  stand: [{ inner: 'Aku tidak berpikir. Aku berdiri di antara mereka.', slow: true }],

  // ===== ADEGAN 6. COMBAT PERTAMA (tangan kosong) =====
  // Alur: fightIn dibaca, lalu panel petunjuk. Pelari menekuk lutut (aba-aba) sebelum menerjang.
  //   Tangkis (tahan K, atau tombol Tangkis) menahan terjangannya. Dorong (J atau E, atau tombol Dorong) saat ia lengah.
  //   Kalau napas habis: lose dibaca, ronde diulang. Tidak ada kata mati.
  fightIn: [
    { inner: 'Pelari itu menabrakku seperti angin yang padat. Aku terhuyung, mendorong balik.' },
    { inner: 'Dan entah dari mana tanganku tahu harus apa: mengangkat lengan ketika ia menerjang, mendorong ketika ia lengah.' },
  ],
  hintKeys: 'A D geser. Tahan K tangkis. J atau E dorong.',
  hintTouch: 'Tahan Tangkis saat ia menerjang. Dorong saat ia lengah.',
  tell: 'Ia selalu menekuk lututnya dulu sebelum melesat.',
  ready: 'Setiap kali lutut itu menekuk, aku sudah siap.',
  barMe: 'Napas',
  barFoe: 'Pelari',
  push: 'Dorong',
  guard: 'Tangkis',
  lose: [
    { inner: 'Napasku habis. Aku terduduk di aspal.' },
    { inner: 'Pak Pos masih berdiri di sana, memutar badan, mencari rumahnya. Aku bangkit lagi.' },
  ],
  // Alur: Pelari melambat, menunduk, tangan di lutut. win dibaca. Lalu ia mengecil dan memudar (kotak-kotak px)
  //   sampai tinggal nomor dada di aspal. bib dibaca.
  win: [
    { inner: 'Aku tidak tahu berapa lama. Sampai akhirnya ia melambat. Napasnya, atau sesuatu yang seperti napas, makin pendek.' },
    { inner: 'Ia berhenti di depanku, menunduk, tangan di lutut, persis seperti Pak Pos tadi.' },
  ],
  bib: [
    { inner: 'Lalu ia mengecil.' },
    { inner: 'Bukan jatuh, bukan hancur. Mengecil, dan memudar, seperti foto yang dicuci terlalu lama, sampai yang tersisa di aspal hanya selembar kain putih dengan angka hitam.' },
    { inner: 'Nomor dada. 27.', slow: true },
  ],
  // Alur: Pak Pos berjalan ke nomor dada, memungutnya (nomor hilang dari aspal). after dibaca.
  after: [
    { inner: 'Pak Pos memungutnya. Lama ia memandanginya.' },
    { who: 'Pak Pos', text: 'Lho. Aku dulu cepet, ya.' },
    { inner: 'Lalu ia tertawa, tawa yang berasal dari perut, dan menyematkan nomor itu di tas suratnya.' },
    { who: 'Pak Pos', text: 'Rumahku di Gang Seng, nomor sebelas. Ya ampun. Kok bisa lupa.' },
    { who: 'Pak Pos', text: 'Makasih, Nak. Kamu cepet juga.' },
    { who: 'Aku', text: 'Pak, yang tadi itu apa?' },
    { who: 'Pak Pos', text: 'Yang tadi?' },
    { inner: 'Pak Pos membetulkan tas suratnya, seperti aku menanyakan cuaca.' },
    { who: 'Pak Pos', text: 'Yang hampir. Biasa itu, Nak. Tiap orang sini kadang punya.' },
    { inner: 'Ia menepuk nomor dada di tasnya.' },
    { who: 'Pak Pos', text: 'Kalo nggak diurus, bikin lupa.' },
  ],
  face: [
    { inner: 'Aku memikirkan wajah pelari itu. Wajah Pak Pos, tapi berhenti di umur waktu ia tidak jadi ikut lomba.' },
    { inner: 'Bajunya baju lomba yang tidak pernah ia datangi.', slow: true },
  ],

  // ===== ADEGAN 7. MALAM PERTAMA =====
  // Alur: layar memudar ke malam. Lampu warung menyala. Protagonis berbaring di bangku dengan sarung.
  //   Nek Sumi mencuci piring di balik etalase. night dibaca, lalu kartu Bersambung.
  night: [
    { inner: 'Malam itu aku menginap di bangku warung, dengan sarung pinjaman dari Nek Sumi.' },
    { inner: 'Dan malam itu aku mendengar Nek Sumi bicara sendiri sambil mencuci piring.' },
    { who: 'Nek Sumi', text: 'Jalan Kenanga, belok kiri, pasar bunga, terus ada dapur yang jendelanya gede...', slow: true },
    { who: 'Aku', text: 'Nek?' },
    { inner: 'Ia menoleh, kaget.' },
    { who: 'Nek Sumi', text: 'Hm?' },
    { who: 'Aku', text: 'Jalan Kenanga itu di mana?' },
    { who: 'Nek Sumi', text: 'Di kota.' },
    { inner: 'Ia mengerutkan kening.' },
    { who: 'Nek Sumi', text: 'Ya di kota. Nenek nggak pernah ke kota.' },
    { inner: 'Ia menatap piring di tangannya seperti tidak ingat sedang memegangnya.' },
    { who: 'Nek Sumi', text: 'Kok Nenek tahu, ya?', slow: true },
  ],
  end: 'Bersambung',
  endSub: 'Bab 2, Hari 2 belum dibuat.',

  // ===== LAIN-LAIN =====
  // label tombol aksi dan teks saat jalan ditahan
  labelSit: 'Duduk',
  labelClock: 'Lihat jam',
  labelGreet: 'Sapa',
  labelDraw: 'Lihat gambar',
  notYet: [{ inner: 'Di sini jalan berubah jadi tanah. Aku belum mau ke mana-mana.' }],
  notNow: [{ inner: 'Perutku bunyi. Kata semua orang, ini jam sarapan.' }],
};
