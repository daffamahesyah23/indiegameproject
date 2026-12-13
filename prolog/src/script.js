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
  chapter: 'Prolog',
  title: 'A Life Without Tomorrow',

  // ---- 0. the minimarket ---------------------------------------------------------------------------------------------
  feriOpen: [
    { who: 'Bang Feri', text: 'Maaf, ya.' },
    { who: 'Bang Feri', text: 'Pusat yang mutusin. Aku juga baru tahu kemarin.' },
    { who: 'Aku', text: 'Nggak apa-apa, Bang.' },
    { inner: 'Aku memang selalu bilang tidak apa-apa. Enam tahun kerja di sini membuatku pandai mengucapkannya.' },
  ],
  feri: [{ inner: 'Bang Feri melihatku dan tidak berkata apa-apa. Mungkin ia mengerti. Mungkin ia cuma capek.' }],
  rak: [
    { inner: 'Karena tidak tahu harus berbuat apa dengan tanganku, aku merapikan rak mi instan.' },
    { inner: 'Menghadapkan semua label ke depan. Mendorong yang di belakang ke barisan depan.' },
  ],
  rakDone: [{ inner: 'Rak yang besok tidak akan dibuka siapa-siapa.' }],
  rakAgain: [{ inner: 'Sudah rapi. Tidak ada yang akan melihatnya.' }],
  kertas: [
    { inner: 'TUTUP PERMANEN. MOHON MAAF ATAS KETIDAKNYAMANANNYA.' },
    { inner: 'Selotipnya sudah tidak lengket. Ujungnya terus melengkung ke dalam, seolah malu dibaca.' },
  ],
  minimarketBlocked: [{ inner: 'Rak dulu. Kebiasaan.' }],

  // ---- 1. the walk home (no dialogue: thoughts that pass) ---------------------------------------------------------
  counting: ['Uang sewa bulan depan.', 'Obat Bapak.', 'Biaya Nala daftar ulang, kalau ia diterima.', 'Kalau.', 'Angkanya tetap sama.'],

  // ---- 2. home ------------------------------------------------------------------------------------------------------
  ibu: [{ inner: 'Ibu tertidur di depan mesin jahit, kepalanya di atas lengan. Kain seragam sekolah orang masih terjepit di bawah jarum.' }],
  tudung: [
    { inner: 'Di bawah tudung saji: nasi, telur dadar, sedikit sambal.' },
    { inner: 'Ibu menyiapkannya tadi pagi, seperti setiap pagi. Seperti setiap pagi, aku berangkat tanpa menyentuhnya.' },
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
  kardusAgain: [{ inner: 'Ikatannya rapi. Aku masih tidak tahu dari mana.' }],
  homeBlocked: [{ inner: 'Aku belum mau masuk kamar.' }],

  // ---- 3. the bedroom -----------------------------------------------------------------------------------------------
  kamarIn: [{ inner: 'Kamarku muat untuk kasur, meja kecil, dan satu orang yang tidak bergerak terlalu banyak.' }],
  buku: [
    { inner: 'Di bawah kasur ada kardus lain. Di dalamnya buku sketsa, sampulnya berjamur di pojok.' },
    { inner: 'Dulu aku menggambar di situ setiap malam: tempat-tempat yang tidak ada. Kota di atas kura-kura. Tangga yang naik ke awan.' },
    { inner: 'Aku berhenti waktu umur tujuh belas. Sejak itu kardusnya tidak pernah kubuka.' },
    { inner: 'Nanti aja.' },
  ],
  bukuAgain: [{ inner: 'Nanti aja.' }],
  pena: [
    { inner: 'Di bawah tumpukan tagihan ada set pena gambar, masih terbungkus plastik.' },
    { inner: 'Hadiah ulang tahun dari Nala tahun lalu. "Iseng aja, Kak, lagi diskon," katanya. Padahal aku tahu harganya.' },
    { inner: 'Plastiknya masih utuh. Aku selalu bilang belum sempat.' },
  ],
  penaAgain: [{ inner: 'Dari Nala. Belum sempat.' }],
  gambar: [{ inner: 'Gambarku waktu kecil. Kota di atas kura-kura. Masih kutempel, entah kenapa.' }],
  jendela: [{ inner: 'Di luar, rumah-rumah orang. Lampunya satu-satu padam.' }],
  kamarBlocked: [{ inner: 'Aku tidak mau keluar lagi.' }],
  buzz: [{ inner: 'Ponselku bergetar.' }],

  // ---- the phone ----------------------------------------------------------------------------------------------------
  chatFrom: 'Nala',
  chatIn: ['KAK', 'KAK AKU KETERIMA!!!'],
  chatShot: 'PENGUMUMAN',
  chatAfterRead: [{ inner: 'Aku membacanya tiga kali. Dadaku seperti mau lega, tapi lupa caranya.' }],
  drafts: [
    { text: 'aku juga pengin', after: { inner: 'Aku menghapusnya.' } },
    { text: 'kak bangga banget', after: { inner: 'Itu benar. Tapi kalimat berikutnya yang mau keluar adalah "kak capek".' } },
    { text: 'kak capek', cut: 4, after: { inner: 'Itu tidak boleh dikirim ke anak delapan belas tahun yang baru diterima kuliah.' } },
  ],
  sent: 'selamat ya',
  typeHint: 'ketik',
  sendHint: 'kirim',

  // ---- in the dark ------------------------------------------------------------------------------------------------
  dark: [
    { inner: 'Aku duduk di lantai dan tidak menyalakan lampu.' },
    { inner: 'Enam tahun aku bekerja untuk hari ini. Untuk pesan berwarna hijau dengan nama Nala di dalamnya.' },
    { inner: 'Dan hari ini datang, dan ternyata di baliknya tidak ada apa-apa. Tidak ada hari yang kusiapkan untuk diriku sendiri.' },
    { inner: 'Aku selalu bilang nanti. Nanti kalau Nala lulus. Nanti kalau Bapak membaik. Nanti.' },
    { inner: 'Besok mau ngapain?', slow: true },
    { inner: 'Aku menunggu jawaban, seperti menunggu bus di halte yang sudah tidak dilewati trayek apa pun.' },
  ],
  // the night itself is told, never shown close (C43): these lines stand in for what the book says
  night: {
    up: 'Aku berdiri. Aku tidak ingat memutuskan apa-apa.',
    back: 'Aku kembali dan duduk di lantai, bersandar ke kasur.',
    flip: 'Aku membalik ponsel itu. Cahayanya masih merembes dari pinggir.',
    untold: 'Aku tidak mau menceritakan bagian berikutnya.',
    power: 'Listrik padam.',
    song: 'Lagu lama. Suaranya tipis dan pecah-pecah, seperti dari ruangan lain, dari tahun lain.',
    ceiling: 'Langit-langit kamar mulai luruh.',
    floor: 'Lantainya dingin.',
    answer: 'Aku ingin menjawab.',
  },
  thanks: 'Kak makasih ya. Buat semuanya.',
  call: '{nama}? {nama}!',
  outro: ['Lagunya masih terdengar.', 'Lalu, di bawah lagu itu, ada bunyi lain.', 'Angin.'],
  endTitle: 'Prolog selesai',
  endNext: 'Bab 1: Padang Gantung (belum dibuat)',
  endAgain: 'Main lagi',

  // ---- the menu -----------------------------------------------------------------------------------------------------
  menu: ['Lanjut', 'Lewati adegan sensitif', 'Ganti nama', 'Info bantuan', 'Mulai ulang'],
  menuSkipScene: 'Lewati adegan ini',
  on: 'ya', off: 'tidak',
  look: 'Periksa', act: 'E',
};

/** a line with the player's name in it */
export const named = (s, name) => s.replaceAll('{nama}', name);
