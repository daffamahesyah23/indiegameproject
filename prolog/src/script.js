// The prologue's words, taken from the book (story/buku/00_prolog.md) and cut down for the screen. A line is
// { who, text } (who: a speaker's name) or { inner: text } (the protagonist's own thought, drawn dimmer). `{nama}` is
// the name the player typed. No line names a medicine, an amount or where it came from (C43).

export const T = {
  // ---- before the game (C44, C41, C46) -----------------------------------------------------------------------------
  warnTitle: 'Peringatan konten',
  warn: 'Game ini membahas depresi, pikiran bunuh diri, dan percobaan bunuh diri (overdosis), termasuk satu adegan percobaan bunuh diri di akhir prolog. Temanya hadir sepanjang cerita.',
  skip: 'Lewati adegan sensitif',
  skipNote: 'Adegan itu diganti layar gelap dan suara saja. Bisa diubah kapan saja di menu (Esc).',
  help: 'Kalau kamu sedang merasa tidak aman, kamu tidak harus menghadapinya sendirian. Hubungi orang yang kamu percaya, atau layanan bantuan:',
  helpLines: ['Indonesia: SEJIWA, telepon 119 ekstensi 8', 'Negara lain: findahelpline.com'],
  helpDraft: 'Draf: nomor dan layanan diperiksa ulang sebelum rilis.',
  go: 'Lanjut',
  nameQ: 'Siapa namamu?',
  nameNote: 'Nama ini dipakai di cerita. Ketik, lalu Enter.',
  // the look, chosen in the prologue itself (the wardrobe's colours, nothing else: the hair's colour and the skin)
  lookQ: 'Seperti apa dirimu?', lookBody: 'Tubuh',
  lookFemale: 'Perempuan', lookMale: 'Laki-laki', lookNote: 'Panah untuk memilih, Enter untuk lanjut.',
  chapter: 'Prolog',
  title: 'A Life Without Tomorrow',

  // ---- 0. the minimarket ---------------------------------------------------------------------------------------------
  feriOpen: [
    { who: 'Bang Feri', text: 'Maaf, ya.' },
    { who: 'Bang Feri', text: 'Pusat yang mutusin. Aku juga baru tahu kemarin.' },
    { who: 'Aku', text: 'Nggak apa-apa, Bang.' },
    { inner: 'Aku memang selalu bilang tidak apa-apa. Aku selalu pandai mengucapkannya.' },
  ],
  feri: [{ inner: 'Bang Feri melihatku dan tidak berkata apa-apa. Mungkin ia mengerti. Mungkin ia cuma capek.' }],
  rak: [
    { inner: 'Karena tidak tahu harus berbuat apa dengan tanganku, aku merapikan rak mi instan.' },
    { inner: 'Menghadapkan semua label ke depan. Mendorong yang di belakang ke barisan depan.' },
  ],
  rakDone: [{ inner: 'Rak yang besok tidak akan dibuka siapa-siapa.' }],
  rakAgain: [{ inner: 'Sudah rapi. Tidak ada yang akan melihatnya.' }],
  kertas: [
    { inner: '"Tutup permanen. Mohon maaf atas ketidaknyamanannya."' },
    { inner: 'Selotipnya sudah tidak lengket. Ujungnya terus melengkung ke dalam, seolah malu dibaca.' },
  ],
  minimarketBlocked: [{ inner: 'Rapihkan rak dulu. Kebiasaan.' }],

  // ---- 1. the walk home (no dialogue: thoughts that pass) ---------------------------------------------------------
  counting: ['Uang sewa bulan depan.', 'Obat Bapak.', 'Biaya Nala daftar ulang, kalau ia diterima.', 'Aku sudah menabung untuk itu sih.', 'Bagaimana denganku?'],

  // ---- 2. home ------------------------------------------------------------------------------------------------------
  ibu: [{ inner: 'Ibu tertidur di depan mesin jahit, kepalanya di atas lengan. Kain seragam sekolah orang masih terjepit di bawah jarum.' }],
  tudung: [
    { inner: 'Di bawah tudung saji: sisa nasi, potongan telur dadar, sedikit sambal.' },
    { inner: 'Ibu menyiapkannya tadi pagi, seperti setiap pagi.' },
    { inner: 'Telurnya sudah dingin dan keras di pinggir.' },
  ],
  tudungClose: [{ inner: 'Aku menutup tudung saji itu lagi.' }],
  tudungAgain: [{ inner: 'Nanti saja.' }],
  bapak: [{ inner: 'Bapak batuk dua kali, lalu diam.' }],
  kardus: [
    { inner: 'Seragam minimarket kulipat dan kumasukkan ke kardus bekas air mineral.' },
    { inner: 'Kuikat dengan tali rafia. Satu lilitan, satu lipatan, ditarik dari bawah.' },
  ],
  kardusKnot: [
    { inner: 'Simpul yang tidak akan lepas walau kardusnya dibanting.' },
    { inner: 'Belajar dari mana, ya, ngiket begini?' },
    { inner: 'Aku tidak ingat. Tanganku yang ingat.' },
  ],
  kardusAgain: [{ inner: 'Ikatannya rapi.' }],
  homeBlocked: [{ inner: 'Aku belum mau masuk kamar.' }],

  // ---- 3. the bedroom -----------------------------------------------------------------------------------------------
  kamarIn: [{ inner: 'Kamarku muat untuk kasur, meja kecil, dan satu orang yang tidak bergerak terlalu banyak.' }],
  buku: [
    { inner: 'Di bawah kasur ada kardus lain. Di dalamnya buku sketsa, sampulnya berjamur.' },
    { inner: 'Dulu aku menggambar di situ setiap malam: tempat-tempat yang tidak ada. Kota di atas kura-kura. Tangga yang naik ke awan.' },
    { inner: 'Aku berhenti waktu umur tujuh belas. Sejak itu kardusnya tidak pernah kubuka.' },
    { inner: 'Nanti aja.' },
  ],
  bukuAgain: [{ inner: 'Nanti aja.' }],
  pena: [
    { inner: 'Di bawah tumpukan tagihan ada set pena gambar, masih terbungkus plastik.' },
    { inner: 'Hadiah ulang tahun dari Nala tahun lalu. "Iseng aja Kak, lagi diskon," katanya.' },
    { inner: 'Plastiknya masih utuh.' },
  ],
  penaAgain: [{ inner: 'Dari Nala.' }],
  gambar: [{ inner: 'Gambarku waktu kecil. Kota di atas kura-kura. Masih kutempel, entah kenapa.' }],
  jendela: [{ inner: 'Di luar, rumah-rumah orang. Lampunya satu-satu padam.' }],
  kamarBlocked: [{ inner: 'Nanti dulu.' }],
  buzz: [{ inner: 'Ponselku bergetar.' }],

  // ---- the phone ----------------------------------------------------------------------------------------------------
  chatFrom: 'Nala',
  chatIn: ['Kakak', 'KAKAK AKU KETERIMA!!!'],
  chatShot: 'Pengumuman',
  chatAfterRead: [{ inner: 'Aku membacanya tiga kali. Dadaku seperti mau lega, tapi lupa caranya.' }],
  drafts: [
    { text: 'aku juga pengen', after: { inner: 'Aku menghapusnya.' } },
    { text: 'aku', halt: true, after: { inner: 'Aku menghapusnya sebelum kalimat itu selesai.' } },
    { text: 'kakak senang', halt: true, after: { inner: 'Senang. Seharusnya memang itu yang kurasakan.' } },
  ],
  sent: 'selamat ya',
  typeHint: 'ketik',
  sendHint: 'kirim',

  // ---- in the dark ------------------------------------------------------------------------------------------------
  dark: [
    { inner: 'Aku duduk di lantai dan tidak menyalakan lampu.' },
    { inner: 'Enam tahun aku bekerja untuk hari ini. Untuk pesan berwarna hijau dengan nama Nala di dalamnya.' },
    { inner: 'Dan hari ini datang. Tapi setelah membaca pesannya, masih tidak ada hari yang kusiapkan untuk diriku sendiri.' },
    { inner: 'Aku selalu bilang nanti. Nanti kalau Nala lulus. Nanti kalau Bapak membaik. Nanti.' },
    { inner: 'Nanti itu kapan?', slow: true },
    { inner: 'Aku menunggu jawaban, seperti menunggu bus di halte yang sudah tidak dilewati trayek apa pun.' },
  ],
  // the night (C42, C43): more of it is shown now, at the user's word, and it is told in the protagonist's own voice;
  // still no medicine named, no amount, no close up of the act, no input, and the skip stays (C46)
  night: {
    up: 'Aku berdiri. Aku tidak ingat memutuskan apa-apa.',
    house: 'Rumah sudah gelap, kecuali bohlam di atas mesin jahit.',
    ibu: [
      { inner: 'Ibu masih tertidur di atas lengannya.' },
      { inner: 'Kalau aku membangunkannya sekarang, ia akan bertanya kenapa aku belum tidur.' },
      { inner: 'Dan aku akan bilang tidak apa-apa.' },
    ],
    drawer: [
      { inner: 'Bunyi lacinya lebih keras dari yang kukira. Ibu tidak bergerak.' },
      { inner: 'Tanganku meraba ke dalam laci sampai menemukan bungkusan-bungkusan kecil itu, lalu menggenggamnya.' },
      { inner: 'Aku menutup laci lagi, pelan-pelan.' },
    ],
    sorry: { who: 'Aku', text: 'Maaf, Bu.' },
    // Ibu's answer is none: she sleeps on (her face with the eyes shut, no mouth moving, no typing heard)
    sorryIbu: { who: 'Ibu', text: '*Tanpa Suara*', asleep: true },
    back: [
      { inner: 'Aku kembali dan duduk di lantai, bersandar ke kasur.' },
      { inner: 'Tanganku gemetar sampai permukaan airnya beriak.' },
    ],
    long: [
      { inner: 'Aku lama sekali duduk begitu.', slow: true },
      { inner: 'Aku tidak ingin mati.' },
      { inner: 'Aku cuma ingin semuanya berhenti.' },
      { inner: 'Aku lelah harus selalu menjawab bahwa semuanya baik-baik saja, hanya supaya tidak ada yang bertanya lagi.' },
      { inner: 'Aku ingin waktu berhenti. Satu malam saja, tanpa hari esok.', slow: true },
    ],
    flip: 'Aku membalik ponsel itu. Cahayanya masih merembes dari pinggir.',
    nala: [
      { inner: 'Maaf, Nala. Kamu tidak salah apa-apa.' },
      { inner: 'Kamu hanya tidak tahu betapa lama aku menunda hidupku sendiri, aku bahkan tidak tahu harus mulai dari mana.' },
    ],
    did: { inner: 'Aku melakukannya.', slow: true },
    after: [
      { inner: 'Tidak ada yang dramatis. Tidak ada musik.' },
      { inner: 'Cuma bunyi gelas yang diletakkan lagi di lantai, dan napasku sendiri, yang tiba-tiba terdengar terlalu keras.' },
    ],
    slump: { inner: 'Badanku merosot ke samping, pelan, sampai pipiku menyentuh lantai. Aku berbaring di situ.', slow: true },
    regret: [
      { inner: 'Aku takut.' },
      { inner: 'Aku pikir aku sudah tidak peduli dengan apa pun.' },
    ],
    call: [
      { inner: 'Aku mau memanggil Ibu. Mulutku terbuka.' },
      { inner: 'Suaranya tidak keluar.', slow: true },
    ],
    reach: 'Aku meraih ponsel. Tanganku menyenggol gelas.',
    far: 'Ponselnya terlalu jauh. Atau tanganku yang terlalu pendek malam itu.',
    power: 'Listrik padam.',
    song: 'Lagu lama. Suaranya tipis dan pecah-pecah, seperti dari ruangan lain, dari tahun lain.',
    ceiling: 'Langit-langit kamar mulai luruh.',
    floor: 'Jadi ini akhirnya.',
    answer: 'Aku ingin menjawab.',
  },
  // ---- Bab 1. Padang Gantung (from story/buku/01_bagian_satu.md) ----------------------------------------------------
  bab1: {
    eyes1: [{ inner: 'Terang.', slow: true }, { inner: 'Terlalu terang. Aku memejam lagi.' }],
    eyes2: [
      { inner: 'Aku mengerjap, sekali, dua kali, sampai terangnya mau diam.' },
      { inner: 'Langit. Biru yang bersih sekali, tanpa awan, seperti kaca yang baru dilap.' },
      { inner: 'Dan matahari. Bulat, hangat, tidak menyilaukan lagi, seperti sedang menunggu aku bangun.' },
      { inner: 'Aku tidak ingat kapan terakhir aku melihat langit selebar ini.', slow: true },
    ],
    wake: [
      { inner: 'Rumputnya basah dan bau matahari.', slow: true },
      { inner: 'Itu hal pertama yang kusadari: bahwa rumput bisa bau matahari, dan bahwa aku berbaring di atasnya, dengan langit yang terlalu biru di atasku.' },
      { inner: 'Hal kedua: di langit itu ada pulau.' },
      { inner: 'Bukan awan. Pulau. Gumpalan tanah sebesar rumah, lengkap dengan rumput dan satu-dua pohon pisang, melayang pelan seperti balon yang kebanyakan isi.' },
      { inner: 'Dan dari bawah setiap pulau menjuntai tali, turun ke tanah, terikat di tiang jemuran. Tiang jemuran biasa. Besi, cat hijau yang mengelupas, persis seperti di gang rumahku.' },
      { inner: 'Di beberapa pulau malah ada jemuran baju yang berkibar: kaus, sarung, entah milik siapa.' },
    ],
    sit: [{ inner: 'Aku duduk. Badanku tidak sakit. Itu yang paling aneh.' }],
    call: [
      { who: 'Bang Simpul', text: 'Kok baru balik?' },
      { inner: 'Seorang laki-laki berdiri di dekat tiang terdekat, menarik tali dengan dua tangan. Badannya kurus tapi lengannya seperti akar pohon.' },
      { who: 'Aku', text: 'Maaf?' },
      { who: 'Bang Simpul', text: 'Tali nomor tiga dari tadi rewel. Sini, pegangin.' },
    ],
    hold: [
      { inner: 'Aku tidak tahu kenapa aku menurut. Mungkin karena enam tahun di minimarket mengajariku bahwa kalau orang menyuruh dengan yakin, lebih cepat dituruti daripada ditanya.' },
      { inner: 'Aku memegang tali itu. Pulau di atas kami bergoyang, menyentak, seperti kambing yang tidak mau dimandikan.' },
    ],
    names: [
      { who: 'Bang Simpul', text: 'Nah. Diem, Si Gendut. Diem.' },
      { who: 'Aku', text: 'Pulaunya punya nama?' },
      { who: 'Bang Simpul', text: 'Semuanya punya nama. Itu Si Gendut, itu Mbak Lurus, yang di sana Pak Bandel, dia paling susah.' },
      { who: 'Bang Simpul', text: 'Aku Simpul. Orang-orang manggil Bang Simpul. Kamu?' },
      { who: 'Aku', text: '{nama}.' },
      { inner: 'Ia mengangguk seperti orang yang mendengar nama yang sudah lama ia tahu tapi lupa ejaannya.' },
      { who: 'Bang Simpul', text: 'Iket. Ke tiang.' },
    ],
    tieIntro: [{ inner: 'Aku melilitkannya. Tanganku tahu urutannya lebih dulu dari kepalaku: depan tiang, belakang tiang, depan lagi, selang seling seperti anyaman tikar.' }],
    tie: [{ inner: 'Satu lilitan, satu lipatan, ditarik dari bawah.' }],
    remember: [
      { inner: 'Bang Simpul menatap ikatan itu, lalu menatapku.' },
      { who: 'Bang Simpul', text: 'Tuh kan. Tanganmu inget.' },
      { who: 'Aku', text: 'Inget apa?' },
      { inner: 'Ia membuka mulut, lalu menutupnya lagi. Keningnya berkerut, seperti orang yang mencari kacamata yang sedang ia pakai.' },
      { who: 'Bang Simpul', text: 'Ya... inget.' },
    ],
    chores: [
      { who: 'Bang Simpul', text: 'Mbak Lurus sama Pak Bandel juga kendor. Kencengin.' },
    ],
    lurus: [{ inner: 'Mbak Lurus diam saja ditarik. Satu tarikan, dan talinya kencang.' }],
    bandel: [{ inner: 'Pak Bandel terus mencoba kabur ke arah timur.' }, { who: 'Aku', text: 'Diem, Pak Bandel.' }],
    bandel2: [{ inner: 'Ia menyentak sekali lagi, lalu diam. Kencang.' }],
    joy: [
      { inner: 'Sepanjang pagi aku membantunya. Ternyata pekerjaan itu menyenangkan dengan cara yang sulit dijelaskan: ada tali yang kendur, kau tarik, lalu ia kencang. Selesai.' },
      { inner: 'Tidak ada yang menunggu di baliknya.' },
    ],
    letter: [
      { inner: 'Selembar amplop terbang rendah di atas rumput, berbelok tajam, menukik, dan menempel di dadaku.' },
      { inner: 'Untuk: Pak Haji. Gang Jemuran Nomor 4.' },
      { who: 'Bang Simpul', text: 'Itu surat. Dianter angin. Angin di sini nggak bisa baca, jadi sering nyasar.' },
      { who: 'Aku', text: 'Pak Haji siapa?' },
      { inner: 'Ia menunjuk dengan dagunya.' },
    ],
    cat: [
      { inner: 'Di bawah tiang jemuran nomor empat, seekor kucing belang tidur dengan perut ke atas.' },
      { who: 'Aku', text: 'Kucing dapat surat?' },
      { who: 'Bang Simpul', text: 'Kenapa nggak? Kalau nyasar ke kamu, kamu boleh baca. Asal dibales.' },
    ],
    letterRead: [
      { inner: 'Aku membukanya. Isinya satu kalimat, ditulis dengan huruf yang besar-besar: Ikan asinnya jangan diambil lagi.' },
      { inner: 'Aku menulis balasan di baliknya, Maaf, nanti tidak lagi. Salam, Pak Haji, lalu melepaskannya ke angin.' },
    ],
    laugh: [
      { inner: 'Amplop itu melayang, ragu-ragu, lalu terbang ke arah yang benar.' },
      { inner: 'Untuk pertama kali sejak entah kapan, aku hampir tertawa.' },
    ],
    noon: [{ who: 'Bang Simpul', text: 'Udah siang. Makan dulu.' }],
    cart: [
      { inner: 'Gerobak singkong itu mangkal di bawah Si Gendut: gerobak kayu beroda sepeda, beratap terpal biru, dengan dandang aluminium yang tidak berhenti mengepul.' },
      { inner: 'Penjualnya seorang ibu yang mengipasi tungku dengan kipas bambu, tanpa berhenti, bahkan waktu bicara.' },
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
    two: [{ who: 'Bang Simpul', text: 'Dua, Bu. Yang satu buat anak baru ini.' }],
    pay: [{ inner: 'Siangnya kami makan singkong rebus di bawah Si Gendut. Bang Simpul membayar penjualnya dengan tiga kancing baju. Kancing kemeja, putih, yang biasa.' }],
    buttons: [{ who: 'Bang Simpul', text: 'Kancing jas lebih mahal. Kancing celana jeans, wah, itu buat beli kambing.' }],
    ask: [
      { inner: 'Aku bertanya, karena itu kebiasaanku, karena itu yang selalu kulakukan pada orang yang baru kukenal:' },
      { who: 'Aku', text: 'Abang ada yang... disesalin? Yang pengin dulu, tapi nggak jadi?' },
      { inner: 'Bang Simpul mengunyah lama.' },
    ],
    nothing: [
      { who: 'Bang Simpul', text: 'Aku?' },
      { who: 'Bang Simpul', text: 'Nggak ada yang nyangkut di aku. Hidupku ya ini. Megangin pulau.' },
    ],
    hum: [
      { inner: 'Lalu ia mulai bersenandung. Lagunya aneh, naik-turun seperti ombak, tentang tali dan pelabuhan dan bintang yang dipakai menunjuk jalan.' },
      { inner: 'Aku tidak tahu lagu itu. Ia sepertinya tidak sadar sedang menyanyikannya.' },
      { inner: 'Di padang yang tidak punya laut.', slow: true },
    ],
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
    purple: [{ inner: 'Langit pelan-pelan turun dari jeruk ke ungu, lalu ke biru tua yang dalam, seperti tinta yang tumpah di air.' }],
    pack: [{ inner: 'Penjual singkong menutup dandangnya, melipat terpal, dan mendorong gerobaknya pulang. Roda sepedanya berderit di jalan tanah.' }],
    bye: [{ who: 'Penjual singkong', text: 'Besok lagi, ya. Kalau dandangnya mau.' }],
    bed: [
      { inner: 'Bang Simpul menggulung sisa tali di bahunya dan menunjuk ke atas, ke Mbak Lurus.' },
      { who: 'Bang Simpul', text: 'Kamu tidur di situ. Paling tenang dia. Nggak pernah ngigo.' },
      { who: 'Aku', text: 'Di atas?' },
      { who: 'Bang Simpul', text: 'Di mana lagi? Di bawah banyak semut.' },
    ],
    lower: [{ inner: 'Ia mengendurkan simpul di tiang, dan kami menarik talinya bersama-sama, pelan, tangan di atas tangan.' }],
    lowerHint: 'Tekan E berulang untuk menarik',
    lowerHintTouch: 'Ketuk berulang untuk menarik',
    lowered: [{ inner: 'Mbak Lurus turun sedikit demi sedikit, seperti perahu yang ditarik ke dermaga, sampai akar-akar di bawahnya bisa kuraih dari palang tiang.' }, { who: 'Bang Simpul', text: 'Naik.' }],
    climb: [{ inner: 'Aku memanjat. Tiang, palang, akar, lalu rumput. Rumput di atas pulau itu lebih lembut dari kasur di kamarku.' }],
    rise: [{ inner: 'Bang Simpul mengulur talinya lagi. Mbak Lurus naik pelan, dan padang menjauh di bawahku.' }],
    firstStar: [{ inner: 'Bintang pertama muncul tepat di atas kepala, seperti seseorang baru saja menyalakannya.' }],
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
    nothingThought: [{ inner: 'Aku tidak memikirkan kamar. Aku tidak memikirkan apa-apa. Itu juga aneh.' }],
    morning: [{ inner: 'Paginya Bang Simpul menurunkan Mbak Lurus dengan tali, dan aku melompat turun ke rumput.' }],
    village: [{ who: 'Bang Simpul', text: 'Ke Nek Sumi sana.' }, { inner: 'Ia menunjuk ke kanan, ke arah atap-atap rendah dan asap dapur di kejauhan.' }],
    breakfast: [{ who: 'Bang Simpul', text: 'Belum sarapan kan, mukamu.' }, { inner: 'Aku mau bilang aku tidak lapar.' }],
    laughs: [{ inner: 'Lalu perutku berbunyi, keras, dan Bang Simpul tertawa sampai Si Gendut ikut bergoyang.' }],
    notYet: [{ who: 'Bang Simpul', text: 'Eh, mau ke mana? Talinya belum beres.' }],
  },
  thanks: 'Kakak makasih ya.',
  nightTime: '23.52',
  call: '{nama}? {nama}!',
  outro: ['Lagunya masih terdengar.', 'Lalu, di bawah lagu itu, ada bunyi lain.', 'Angin.'],
  endTitle: 'Bersambung',
  endNext: 'Bab 2: Kampung Jam Tujuh (belum dibuat)',
  endAgain: 'Main lagi',

  // ---- the menu -----------------------------------------------------------------------------------------------------
  menu: ['Lanjut', 'Lewati adegan sensitif', 'Ganti nama', 'Info bantuan', 'Mulai ulang'],
  menuSkipScene: 'Lewati adegan ini',
  on: 'ya', off: 'tidak',
  look: 'Periksa', act: 'E',
};

/** a line with the player's name in it */
export const named = (s, name) => s.replaceAll('{nama}', name);
