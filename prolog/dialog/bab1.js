// DIALOG BAB 1. PADANG GANTUNG
// File ini yang dibaca game untuk semua dialog Bab 1. Edit kalimatnya di sini, simpan, lalu muat ulang halaman.
//
// Cara menulis satu baris:
//   { who: 'Bang Simpul', text: 'Kalimat yang diucapkan.' }   ucapan tokoh. Nama tokoh: 'Aku', 'Bang Simpul', 'Penjual singkong'.
//                                                              'Aku' otomatis diganti nama yang diketik pemain.
//   { inner: 'Kalimat dalam hati.' }                           narasi atau batin protagonis (tampil lebih redup, tanpa nama).
//   slow: true                                                 baris diketik lebih pelan, untuk momen yang hening.
//   {nama}                                                     diganti nama pemain, contoh: { who: 'Aku', text: '{nama}.' }
//
// Aturan supaya game tidak rusak:
//   1. Jangan ganti nama kunci di depan titik dua (eyes1, wake, call, dan seterusnya): game memanggil dialog lewat nama itu.
//      Isi di dalam [ ] boleh ditambah, dikurangi, atau ditulis ulang sesukamu, asal tiap baris diakhiri koma.
//   2. Kalimat ditulis di antara tanda petik satu ' '. Kalau kalimatnya butuh petik satu, tulis \' (contoh: 'Jum\'at').
//   3. Kunci yang isinya teks biasa, bukan daftar (lowerHint, lowerHintTouch, payHint, payHintTouch, payWind, paySlip),
//      tetap satu kalimat pendek.
//   4. Hindari tanda pisah panjang, pakai koma, titik, atau titik dua.
//
// Komentar "Alur" di atas tiap kelompok menjelaskan kapan dialog itu muncul dan apa yang terjadi di antaranya
// (gerak kamera, puzzle, suara). Komentar tidak dibaca game, jadi aman diubah atau dihapus.
// Versi buku dari bab ini ada di story/buku/01_bagian_satu.md.

export default {
  // ===== ADEGAN 1. BUKA MATA (cutscene POV, pemain tidak bisa bergerak) =====
  // Alur: layar merah gelap (cahaya tembus kelopak), mata membuka sedikit, silau.
  //   eyes1 muncul saat celah mata pertama. Lalu mata terpejam, berkedip dua kali sampai fokus.
  //   eyes2 muncul setelah mata terbuka penuh, yang terlihat hanya langit cerah dan matahari.
  eyes1: [{ inner: 'Terang.', slow: true }, { inner: 'Terlalu terang.' }],
  eyes2: [
    { inner: 'Inikah neraka?' },
    { inner: 'Langit. Birunya terang sekali.' },
    { inner: 'Dan matahari. Bulat, hangat, tidak menyilaukan lagi, seperti sedang menunggu aku bangun.' },
    { inner: 'Aku tidak ingat kapan terakhir aku melihat langit selebar ini.', slow: true },
  ],
  // ===== ADEGAN 2. BANGUN DI PADANG =====
  // Alur: layar memudar ke tampilan samping, protagonis berbaring di rumput.
  //   wake dibaca sambil berbaring. Lalu protagonis duduk, sit dibaca.
  wake: [
    { inner: 'Rumputnya basah dan bau matahari.', slow: true },
    { inner: 'Itu hal pertama yang kusadari: bahwa rumput bisa bau matahari, dan bahwa aku berbaring di atasnya, dengan langit yang terlalu biru di atasku.' },
    { inner: 'Hal kedua: di langit itu ada pulau.' },
    { inner: 'Bukan awan. Gumpalan tanah, lengkap dengan rumput dan pohon, melayang seperti balon.' },
    { inner: 'Dan dari bawah setiap pulau menjuntai tali, turun ke tanah, terikat di tiang jemuran?' },
    { inner: 'Di beberapa pulau malah ada jemuran baju yang berkibar: kaus, sarung, entah milik siapa.' },
  ],
  sit: [{ inner: 'Aku duduk. Badanku tidak sakit. Itu yang paling aneh.' }],
  // Alur: pulau Si Gendut menyentak, kamera bergeser ke arah Bang Simpul supaya ia kelihatan.
  //   call dibaca, lalu kamera kembali ke protagonis.
  //   Pemain bebas jalan. Panah kuning muncul di tiang Si Gendut ("Pegang tali").
  call: [
    { who: 'Bang Simpul', text: 'Selamat pagi!' },
    { inner: 'Seorang laki-laki berdiri di dekat tiang terdekat, menarik tali dengan dua tangan. Badannya kurus tapi lengannya seperti akar pohon.' },
    { who: 'Aku', text: 'Maaf?' },
    { who: 'Bang Simpul', text: 'Tali nomor tiga dari tadi rewel. Sini, pegangin.' },
  ],
  // ===== ADEGAN 3. TALI NOMOR TIGA DAN PUZZLE SIMPUL =====
  // Alur: pemain menekan E di tiang Si Gendut.
  //   hold, lalu Si Gendut menyentak, lalu names, lalu tieIntro.
  //   Lalu PUZZLE SIMPUL (lilitan depan belakang, lalu tarik). Setelah selesai: tie, remember, chores.
  //   Lalu panah muncul di tiang Mbak Lurus dan Pak Bandel ("Kencangkan").
  hold: [
    { inner: 'Aku tidak tahu kenapa aku nurut. Mungkin karena enam tahun di minimarket mengajariku bahwa kalau orang menyuruh dengan yakin, lebih cepat dituruti daripada ditanya.' },
    { inner: 'Aku memegang tali itu. Pulau di atas kami bergoyang, menyentak, seperti kucing yang tidak mau dimandikan.' },
  ],
  names: [
    { who: 'Bang Simpul', text: 'Nah. Diem, Si Gendut. Diem.' },
    { who: 'Aku', text: 'Pulaunya punya nama?' },
    { who: 'Bang Simpul', text: 'Semuanya punya nama. Itu Si Gendut, itu Mbak Lurus, yang di sana Pak Bandel, dia paling susah.' },
    { who: 'Bang Simpul', text: 'Aku Simpul. Orang-orang manggil Bang Simpul. Kamu?' },
    { who: 'Aku', text: '{nama}.' },
    { inner: 'Ia mengangguk.' },
    { who: 'Bang Simpul', text: 'Iket. Ke tiang.' },
  ],
  tieIntro: [{ inner: 'Aku melilitkannya. Tanganku tahu urutannya lebih dulu dari kepalaku: depan tiang, belakang tiang, depan lagi, selang seling seperti anyaman tikar.' }],
  tie: [{ inner: 'Satu lilitan, satu lipatan, ditarik dari bawah.' }],
  remember: [
    { inner: 'Bang Simpul menatap ikatan itu, lalu menatapku.' },
    { who: 'Bang Simpul', text: 'Anak pintar.' },
    { who: 'Aku', text: 'Eh?' },
    { inner: 'Ia membuka mulut, lalu menutupnya lagi. Keningnya berkerut, seperti orang yang mencari kacamata yang sedang ia pakai.' },
    { who: 'Bang Simpul', text: '...' },
  ],
  chores: [
    { who: 'Bang Simpul', text: 'Mbak Lurus sama Pak Bandel juga kendor. Kencengin.' },
  ],
  // Alur: pemain mengencangkan Mbak Lurus (puzzle simpul), lalu lurus dibaca.
  //   Pak Bandel: bandel baris pertama, puzzle simpul (lebih susah), bandel baris kedua, lalu bandel2.
  //   Urutan dua tiang ini bebas. Setelah keduanya selesai: joy.
  lurus: [{ inner: 'Mbak Lurus diam saja ditarik. Satu tarikan, dan talinya kencang.' }],
  bandel: [{ inner: 'Pak Bandel terus mencoba kabur ke arah timur.' }, { who: 'Aku', text: 'Diem, Pak Bandel.' }],
  bandel2: [{ inner: 'Ia menyentak sekali lagi, lalu diam. Kencang.' }],
  joy: [
    { inner: 'Sepanjang pagi aku membantunya. Ternyata pekerjaan itu menyenangkan dengan cara yang sulit dijelaskan: ada tali yang kendur, kau tarik, lalu ia kencang. Selesai.' },
    { inner: 'Tidak ada yang menunggu di baliknya.' },
  ],
  // ===== ADEGAN 4. SURAT NYASAR =====
  // Alur: amplop terbang dan menempel di dada protagonis, letter dibaca.
  //   Kamera bergeser ke kucing di tiang nomor empat, cat dibaca, kamera kembali.
  //   letterRead dibaca, amplop dilepas dan terbang pergi, laugh dibaca, lalu noon.
  //   Panah muncul di atas kepala penjual singkong ("Beli singkong").
  letter: [
    { inner: 'Selembar amplop terbang terbawa angin, berbelok tajam, menukik, dan menempel di wajahku.' },
    { inner: 'Untuk: Pak Haji.' },
    { who: 'Bang Simpul', text: 'Itu surat. Dianter angin. Angin di sini nggak bisa baca, jadi sering nyasar.' },
    { who: 'Aku', text: 'Pak Haji siapa?' },
    { inner: 'Ia menunjuk dengan dagunya.' },
  ],
  cat: [
    { inner: 'Di bawah tiang jemuran nomor empat, seekor kucing belang tidur dengan perut ke atas.' },
    { who: 'Aku', text: 'Pak Haji? Kucing? Kucing dapat surat?' },
    { who: 'Bang Simpul', text: 'Kenapa nggak? Kalau nyasar ke kamu, kamu boleh baca. Asal dibales.' },
  ],
  letterRead: [
    { inner: 'Aku membukanya. Isinya satu kalimat, ditulis dengan huruf yang besar-besar: Ikan asinnya jangan diambil lagi.' },
    { inner: 'Aku menulis balasan di baliknya "Maaf, nanti tidak lagi. Salam, Pak Haji." lalu melepaskannya ke angin.' },
  ],
  laugh: [
    { inner: 'Amplop itu melayang, ragu-ragu, lalu terbang ke arah yang benar.' },
    { inner: 'Untuk pertama kali sejak entah kapan, aku hampir tertawa.' },
  ],
  noon: [{ who: 'Bang Simpul', text: 'Udah siang. Makan dulu.' }],
  // ===== ADEGAN 5. PENJUAL SINGKONG DAN MAKAN SIANG =====
  // Alur: pemain menekan E di dekat penjual. Kamera ke gerobak, cart lalu seller dibaca.
  //   Bang Simpul berjalan mendekat, two dibaca (bunyi bayar). Tikar muncul, panah "Duduk".
  cart: [
    { inner: 'Gerobak singkong itu mangkal di bawah Si Gendut: gerobak kayu beroda sepeda, beratap terpal biru, dengan dandang aluminium yang tidak berhenti mengepul.' },
    { inner: 'Penjualnya seorang ibu yang mengipasi tungku dengan kipas bambu.' },
  ],
  seller: [
    { who: 'Penjual singkong', text: 'Baru, ya?' },
    { who: 'Aku', text: 'Kelihatan, Bu?' },
    { who: 'Penjual singkong', text: 'Kelihatan. Yang baru biasanya laper. Yang lama biasanya lupa laper.' },
    { inner: 'Ia menyendok singkong ke selembar daun pisang. Uapnya naik, wangi, manis.' },
    { who: 'Aku', text: 'Ibu udah lama jualan di sini?' },
    { inner: 'Kipasnya berhenti, sebentar saja.' },
    { who: 'Penjual singkong', text: 'Dari dulu. Singkongnya juga dari dulu. Tiap sore dandangnya kosong, tiap pagi penuh lagi.' },
    { who: 'Aku', text: 'Siapa yang ngisi, Bu?' },
    { inner: 'Ia menatapku, lalu menatap dandangnya, seolah pertanyaan itu belum pernah lewat di kepalanya.' },
    { who: 'Penjual singkong', text: 'Ya dandangnya.' },
  ],
  two: [{ who: 'Bang Simpul', text: 'Pesan Dua ya, Bu.' }],
  // Alur: pemain duduk di tikar, Bang Simpul ikut duduk.
  //   pay (bunyi kancing), buttons, ask, nothing. Lalu Bang Simpul bersenandung (suara), hum dibaca.
  //   Waktu berjalan pelan ke sore, keduanya berdiri dan berjalan ke tiang Si Gendut.
  pay: [{ inner: 'Siangnya kami makan singkong rebus di bawah Si Gendut. Bang Simpul membayar penjualnya dengan tiga kancing baju.' }],
  buttons: [{ who: 'Bang Simpul', text: 'Kancing jas lebih mahal. Kancing celana jeans, wah, itu bisa buat beli kambing.' }],
  ask: [
    { inner: 'Aku cukup lama berbincang santai dengan Bang Simpul. Setelah itu aku bertanya, pertanyaan yang selalu kutanyakan pada orang yang baru kukenal:' },
    { who: 'Aku', text: 'Maaf diluar topik, selama hidup Abang, Abang ada hal yang... disesalin?' },
    { inner: 'Bang Simpul mengunyah lama.' },
  ],
  nothing: [
    { who: 'Bang Simpul', text: 'Aku?' },
    { who: 'Bang Simpul', text: 'Nggak ada yang nyangkut di aku. Hidupku ya ini. Megangin pulau.' },
  ],
  hum: [
    { inner: 'Lalu ia mulai bersenandung. Lagunya aneh, nadanya naik-turun seperti ombak.' },
    { inner: 'Aku tidak tahu lagu itu. Ia sepertinya tidak sadar sedang menyanyikannya.' },
    { inner: 'Di padang yang tidak punya laut.', slow: true },
  ],
  // ===== ADEGAN 6. SENJA PERTAMA =====
  // Alur: duskComes, langit berubah, everyone. Semua orang diam menghadap ke kanan,
  //   kamera menyusuri padang ke ujung kanan, sketsa garis tipis di tepi langit, hening sebentar.
  //   Kamera kembali, what dibaca.
  duskComes: [{ inner: 'Lalu senja datang.', slow: true }],
  everyone: [{ inner: 'Langit mendadak menjadi warna jeruk, lalu warna kunyit, lalu warna yang tidak ada namanya. Dan semua orang berhenti.' }],
  what: [
    { inner: 'Lalu selesai. Semua meneruskan apa yang tadi mereka kerjakan, seolah tidak ada yang terjadi.' },
    { who: 'Aku', text: 'Itu tadi apa?' },
    { who: 'Bang Simpul', text: 'Apa?' },
    { who: 'Aku', text: 'Semua orang berhenti. Liat ke sana.' },
    { inner: 'Bang Simpul menatapku seperti aku bertanya kenapa air basah.' },
    { who: 'Bang Simpul', text: 'Udah jamnya.' },
  ],
  // ===== ADEGAN 7. SORE KE MALAM =====
  // Alur: langit makin ungu, purple. Penjual menutup dandang dan melipat terpal, pack.
  //   Penjual mendorong gerobak lewat di belakang semua tokoh, berhenti sebentar: bye.
  //   Ia lanjut pergi, begitu hilang dari layar langsung bed (sambil langit makin gelap).
  //   Kamera melihat Mbak Lurus, lalu kembali. Protagonis dan Bang Simpul berjalan ke tiang Mbak Lurus.
  //   Bunyi korek, lampu teplok menyala di palang tiang: lamp.
  //   Panah di tiang Mbak Lurus ("Tarik tali").
  purple: [{ inner: 'Langit pelan-pelan meredup.' }],
  pack: [{ inner: 'Penjual singkong menutup dandangnya, melipat terpal, dan mendorong gerobaknya pulang. Roda sepedanya berderit di jalan tanah.' }],
  bye: [{ who: 'Penjual singkong', text: 'Besok lagi, ya. Kalau dandangnya mau.' }],
  bed: [
    { inner: 'Bang Simpul menggulung sisa tali di bahunya dan menunjuk ke atas, ke Mbak Lurus.' },
    { who: 'Bang Simpul', text: 'Kamu tidur di situ. Paling tenang dia. Nggak pernah ngigo.' },
    { who: 'Aku', text: 'Di atas?' },
    { who: 'Bang Simpul', text: 'Di mana lagi? Di bawah banyak semut.' },
  ],
  lamp: [
    { inner: 'Di kaki tiang Mbak Lurus, Bang Simpul mengeluarkan lampu teplok kecil dari tasnya, menyalakannya dengan sebatang korek, lalu menggantungnya di ujung palang.' },
    { inner: 'Apinya kuning, kecil, bergoyang pelan, dan tiba-tiba padang terasa lebih sempit dan lebih ramah.' },
    { who: 'Bang Simpul', text: 'Biar Mbak Lurus nggak kaget kalau gelap.' },
  ],
  // Alur: pemain menekan E. lower dibaca, lalu MINI GAME menarik tali (tekan E berulang,
  //   lowerHint atau lowerHintTouch tampil di layar). Setelah pulau turun: lowered.
  //   Layar gelap sebentar, protagonis sudah berbaring di atas pulau: climb.
  //   Pulau naik lagi, langit jadi malam: rise, lalu bintang pertama: firstStar.
  lower: [{ inner: 'Ia mengendurkan simpul di tiang, dan kami menarik talinya bersama-sama, pelan, tangan di atas tangan.' }],
  lowerHint: 'Tekan E berulang untuk menarik',
  lowerHintTouch: 'Ketuk berulang untuk menarik',
  lowered: [{ inner: 'Mbak Lurus turun sedikit demi sedikit, seperti perahu yang ditarik ke dermaga, sampai akar-akar di bawahnya bisa kuraih dari palang tiang.' }, { who: 'Bang Simpul', text: 'Naik.' }],
  climb: [{ inner: 'Aku memanjat. Tiang, palang, akar, lalu rumput. Rumput di atas pulau itu lebih lembut dari kasur di kamarku.' }],
  rise: [{ inner: 'Bang Simpul menunggu dibawah.' }],
  firstStar: [{ inner: 'Bintang-bintang muncul tepat di atas kepala, seperti seseorang baru saja menyalakannya.' }],
  // ===== ADEGAN 8. MALAM DI ATAS MBAK LURUS (tanpa kontrol pemain) =====
  // Alur: night, lalu satu bintang bergeser: count. talk1.
  //   Kunang-kunang naik dari rumput ke dekat muka protagonis: firefly.
  //   talk2 (di tengahnya tali berderit), pulau bergoyang: sway, lalu nothingThought. Layar gelap.
  night: [
    { inner: 'Malam itu aku tidur di pulau kecil bernama Mbak Lurus, yang menurut Bang Simpul paling tenang. Langitnya penuh bintang yang terlalu dekat.' },
  ],
  count: [{ inner: 'Aku mencoba menghitungnya. Sampai dua puluh tiga, lalu satu bintang bergeser sedikit ke kiri, seperti orang yang membetulkan duduknya, dan aku harus mulai lagi dari satu.' }],
  talk1: [
    { inner: 'Dari bawah, dari kaki tiang, terdengar suara Bang Simpul.' },
    { who: 'Bang Simpul', text: 'Belum tidur?' },
    { who: 'Aku', text: 'Bintangnya kedeketan, Bang.' },
    { who: 'Bang Simpul', text: 'Ya namanya juga di atas.' },
    { who: 'Bang Simpul', text: 'Jangan ditunjuk-tunjuk. Nanti pada ge-er.' },
    { inner: 'Aku menurunkan tanganku. Aku bahkan tidak sadar sedang menunjuk.' },
  ],
  firefly: [{ inner: 'Seekor kunang-kunang naik dari rumput, lewat di depan mukaku, lalu terus naik, seperti mau ikut jadi bintang.' }],
  talk2: [
    { who: 'Aku', text: 'Bang.' },
    { who: 'Bang Simpul', text: 'Hm.' },
    { who: 'Aku', text: 'Besok aku ngapain?' },
    { inner: 'Lama tidak ada jawaban. Kukira ia sudah tidur. Talinya berderit sekali, pelan, waktu angin lewat.' },
    { who: 'Bang Simpul', text: 'Besok ya besok. Malem ya tidur.' },
  ],
  sway: [{ inner: 'Mbak Lurus bergoyang sedikit, ke kiri, ke kanan, seperti ayunan yang didorong angin, lalu diam.' }],
  nothingThought: [{ inner: 'Aku tidak memikirkan apa-apa. Bahkan tidak sadar sejak kapan pikiranku menjadi sesunyi ini.' }],
  // ===== ADEGAN 9. PAGI =====
  // Alur: layar terang lagi, Mbak Lurus diturunkan, protagonis sudah di rumput: morning.
  //   Lalu puzzle ulur tali (lihat di bawah). Setelah itu pemain bebas jalan ke kanan (ke desa, Bab 2).
  //   notYet dipakai kalau pemain mencoba pergi sebelum waktunya.
  morning: [{ inner: 'Paginya aku melompat turun ke rumput. Bang Simpul masih dibawah, lalu ia mengulur tali Mbak Lurus' }],
  // Alur: Bang Simpul minta dibantu, payAsk. Panah di tiang Mbak Lurus ("Ulur tali"). Pemain menekan E: payGrab,
  //   lalu PUZZLE ULUR TALI: tekan terus E (atau layar) untuk mengulur, lepas saat angin datang. Kalau tali
  //   ditahan saat angin bertiup terlalu lama, tali lolos (paySlip di layar) dan Bang Simpul menangkapnya.
  //   payHint, payHintTouch, payWind, paySlip tampil di panel puzzle (satu kalimat pendek, bukan daftar).
  //   Setelah pulau sampai di tempatnya: paySlipped (hanya kalau tali pernah lolos), lalu payDone.
  //   Lalu kamera ke desa: village, breakfast, perut berbunyi, laughs, sumi.
  payAsk: [
    { who: 'Bang Simpul', text: 'Bantu ulur.' },
    { who: 'Bang Simpul', text: 'Pelan. Kalau dilepas sekaligus, dia kaget, terus ngambek seharian.' },
  ],
  payGrab: [{ inner: 'Tali itu hidup di tanganku. Mbak Lurus ingin pulang ke tempatnya di atas sana, dan setiap kali angin lewat, tarikannya jadi dua kali lebih kuat.' }],
  payHint: 'Tekan terus E untuk mengulur',
  payHintTouch: 'Tekan terus layar untuk mengulur',
  payWind: 'Angin datang! Lepas dulu',
  paySlip: 'Lolos! Tunggu anginnya lewat',
  paySlipped: [{ inner: 'Sekali tali itu lolos sejengkal dan pulaunya tersentak, dan Bang Simpul menangkap tali di belakangku tanpa berkata apa-apa.' }],
  payDone: [
    { inner: 'Lalu Mbak Lurus sampai di tempatnya, dan talinya tegak lagi, tenang, seperti tidak pernah diganggu.' },
    { inner: 'Bang Simpul mengikat ujungnya ke tiang dengan satu simpul yang tidak sempat kulihat.' },
  ],
  village: [{ who: 'Bang Simpul', text: 'Ke Nek Sumi sana.' }, { inner: 'Ia menunjuk ke kanan, ke arah atap-atap rendah dan asap dapur di kejauhan.' }],
  breakfast: [{ who: 'Bang Simpul', text: 'Belum sarapan kan, mukamu.' }, { inner: 'Aku mau bilang aku tidak lapar.' }],
  laughs: [{ inner: 'Lalu perutku berbunyi, keras, dan Bang Simpul tertawa sampai Si Gendut ikut bergoyang.' }],
  sumi: [
    { who: 'Bang Simpul', text: 'Tuh kan. Udah, sana ke Nek Sumi.' },
    { who: 'Bang Simpul', text: 'Jangan singkong melulu. Kemarin siang singkong, lama-lama lidahmu ikut bosen.' },
  ],
  notYet: [{ who: 'Bang Simpul', text: 'Eh, mau ke mana? Talinya belum beres.' }],
};
