// DIALOG BAB 2. KAMPUNG JAM TUJUH (Hari 1: datang, warung, Upik, lomba lari, Pak Pos dan Pelari, pulang senja, malam pertama)
// File ini yang dibaca game untuk semua dialog Bab 2. Edit kalimatnya di sini, simpan, lalu muat ulang halaman.
//
// Cara menulis satu baris:
//   { who: 'Nek Sumi', text: 'Kalimat yang diucapkan.' }   ucapan tokoh. Nama tokoh: 'Aku', 'Nek Sumi', 'Upik', 'Pak Pos',
//                                                          'Bu Lastri', 'Bapak bersepeda', 'Anak poni', 'Anak jambul',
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
  // Alur: berjalan ke kanan. Di depan rumah hijau Bu Lastri yang menjemur kasur menyapa (jemur).
  //   Lalu seorang bapak bersepeda datang dari kanan, mengerem, kring dua kali (sepeda), lalu mengayuh pergi.
  //   Lalu dua anak berlari lewat (anak), lalu seven.
  jemur: [
    { who: 'Bu Lastri', text: 'Pagi! Udah sarapan?' },
    { who: 'Aku', text: 'Belum, Bu.' },
    { who: 'Bu Lastri', text: 'Ya sarapan dulu, ini kan udah jam tujuh.' },
  ],
  sepeda: [
    { inner: 'Lima langkah kemudian, seorang bapak bersepeda mengerem di sebelahku, kringnya dua kali:' },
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
    { inner: 'Nek Sumi sendiri kecil, bungkuk, berkebaya merah tua dengan kain batik, serbet tersampir di bahu, dan bergerak lebih cepat dari siapa pun yang pernah kulihat.' },
    { inner: 'Ia menyendok nasi uduk ke piring, menyiramkan sambal kacang, menaruh tempe, menyerahkan piring, menerima kancing, dan menghitung kembalian dalam satu gerakan yang tidak putus.' },
    { who: 'Nek Sumi', text: 'Duduk.' },
    { inner: 'Katanya padaku, tanpa bertanya siapa aku.' },
  ],
  // Alur: pemain menekan E di bangku. Protagonis duduk, dua anak duduk di sebelahnya. sit dibaca,
  //   kamera ke kursi biru. Lalu ghost (anak berbisik). Nek Sumi keluar dari balik etalase membawa piring,
  //   lewat di depan bangku (menapak jalan), serbetnya diayun ke kepala dua anak (plak, plak), piring diletakkan. plak, notYetCome.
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
  plak: [
    { inner: 'Serbet Nek Sumi mendarat di kepala mereka berdua, plak, plak, tanpa ia menoleh.' },
    { inner: 'Dua anak itu mengusap kepala. Piringku turun di depanku tanpa sebutir nasi pun tumpah.' },
  ],
  notYetCome: [
    { who: 'Nek Sumi', text: 'Itu buat yang belum dateng.' },
    { who: 'Aku', text: 'Siapa, Nek?' },
    { inner: 'Ia berhenti. Sebentar saja. Lalu kembali ke balik etalase.' },
    { who: 'Nek Sumi', text: 'Ya yang belum dateng.' },
  ],
  // Alur: kamera mendekat ke kursi biru (stiker bunga di sandarannya). chair dibaca.
  chair: [
    { inner: 'Aku memperhatikan kursi itu. Terlalu tinggi untuk anak-anak; kaki mereka pasti menggantung.' },
    { inner: 'Tapi catnya, biru muda dengan stiker bunga yang sudah pudar, terlalu muda untuk orang tua.' },
    { inner: 'Seperti kursi seseorang yang umurnya enam belas, tujuh belas.' },
  ],
  // Alur: piring di depan protagonis habis dalam dua langkah, lalu piring kedua. eat dibaca.
  eat: [
    { inner: 'Nasi uduknya enak sekali. Aku makan dua piring.' },
    { inner: 'Aku tidak ingat kapan terakhir aku makan dua piring.', slow: true },
  ],
  // Alur: Pak Pos datang setengah berlari dari arah gang, berhenti di depan warung tapi kakinya tetap berlari di
  //   tempat (posPagi), lalu lanjut berlari ke kanan dan hilang. Di ujung kiri layar, jauh di belakangnya, sosok
  //   pelari ikut berlari (posShadow baris 1), layar berkedip, sosok itu hilang (baris 2). Dua anak bergosip (posGosip), lalu lari main.
  posPagi: [
    { inner: 'Seorang lelaki tua berseragam cokelat datang setengah berlari, tas surat besar memantul di pinggangnya. Ia berhenti di depan warung, tapi kakinya tetap berlari di tempat.' },
    { who: 'Pak Pos', text: 'Pagi, Nek! Pagi, anak-anak!' },
    { who: 'Nek Sumi', text: 'Sarapan dulu.' },
    { who: 'Pak Pos', text: 'Nanti! Masih banyak!' },
    { inner: 'Ia menepuk tasnya dan menghitung tanpa melihat isinya.' },
    { who: 'Pak Pos', text: 'Bu Lastri nomor tiga. Pak Ronda nomor tujuh. Gang Seng nomor sebelas, itu rumah saya sendiri.' },
    { who: 'Pak Pos', text: 'Hafal semua, Nak. Tiap pagi saya lari keliling.' },
  ],
  posShadow: [
    { inner: 'Jauh di belakangnya, di ujung jalan, aku seperti melihat seseorang lain ikut berlari. Bercelana pendek, lututnya naik tinggi.' },
    { inner: 'Aku mengedip. Ujung jalan itu kosong.' },
  ],
  posGosip: [
    { who: 'Anak poni', text: 'Pak Pos dulu pelari, Kakak. Paling kenceng sekampung.' },
    { who: 'Anak jambul', text: 'Mau lomba ke kota. Nggak jadi.' },
    { who: 'Anak poni', text: 'Lututnya.' },
    { inner: 'Mereka mengangguk bersamaan, serius, seperti membacakan berita yang sudah lama sekali.' },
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

  // ===== ADEGAN 5. SIANG KE SORE, TANPA POTONGAN =====
  // Alur: setelah Upik, protagonis duduk lagi di bangku. Cahaya bergeser pelan dari siang ke sore di tempat
  //   (bayangan memanjang, kucing pindah). siang dibaca. Dua anak datang menantang lomba lari (race).
  //   Pemain lari ke kanan (tahan kanan) sampai pagar sawah; anak-anak ikut berlari. raceWin atau raceLose.
  siang: [
    { inner: 'Siang di kampung itu lewat pelan-pelan. Aku duduk di bangku warung dan menontonnya lewat.' },
    { inner: 'Bayangan tiang jemuran memanjang melintasi gang. Kucing-kucing pindah dari atap seng ke tempat yang teduh. Upik menambah satu lampion lagi di gambarnya.' },
    { inner: 'Jarum merah di menara tidak bergerak.', slow: true },
  ],
  race: [
    { inner: 'Waktu matahari mulai miring, dua anak tadi muncul lagi di depanku, napas mereka sudah ngos-ngosan duluan.' },
    { who: 'Anak poni', text: 'Kakak! Lomba lari yuk! Sampe pager sawah!' },
    { who: 'Anak jambul', text: 'Yang kalah traktir es!' },
    { inner: 'Mereka tidak menunggu jawabanku. Mereka langsung lari. Jadi aku juga lari.' },
  ],
  raceHint: 'Tahan kanan. Lari!',
  raceWin: [
    { who: 'Anak jambul', text: 'Curang! Kaki Kakak panjang!' },
    { who: 'Anak poni', text: 'Besok lagi! Besok kita menang!' },
  ],
  raceLose: [
    { who: 'Anak poni', text: 'Menang! Kakak traktir es!' },
    { who: 'Anak jambul', text: 'Es kelapa! Yang gede!' },
  ],
  // Alur: di pagar sawah. fence dibaca. Suara Bu Lastri dari jauh memanggil (called), anak-anak pulang.
  fence: [
    { inner: 'Angin sore dari sawah mengibarkan bajuku. Rasanya enak. Aku lupa kapan terakhir aku lari bukan karena terlambat.' },
  ],
  called: [
    { who: 'Bu Lastri', text: 'Anak-anaaak! Pulang! Mandi!' },
    { who: 'Dua anak', text: 'Yaaah...' },
  ],
  // Alur: angin kencang dari arah kampung, jemuran berkibar. Amplop merah muda terbang dan tersangkut di pagar.
  //   Pemain memungutnya (panah "Ambil"). letter dibaca.
  wind: [{ inner: 'Lalu angin datang lagi, kali ini dari arah kampung, kencang dan tiba-tiba. Selembar amplop merah muda melayang di atas atap.' }],
  letter: [
    { inner: 'Amplop itu tersangkut di pagar bambu, tepat di sebelahku. Alamatnya ditulis tangan dengan huruf yang rapi.' },
    { inner: 'Gg. Seng No. 11.', slow: true },
  ],
  // Alur: Pak Pos datang dari kiri, terengah, membungkuk. pos dibaca. Protagonis menyerahkan amplop (give).
  pos: [
    { inner: 'Pak Pos datang tidak lama kemudian dengan napas putus-putus dan tas surat yang lebih besar dari badannya.' },
    { who: 'Pak Pos', text: 'Ada... ada yang liat... surat warna pink?' },
    { inner: 'Ia membungkuk, tangan di lutut.' },
    { who: 'Pak Pos', text: 'Angin... kurang ajar...' },
  ],
  give: [
    { inner: 'Aku mengulurkan amplop itu. Ia menerimanya dengan dua tangan, seperti menerima sesuatu yang mahal, lalu membaca alamatnya. Keningnya berkerut.' },
    { who: 'Pak Pos', text: 'Gang Seng... Gang Seng itu...' },
    { inner: 'Tadi pagi ia meneriakkan alamat itu di depan warung. Rumahnya sendiri.' },
    { who: 'Pak Pos', text: 'Kok saya lupa, ya?' },
  ],
  // Alur: kamera bergeser ke ujung jalan, ke jembatan kecil. Pelari berlari di tempat. runner dibaca.
  runner: [
    { inner: 'Di belakang kami, di ujung jalan, di jembatan kecil tempat jalan tanah menyeberangi saluran air, ada seseorang.' },
    { inner: 'Laki-laki muda bercelana pendek dan kaus tanpa lengan, dengan nomor dada tersemat di kausnya.' },
    { inner: 'Ia berlari di tempat, lututnya naik tinggi, seperti atlet yang menunggu tembakan pistol start.' },
    { inner: 'Wajahnya wajah Pak Pos. Lebih muda dua puluh tahun, tanpa uban, tanpa perut. Tapi itu Pak Pos.' },
    { who: 'Aku', text: 'Pak. Itu...' },
  ],
  // Alur: Pak Pos menoleh ke pelari. Ia kenal (recog), minta tolong, lalu pelari maju selangkah dan kalimatnya putus.
  recog: [
    { inner: 'Pak Pos menoleh. Ia tidak kaget. Ia menghela napas, seperti orang melihat tagihan yang sudah ia tahu akan datang.' },
    { who: 'Pak Pos', text: 'Waduh. Punyaku. Pantes.' },
    { who: 'Pak Pos', text: 'Yang hampir, Nak. Udah lama dia nggak nyusul.' },
    { who: 'Pak Pos', text: 'Dia nggak jahat. Dia cuma pengin saya nengok.' },
    { who: 'Pak Pos', text: 'Tapi kalo dia nyampe duluan sebelum saya sanggup nengok, saya yang ilang. Ingatan saya ketimpa.' },
    { who: 'Pak Pos', text: 'Nak, tolong. Jangan sampai dia nyampe ke saya. Saya belum sanggup. Nanti saya...' },
  ],
  recogCut: [
    { inner: 'Pelari itu maju satu langkah. Pak Pos berhenti bicara.' },
    { who: 'Pak Pos', text: 'Nanti saya... apa tadi?' },
  ],
  // Alur: Pak Pos menoleh ke kiri dan ke kanan, bingung. forget dibaca. Pelari maju selangkah demi selangkah (closer).
  forget: [
    { inner: 'Ia menatap pelari itu lagi, dan sekarang matanya seperti menatap orang asing.' },
    { who: 'Pak Pos', text: 'Itu siapa, ya? Kok kayak kenal.' },
    { who: 'Pak Pos', text: 'Rumahku di mana, ya?' },
    { who: 'Aku', text: 'Rumah Bapak?' },
    { who: 'Pak Pos', text: 'Rumahku. Tadi pagi aku dari rumah. Gang... gang apa...' },
  ],
  closer: [
    { inner: 'Pelari itu maju satu langkah. Pak Pos menatap amplop di tangannya seperti tidak tahu kenapa ia memegangnya.' },
    { inner: 'Pelari itu maju satu langkah lagi.' },
    { who: 'Pak Pos', text: 'Maaf, Nak... ini kampung apa, ya?' },
    { inner: 'Setiap kali pelari itu mendekat, ada yang hilang dari wajah Pak Pos.' },
    { inner: 'Ia sudah lupa apa yang ia minta tadi. Aku belum.' },
    { inner: 'Pelari itu berhenti berlari di tempat. Ia menatap Pak Pos. Lalu melesat ke arah kami.' },
  ],
  stand: [{ inner: 'Aku tidak berpikir. Aku berdiri di antara mereka.', slow: true }],

  // ===== ADEGAN 6. COMBAT PERTAMA (tangan kosong) =====
  // Alur: fightIn dibaca, lalu panel petunjuk. Pak Pos berdiri di belakang protagonis. Pelari mau lewat ke Pak Pos.
  //   Terjang: ia menekuk lutut dulu (aba-aba), lalu melesat. Tangkis (tahan K) menahannya. Tangkis tepat saat
  //   ia sampai = tepis, ia limbung lama. Dorong (J) saat ia lengah; dorong tiga kali beruntun saat ia limbung = dorong kuat.
  //   Lompat lewat: ia mundur mengambil ancang-ancang lalu melompat. Dorong saat ia di udara di depanmu = ia jatuh.
  //   Kalau ia lolos dan menyentuh Pak Pos, satu ingatan Pak Pos hilang (memLost). Tiga hilang = ulang.
  //   Babak kedua: tipuan (lutut menekuk lalu diam) dan amplop yang ditendang ke arahmu (tangkis).
  //   Babak terakhir: ia melambat (slow). Napas habis: lose dibaca, ronde diulang. Tidak ada kata mati.
  fightIn: [
    { inner: 'Pelari itu menabrakku seperti angin yang padat. Aku terhuyung, mendorong balik.' },
    { inner: 'Ia tidak mau melawanku. Ia mau lewat. Ia mengejar Pak Pos seperti anak yang mengejar bapaknya di pasar, dan setiap kali sampai, ada yang terhapus dari wajah lelaki tua itu.' },
    { inner: 'Dan entah dari mana tanganku tahu harus apa: mengangkat lengan ketika ia menerjang, mendorong ketika ia lengah.' },
  ],
  hintKeys: 'A D geser. Tahan K tangkis. J dorong. Jangan biarkan ia lewat.',
  hintTouch: 'Tahan Tangkis saat ia menerjang. Dorong saat ia lengah. Jaga Pak Pos.',
  tell: 'Ia selalu menekuk lututnya dulu sebelum melesat.',
  ready: 'Setiap kali lutut itu menekuk, aku sudah siap.',
  parry: 'Pas! Ia limbung.',
  combo: 'Dorong lagi!',
  passTell: 'Ia mundur. Ia mau melompatiku!',
  sprint: 'Ia melesat. Dorong sekarang, sebelum ia lewat!',
  caught: 'Kena di udara!',
  feint: 'Tipuan. Jangan turunkan lengan.',
  letters: 'Ia menendang amplop-amplop Pak Pos!',
  slow: 'Ia melambat.',
  memLost: ['Gang... gang apa...', 'Nomor... nomor berapa...', 'Saya... siapa, ya?'],
  barMe: 'Napas',
  barFoe: 'Pelari',
  barPos: 'Ingatan Pak Pos',
  push: 'Dorong',
  guard: 'Tangkis',
  lose: [
    { inner: 'Napasku habis. Aku terduduk di tanah.' },
    { inner: 'Pak Pos masih berdiri di sana, memutar badan, mencari rumahnya. Aku bangkit lagi.' },
  ],
  loseMem: [
    { inner: 'Pak Pos berdiri diam, amplop merah muda di tangannya, menatap sawah seperti menatap tempat yang belum pernah ia datangi.' },
    { inner: 'Tidak. Belum. Aku bangkit lagi, dan berdiri di antara mereka.' },
  ],
  // Alur: Pelari melambat, menunduk, tangan di lutut. win dibaca. Lalu cutscene: layar bergaris hitam atas bawah,
  //   suara angin hilang, kamera mendekat. Pak Pos berjalan melewati protagonis ke depan pelari, dua-duanya menunduk
  //   (cine1). Pak Pos menyebut nomornya (cine2), garis start kapur muncul di jalan, pelari mengangkat kepala.
  //   Pak Pos mengaku (cine3), menegakkan badan, menunjuk papan KOTA 12 KM (cine4). Bunyi pistol start, layar
  //   berkilat. Pelari melesat ke arah kota dan memudar sambil berlari; nomor dada melayang turun ke jalan. bib dibaca.
  win: [
    { inner: 'Aku tidak tahu berapa lama. Sampai akhirnya ia melambat. Napasnya, atau sesuatu yang seperti napas, makin pendek.' },
    { inner: 'Ia berhenti di depanku, menunduk, tangan di lutut, persis seperti Pak Pos tadi.' },
  ],
  cine1: [
    { inner: 'Angin berhenti. Sawah berhenti berdesir. Rasanya seluruh kampung menahan napas.', slow: true },
    { inner: 'Lalu ada langkah di belakangku. Pak Pos berjalan melewatiku, pelan, seperti orang yang berjalan ke garis start.' },
  ],
  cine2: [
    { inner: 'Dua-duanya menunduk, tangan di lutut, napas putus-putus, seperti bayangan di cermin yang salah umur.' },
    { who: 'Pak Pos', text: 'Dua tujuh.', slow: true },
    { who: 'Pak Pos', text: 'Nomor dua tujuh.' },
  ],
  cine3: [
    { inner: 'Pelari itu mengangkat kepala.' },
    { who: 'Pak Pos', text: 'Lomba lari ke kota. Aku udah daftar. Seminggu sebelumnya lututku kena.' },
    { who: 'Pak Pos', text: 'Terus aku jadi tukang pos. Tiap pagi aku lari keliling, biar kamu nggak nyusul.' },
    { who: 'Pak Pos', text: 'Tapi aku nggak pernah nengok kamu.', slow: true },
  ],
  cine4: [
    { inner: 'Ia menegakkan badannya. Pelan, seperti lututnya masih ingat.' },
    { who: 'Pak Pos', text: 'Kamu cepet. Aku tahu. Maaf ya, dulu nggak jadi aku ajak.' },
    { inner: 'Pelari itu ikut menegakkan badan. Untuk pertama kalinya sejak muncul di jembatan, ia tidak berlari.' },
    { who: 'Pak Pos', text: 'Kamu dari tadi cuma pengin aku nengok, ya.' },
    { inner: 'Pak Pos menunjuk ke ujung jalan, ke papan kecil bertuliskan KOTA 12 KM.' },
    { who: 'Pak Pos', text: 'Sana. Lari.', slow: true },
  ],
  bib: [
    { inner: 'Entah dari mana terdengar bunyi pistol start. Satu kali, kering, dari dua puluh tahun lalu.' },
    { inner: 'Pelari itu melesat ke arah kota. Dan sambil berlari ia mengecil, dan memudar, seperti foto yang dicuci terlalu lama.' },
    { inner: 'Yang tersisa hanya selembar kain putih yang melayang turun ke tengah jalan. Nomor dada. 27.', slow: true },
  ],
  // Alur: Pak Pos berjalan ke nomor dada, memungutnya (nomor hilang dari tanah). after dibaca.
  after: [
    { inner: 'Pak Pos memungutnya. Lama ia memandanginya.' },
    { who: 'Pak Pos', text: 'Lho. Aku dulu cepet, ya.' },
    { inner: 'Lalu aku melihat semuanya kembali ke wajahnya, satu per satu, seperti orang yang pulang ke rumahnya sendiri dan menyalakan lampunya.' },
    { inner: 'Ia tertawa, tawa yang berasal dari perut, dan menyematkan nomor itu di tas suratnya.' },
    { who: 'Pak Pos', text: 'Rumahku di Gang Seng, nomor sebelas. Ya ampun. Kok bisa lupa.' },
    { who: 'Pak Pos', text: 'Makasih, Nak. Kamu cepet juga.' },
    { who: 'Aku', text: 'Pak, yang tadi itu apa?' },
    { who: 'Pak Pos', text: 'Yang tadi?' },
    { inner: 'Pak Pos membetulkan tas suratnya, seperti aku menanyakan cuaca.' },
    { who: 'Pak Pos', text: 'Yang hampir. Biasa itu, Nak. Tiap orang sini kadang punya.' },
    { who: 'Pak Pos', text: 'Biasanya saya ajak lari tiap pagi, keliling antar surat. Dia anteng, nggak nyusul.' },
    { who: 'Pak Pos', text: 'Hari ini saya ngos-ngosan ngejar surat. Ya dia nyusul.' },
    { inner: 'Ia menepuk nomor dada di tasnya.' },
    { who: 'Pak Pos', text: 'Kalo nggak diurus, bikin lupa.' },
    { who: 'Aku', text: 'Bapak tadi lupa semuanya.' },
    { who: 'Pak Pos', text: 'Ya itu. Dia nggak niat nyakitin. Tapi kalo dia nyampe duluan, dia yang jadi saya.' },
    { who: 'Pak Pos', text: 'Makanya harus ditengok. Saya aja yang telat dua puluh tahun.' },
    { who: 'Pak Pos', text: 'Jarang yang sampe harus didorong kayak tadi. Kamu kok bisa, Nak?' },
    { inner: 'Aku tidak tahu jawabannya. Tanganku tahu. Aku tidak.' },
    { inner: 'Pak Pos mengangkat amplop merah muda itu, membaca alamatnya sekali lagi, lalu tertawa sampai terbatuk.' },
    { who: 'Pak Pos', text: 'Gang Seng nomor sebelas. Saya anter dulu, Nak. Ke rumah saya sendiri.' },
  ],
  face: [
    { inner: 'Aku memikirkan wajah pelari itu. Wajah Pak Pos, tapi berhenti di umur waktu ia tidak jadi ikut lomba.' },
    { inner: 'Bajunya baju lomba yang tidak pernah ia datangi.', slow: true },
    { inner: 'Lalu, tanpa kumau, aku memikirkan set pena yang masih terbungkus plastik di meja kamarku.', slow: true },
  ],

  // ===== ADEGAN 7. PULANG SAAT SENJA =====
  // Alur: pemain bebas berjalan ke kiri, kembali ke kampung. Pak Pos berjalan di sampingnya. Langit berubah
  //   jingga lalu ungu selama berjalan. Di rumah kayu terakhir walk dibaca; lampu menyala satu per satu (lamps).
  walk: [
    { inner: 'Kami berjalan pulang berdua. Matahari sudah tenggelam di belakang menara.' },
    { who: 'Pak Pos', text: 'Besok pagi saya tetap lari keliling. Pelan-pelan aja.' },
    { inner: 'Ia menepuk nomor dada di tas suratnya.' },
    { who: 'Pak Pos', text: 'Dulu dia yang lari. Sekarang saya. Sama-sama lari, kan.' },
    { inner: 'Ia tertawa lagi, lebih pelan.' },
  ],
  lamps: [{ inner: 'Lampu teras menyala sendiri. Lalu lampu di warung. Lalu satu per satu jendela di sepanjang jalan, kuning, seperti kampung itu menghitung warganya.' }],
  // Alur: Upik membereskan krayon di depan tembok (panah "Sapa", pilihan). upikEve dibaca.
  upikEve: [
    { inner: 'Upik sedang memasukkan krayon-krayonnya ke kaleng biskuit, satu per satu, menurut warna.' },
    { who: 'Upik', text: 'Kakak tadi lari-lari sama Pak Pos.' },
    { who: 'Aku', text: 'Upik liat?' },
    { who: 'Upik', text: 'Upik kan liat yang kelihatan.' },
    { inner: 'Ia menutup kalengnya.' },
    { who: 'Upik', text: 'Besok Upik gambar.' },
  ],
  // Alur: di depan warung Pak Pos pamit, lalu berjalan ke mulut gang dan menghilang. bye dibaca.
  bye: [
    { inner: 'Pak Pos berhenti, mengangkat amplop merah muda itu ke arahku seperti orang bersulang.' },
    { who: 'Pak Pos', text: 'Kalo ada surat buat kamu, nanti aku anter, Nak.' },
    { inner: 'Aku tidak tahu siapa yang mau mengirimiku surat. Tapi kalimat itu terasa hangat.' },
  ],
  // Alur: kentongan dari pos ronda, tujuh kali. Pak Ronda datang membawa senter, mampir ke warung (ronda2).
  kentongan: 'Tok. Tok. Tok. Tok. Tok. Tok. Tok.',
  ronda2: [
    { who: 'Pak Ronda', text: 'Malam, Nek. Udah sarapan?' },
    { who: 'Nek Sumi', text: 'Udah gelap, Pak.' },
    { who: 'Pak Ronda', text: 'Lha, jam tujuh.' },
    { who: 'Pak Ronda', text: 'Kopi, Nek. Sarapan dulu sebelum ronda.' },
    { who: 'Nek Sumi', text: 'Dari tadi pagi juga jam tujuh.' },
    { inner: 'Tapi ia menuang kopinya juga.' },
  ],
  // Alur: Nek Sumi menaruh teh dan sarung di meja (tea). Lalu pemain bebas: periksa kursi biru, elus kucing,
  //   sapa Pak Ronda. Tidur di bangku kapan saja (panah "Tidur").
  tea: [
    { inner: 'Nek Sumi menaruh segelas teh panas di depanku, lalu sebuah sarung kotak-kotak yang dilipat rapi.' },
    { who: 'Nek Sumi', text: 'Nginep sini aja. Bangkunya kuat. Kucingnya nggak gigit.' },
    { inner: 'Aku tidak bertanya bagaimana ia tahu aku tidak punya tempat menginap.' },
  ],
  chairNight: [{ inner: 'Piring di depan kursi biru sudah ditutup tudung saji. Masih ada yang ditunggu.' }],
  cat: [{ inner: 'Kucing itu mendengkur di bawah tanganku. Ia tidak peduli jam berapa.' }],
  rondaTalk: [
    { who: 'Pak Ronda', text: 'Udah sarapan, Nak?' },
    { who: 'Aku', text: 'Udah malem, Pak.' },
    { inner: 'Ia mengangkat pergelangan tangannya. Pukul tujuh.' },
    { who: 'Pak Ronda', text: 'Lha, baru jam tujuh. Masih sore.' },
    { who: 'Pak Ronda', text: 'Tidur aja, Nak. Saya yang jaga.' },
  ],
  sleepNotYet: [{ inner: 'Belum ngantuk. Nek Sumi masih sibuk di balik etalase.' }],

  // ===== ADEGAN 8. MALAM PERTAMA =====
  // Alur: protagonis berbaring di bangku dengan sarung. Lampu warung redup. Pak Ronda sudah pergi berkeliling.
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
  labelTake: 'Ambil',
  labelSleep: 'Tidur',
  labelLook: 'Lihat',
  labelPet: 'Elus',
  notYet: [{ inner: 'Di sini jalan berubah jadi tanah. Aku belum mau ke mana-mana.' }],
  notNow: [{ inner: 'Perutku bunyi. Kata semua orang, ini jam sarapan.' }],
  notThere: [{ inner: 'Sudah gelap. Warung Nek Sumi ke arah sana.' }],
};
