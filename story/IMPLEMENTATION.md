# PHASE 8: Implementation Docs (draft 1)

Bagian dari `story/STORY_BIBLE.md`. Ini kebutuhan produksi. **Kode belum disentuh**; semua di sini menunggu permintaan eksplisit user untuk mulai implementasi.

Aturan teknis yang tetap berlaku:
- Sprite karakter memakai atlas milik user (`assets/characters/`). Tidak pernah digambar ulang atau diubah; pixel tetap tajam, sampling nearest neighbor.
- Animasi di tick utuh 60 Hz (`playground/src/world/animator.js`).
- Tanpa tanda pisah panjang di semua teks game.

## 1. Bahasa teks game

Default Bahasa Indonesia (semua dialog di `MAIN_STORY.md` ditulis dalam bahasa Indonesia). Kalimat penutup versi Inggris dari draft user disimpan sebagai alternatif (P4).

## 2. Adegan per bab

| Bab | Lokasi | Lingkungan yang perlu dibangun | Preset (`playground/src/fx/settings.js`) | Interaksi |
|---|---|---|---|---|
| 0 | minimarket, jalan, rumah petak, kamar | interior kecil, jalan malam | `neutral`, `vintage` untuk kilasan; cutscene "Malam Itu" `neutral` lalu gelap total | periksa benda, UI chat, cutscene tanpa kontrol |
| 1 | Padang Gantung | padang, pulau melayang bertali, tiang jemuran | `natural`, `sunset` | menambat pulau, senja |
| 2 | Kampung Jam Tujuh | warung, jemuran, jam jam | `golden`, `sunset` | Duduk, combat |
| 3 | Alun-alun | lampion, panggung, lapak, hujan lokal | `night`, `rainy` | dialog |
| 4 | Alun-alun | sama | `rainy` | daftar tugas, Duduk, combat |
| 5 | Alun-alun, festival kecil | lampion menyala | `night` | combat berirama |
| 6 | Rumah Tumpuk | rumah bertumpuk, pintu antar ruang | `fantasy` | pintu tertukar, combat |
| 7 | Rumah Tumpuk tengah | kamar jahit | `fantasy` | combat teleport |
| 8 | puncak Rumah Tumpuk | kamar replika | `fantasy`, makin gelap | combat yang tidak bisa dimenangkan, Duduk otomatis |
| 9 | Tempat yang Belum Ditulis | lanskap sketsa, sosok sosok diam | `dream` | combat, pesan suara |
| 10 | sama, lalu Padang Gantung | sama | `dream` | combat, Duduk menggambar, pilihan, jalan ke kiri |
| 11a | kamar rumah sakit | ranjang, kursi samping, jendela tertutup | `neutral` | dialog singkat, kamera |
| 11b | kamar, dapur | kamar bab 0, pagi | `neutral` | jendela, chat, kardus, pena, sarapan |
| pasca kredit | Padang Gantung | senja | `sunset` | kamera saja |

Siklus hari di Antahberantah melewati semua preset (C10). Senja selalu memicu pola 4: semua NPC berhenti dan menghadap kanan.

## 3. Mekanik baru

**Duduk (C38)**
- Tombol S di dekat bangku, kursi, atau NPC yang mau ditemani.
- Animasi `sit` (baris sudah ada di bake wardrobe v7).
- Waktu berjalan cepat (preset bergeser), dialog NPC terbuka satu per satu.
- Tidak bisa gagal, tidak ada timer.

**Lelah (bab 4 dan 7)**
- Kecepatan jalan turun bertahap sesuai panjang daftar tugas. Pulih setelah Duduk.
- Tanpa animasi baru; cukup hold idle yang lebih panjang di antara langkah. Animator tetap tick utuh.

**Daftar tugas yang memanjang (bab 4)**
- Panel HUD yang menambah baris setiap kali protagonis menerima tugas. Duduk dengan Bu Ratmi menghapus semuanya.

**Pintu tertukar (bab 6 dan 7)**
- Setiap pintu menyimpan tujuan. Peta tujuan berubah setelah setiap combat di wilayah itu.

**UI chat (bab 0 dan 11)**
- Pemain menekan tombol untuk mengetik. Di bab 0 teks terhapus sendiri dan diganti; yang terkirim selalu "selamat ya". Di bab 11 teks tidak terhapus.

**Menggambar bersama (bab 10)**
- Satu garis sederhana digeser pemain di atas kertas. Tidak dinilai.

**Pilihan Tinggal / Pulang (bab 10, C35)**
- Tinggal: sekuens senja berulang tiga kali, saturasi turun tiap kali, suara samar "Kak?", lalu kembali ke pilihan. Tidak ada game over, tidak ada achievement untuk ini.

**Jalan ke kiri (akhir bab 10)**
- Satu satunya saat kamera dan tujuan mengarah ke kiri.

## 4. Boss untuk `combat/src/bosses.js`

Mesin combat yang ada: jalan, serang, tangkis; jurus `slash`, `shot`, `slam`, masing masing dengan tell. Boss adalah data.

| Boss | Bab | HP | Jurus (bobot) | Kebutuhan baru | Endapan |
|---|---|---|---|---|---|
| Pelari (mini, tutorial) | 2 | 90 | slash 3 (dash cepat), shot 1 (surat) | tidak ada | nomor dada |
| Juru Masak Kota | 2 | 160 | shot 3 (piring), slash 2 (pisau), slam 1 (panci) | tidak ada | kunci kos |
| Awan Panitia (mini) | 4 | 120 | shot 3 (tetes hujan), slam 2 (petir) | tidak ada | peluit |
| Pemusik Panggung | 5 | 200 | shot 2 (nada), slash 2 (gitar), slam 2 (gendang) | **ketukan:** tell dan jeda dibulatkan ke kelipatan satu ketukan (misal 30 tick = 120 BPM); ketukan terdengar dan terlihat | pick gitar |
| Tukang Pindahan (mini) | 6 | 140 | shot 3 (kardus), slash 1 (dorong), slam 2 (lemari) | tidak ada | tiket |
| Penari Tumpuk | 7 | 220 | slash 3 (putaran, dua kali berturut), slam 1 (perabot) | **pintu:** boss pindah ke pintu kiri atau kanan arena setelah tiap jurus; tell tetap dari posisi baru | selendang |
| Pelaut Simpul (mini) | 9 | 160 | slash 2 (tali, jangkauan panjang), slam 2 (jangkar), shot 1 (simpul) | jangkauan slash per boss | jangkar |
| Yang Ditahan | 10 | 320 | bergiliran: set jurus Juru Masak, Pemusik (dengan ketukan), Penari (dengan pintu), Pelaut | **fase:** set jurus berganti per ambang HP | tidak ada; pecah jadi banyak benda |
| Versi komikus | 8 | tidak ada | tidak menyerang | **pertemuan tanpa menang:** serangan dan tangkis tidak berefek, adegan lari terpicu setelah beberapa detik | tidak di bab 8; pena di bab 10 lewat Duduk |

Angka HP dan bobot PROVISIONAL (P6), disetel saat playtest. Aturan yang ada tetap: setiap jurus punya tell; slam tidak bisa ditangkis.

**Rupa boss:** boss adalah hidup yang hampir terjadi milik seorang NPC. Ia digambar dengan **atlas NPC itu sendiri** ditambah kostum hidup yang lain, seperti `assets/characters/disguise/`, dan diberi tint. Tidak ada sprite yang digambar ulang dari milik user.

**Saat boss kalah:** animasi `defeat`, lalu sosoknya mengecil dan memudar ke benda endapan (efek partikel di `playground/src/world/particles.js`). Tidak ada darah, tidak ada kata "mati" atau "tewas" di HUD. Kartu akhir combat yang sekarang ("<NAMA> TUMBANG.") diganti "<NAMA> MENGENDAP."

## 5. Sprite yang perlu digambar user

User menggambar sendiri; dokumen ini hanya daftar kebutuhan. Baris animasi mengikuti `assets/characters/anims.json`.

| Tokoh | Baris minimum | Kostum "hampir" (untuk boss) | Catatan siluet |
|---|---|---|---|
| Protagonis | sudah ada lewat wardrobe | komikus (kemeja kebesaran, tas tabung gambar) | |
| Bang Simpul | idle, walk, talk, sit | pelaut | gulungan tali di bahu |
| Nek Sumi | idle, walk, talk, sit | juru masak kota (topi koki) | bungkuk, serbet di bahu |
| Upik | idle, walk, talk, sit | tidak ada | kecil, krayon di tangan |
| Pak Pos | idle, walk, talk | pelari | tas surat besar |
| Pak Gagah | idle, walk, talk | pemusik (gitar) | zirah kebesaran |
| Pak Lurah | idle, talk | panitia (awan di kepala) | map rapat |
| Bu Ratmi | idle, talk, sit | tidak dipakai sebagai boss | penyanyi mini sebesar kucing di sebelahnya |
| Mbak Tari | idle, walk, talk, sit | penari (selendang) | meteran jahit di leher |
| Pak Rusdi | idle, walk, talk | tukang pindahan | kardus di tangan |
| Kelana | idle, walk, talk, sit | tidak bertarung | jaket lusuh, ponsel tua |
| Damar yang pulang | idle | | Kelana yang menghadap ke kiri, tint pucat |
| Ibu, Ayah, Nala | idle, talk, sit | | Nala perlu sprite untuk 11a (duduk di samping ranjang) |
| Bang Feri (prolog) | idle | | pemilik minimarket, berdiri di balik meja kasir, bahu agak membulat |
| Ibu (prolog) | idle | | tertidur di depan mesin jahit, kepala di atas lengan |

Prolog memakai slot untuk Bang Feri dan Ibu: atlas di `assets/characters/npc/feri.png` dan `ibu.png`, id-nya di `assets/characters/npc/list.json`. Atas permintaan user, keduanya sudah dibuat dari px atlas Daffa dan Najwa lewat wardrobe (rambut, warna, kulit, seragam; kumis Bang Feri; pose tidur Ibu disusun dari pose duduk). User boleh menimpanya dengan gambarnya sendiri kapan saja.

Seragam minimarket: protagonis memakainya di minimarket dan jalan pulang, lalu berganti baju saat seragam dilipat ke kardus di rumah. Bang Feri memakai seragam yang sama. Seragam adalah pakaian tersembunyi di wardrobe (tidak ada di menu), di-bake di samping look (bake v11); untuk atlas mentah ada di `assets/characters/uniform/`.

Cutscene "Malam Itu" (bab 0) memakai baris `sit` (duduk bersandar) dan untuk merosot ke lantai bisa memakai baris `defeat` yang diperlambat; kalau nadanya terasa seperti combat, user menggambar baris baru. Bungkusan obat: siluet polos tanpa label, digambar sebagai benda lingkungan, bukan bagian sprite user. Efek pandangan kabur: pixel yang luruh dalam langkah tick utuh, bukan blur.

Adegan rumah sakit (11a) butuh protagonis berbaring. Sekarang sudah ada: kolom berbaring di baris `defeat` adalah pose berdiri yang diputar seperempat (mata merem, melek, setengah melek), dan animasi bangun `getup` (berbaring, melek, duduk, berdiri) ada di `playground/src/world/animator.js`. Semuanya dari px sprite user, tanpa digambar ulang.

Boss memakai baris combat: idle, walk, guard, light, hurt, defeat.

## 6. Musik dan suara

- "Lagu Jam Tujuh" (P7): lagu original, bukan lagu yang sudah ada. Dua versi: redup (bab 0) dan terang (akhir bab 10).
- Ketukan gendang Pemusik Panggung harus terdengar jelas di atas musik.
- Pesan suara adik Kelana: satu kalimat.

## 7. Peringatan konten (C44)

- Muncul sekali sebelum prolog, wajib dibaca pertama kali (bisa dilewati di permainan berikutnya), dan selalu bisa dibuka lagi dari menu.
- Draft teks:

  > Peringatan konten
  >
  > Game ini membahas depresi, pikiran bunuh diri, dan percobaan bunuh diri (overdosis), termasuk satu adegan percobaan bunuh diri di akhir prolog. Temanya hadir sepanjang cerita.
  >
  > [ ] Lewati adegan sensitif (bisa diubah kapan saja di menu)
  >
  > Kalau kamu sedang merasa tidak aman, kamu tidak harus menghadapinya sendirian. Hubungi orang yang kamu percaya atau layanan bantuan di bawah ini.
  >
  > [daftar layanan, lihat bagian 8]

- Tanpa ikon tengkorak atau gaya horor. Latar polos, huruf yang sama dengan menu.

## 8. Layanan bantuan krisis (C41)

- Muncul di layar sebelum menu utama (satu layar, bisa dilewati), di menu (selalu bisa dibuka), dan setelah kredit.
- Isi: kalimat singkat bahwa game ini menyentuh tema depresi dan krisis, dan bahwa bantuan tersedia.
- Nomor dan layanan **wajib diverifikasi sebelum rilis**, karena bisa berubah. Kandidat untuk Indonesia: layanan kesehatan jiwa SEJIWA di 119 ekstensi 8. Untuk pemain luar Indonesia: arahkan ke direktori layanan krisis internasional yang masih aktif saat rilis.
- Tidak dijadikan bagian cerita dan tidak muncul di tengah adegan.

## 9. Urutan kerja yang disarankan

1. **Irisan vertikal bab 2** (Kampung Jam Tujuh): Duduk, dialog, Pelari, Juru Masak Kota, endapan, kursi. Memakai combat dan animator yang sudah ada; hasilnya membuktikan nada game.
2. Ganti kartu akhir combat jadi "MENGENDAP" dan efek endapan.
3. Padang Gantung (bab 1) dan senja (pola 4) sebagai pembuka.
4. Prolog dan ending (UI chat, kamar), karena paling sensitif dan perlu playtest awal.
5. Alun-alun dengan mekanik ketukan.
6. Rumah Tumpuk dengan pintu dan teleport.
7. Tempat yang Belum Ditulis, klimaks, pilihan.
8. Playtest dengan pembaca sensitivitas (lihat `AUDIT.md` bagian 4).

## 10. Prolog yang sudah dibangun (`/prolog/`)

- Alur: peringatan konten (C44) dengan pilihan lewati (C46) dan info bantuan (C41), isi nama (disimpan di `localStorage` `zabuza.name`), kartu judul, minimarket, jalan pulang, rumah petak, kamar, chat dengan Nala, lalu malam itu. Di akhir: kartu "Prolog selesai" dan info bantuan lagi.
- Malam itu tidak interaktif (C42). Atas permintaan user (13 Des 2026, "buat lebih detail tidak apa apa, tambahkan dialognya juga") adegannya kini lebih panjang dan berdialog, mengikuti buku yang sudah direvisi: protagonis keluar kamar, berhenti di belakang Ibu yang tertidur, membuka laci lemari dekat meja makan, "Maaf, Bu" tanpa suara, kembali duduk dengan gelas, monolog "aku tidak ingin mati, aku cuma ingin semuanya berhenti", pesan Nala, lalu "Aku melakukannya." dalam ruangan yang hampir gelap (musik berhenti, terdengar gelas diletakkan dan napas), penyesalan seketika, mencoba memanggil Ibu dan meraih ponsel, gelas terguling.
- Yang tetap dijaga (C43 dan pedoman pemberitaan bunuh diri yang aman): tidak ada nama, jenis, jumlah, atau asal obat; tidak ada close up tindakan itu; tidak ada input pemain. Atas permintaan user (13 Des 2026) laci dianimasikan (laci tertarik keluar, protagonis membungkuk dan meraba, bungkusan kecil polos hilang dari laci saat ia berdiri lagi), dan sesudah "Aku melakukannya." badannya merosot dalam gelap, lalu saat cahaya kembali ia berbaring miring di lantai, lutut tertekuk, pipi di lantai. Pose ini adalah sel duduk dari atlas user yang diputar seperempat putaran px per px (tidak ada px yang diubah atau diresample); frame terakhir baris `defeat` tidak dipakai karena terlihat seperti pose berdiri yang direbahkan. Ia tetap berbaring sampai akhir.
- Kalau "Lewati adegan sensitif" aktif: dari keluar kamar langsung layar gelap, bunyi listrik padam, lagu, dan panggilan Ibu saja. Di menu (Esc) saat adegan malam ada "Lewati adegan ini".
- Pesan terakhir Nala ("Kakak makasih ya.") tampil di layar ponsel, di bawah riwayat chat yang sama.
- Kotak dialog berlatar putih dengan teks hitam. Baris yang diucapkan memakai potret wajah pembicara di sampingnya dan namanya (protagonis memakai nama pemain). Potret dipotong dari atlas pembicara sendiri dan diperbesar 2x, tidak digambar ulang; mulutnya ikut bergerak dari baris `talk` selama kata-katanya muncul. Ibu memakai atlas Ibu yang terjaga (`assets/characters/npc/ibu-awake.png`), karena atlasnya di ruangan sedang tidur.
- Semua suara disintesis, tanpa file. Lagu lama adalah melodi original.
- Musik (`prolog/src/music.js`): satu komposisi original dalam D minor untuk piano dan biola, 16 birama. `theme` piano saja (minimarket, jalan, rumah, layar akhir), `room` biola mengambil melodi di paruh kedua (kamar), `night` biola nada panjang di atas piano rendah (duduk dalam gelap). Musik berhenti sebelum tindakan itu.
- SFX: langkah kaki sesuai lantai (keramik minimarket, trotoar, tegel rumah, kamar tanpa alas kaki), merapikan mi instan, notifikasi chat masuk, bunyi ketikan di bawah setiap dialog (dikeraskan supaya terdengar), pintu terbuka (pintu kaca minimarket, pintu rumah dan kamar; lebih pelan saat protagonis menyelinap malam itu).
- Latar dibangun dengan pixelcore (`prolog/src/pc.js`): tiap permukaan besar adalah shape, form, dan material dari satu keluarga ramp warna (gelap dingin yang sama, terang hangat yang sama), cahaya kunci di-bake ke langkah ramp. Tekstur dibuat polos. Detail kecil yang dilukis manual juga dilewatkan ke `unify` supaya tone-nya seragam.
- Jalan pulang: ruko dan rumah menempel satu sama lain, gang di ujung kanan. Motor yang lewat dihapus.
- Font (`prolog/src/font.js`): satu ukuran untuk semua teks, dengan huruf kecil sungguhan. Kotak dialog ada di atas layar supaya tidak menutupi tokoh.
- Panggilan "Kak" diganti "Kakak" di seluruh buku dan game.
- (Diganti 15 Des 2026, lihat di bawah.) Penampilan dipilih di dalam prolog, sesudah layar nama: tubuh (perempuan atau laki-laki), warna rambut, dan kulit, dengan figur yang bernapas dan berkedip (idle saja). Komposer wardrobe (`wardrobe/main.js`) diimpor tanpa tampilannya sendiri, lalu memanggang atlas look dan seragam ke `localStorage` seperti tombol DONE. Halaman `/wardrobe/` sendiri kini juga hanya punya warna rambut dan kulit (gaya rambut tetap milik sprite), tanpa pilihan pratinjau animasi (figurnya idle, bernapas dan berkedip), dan PLAY membuka prolog.
- Atas permintaan user: meja kasir Bang Feri diberi kaki, kasur di kamar dikecilkan, lampu di atas meja makan diredupkan, dan sesudah protagonis berkata "Maaf, Bu." muncul dialog Ibu berisi *Tanpa Suara* (wajahnya dengan mata terpejam, tanpa bunyi ketikan), karena Ibu tidur dan tidak menjawab.
- Panah: setiap benda yang bisa diperiksa diberi panah kuning yang menyala dan naik turun 1 px di atasnya; sesudah diperiksa panahnya jadi abu abu dan diam. Panah disembunyikan selama dialog.
- Pintu dibuat polos: bingkai, daun pintu tanpa panel atau serat, dan gagang. Pintu kamar protagonis tertutup, baik dilihat dari ruang tengah maupun dari dalam kamar; dari dalam, cahaya rumah hanya tampak di celah bawah pintu. Pintu kaca minimarket kacanya polos dengan dua pegangan.
- Rak mi instan: bungkus putih dengan pita merek merah, gambar mangkuk mi di tengah, dan garis rasa (merah, hijau, kuning, oranye) per baris, seperti bungkus mi instan yang umum di warung. Tanpa nama merek.
- Gambar lama di kamar: saat diperiksa, gambar user sendiri (kota di atas kura-kura, `assets/drawings/kota-di-atas-kura-kura.webp`) tampil di tengah layar di bawah dialog, di kertas dengan dua selotip. Versi di layar diperkecil sekali ke ukuran px game (`...-hud.png`), tidak digambar ulang.
- Performa: game dan HUD digambar di ukuran seni (384 x 216) lalu diperbesar browser dengan kelipatan bulat (pixelated), jadi GPU tidak mengisi satu layar penuh tiap frame dan tidak ada salinan HUD seukuran layar. Gambar baru hanya dibuat kalau game maju satu tick (layar 120 atau 144 Hz tidak menggambar frame yang sama dua kali). Huruf disimpan sebagai gambar kecil per warna, jadi teks tidak lagi digambar px per px.
- Atas permintaan user (15 Des 2026): tidak ada kustomisasi. Sesudah layar nama hanya ada pilihan perempuan atau laki-laki, dengan sprite asli user apa adanya (Najwa untuk perempuan, Daffa untuk laki-laki, masing-masing dengan seragam minimarketnya). Wardrobe tidak dipakai di prolog, tapi disimpan untuk membuat karakter lain nanti. Pilihannya disimpan di `localStorage` `zabuza.sex`.
- Panah abu abu ikut mengambang seperti yang kuning.
- Lukisan di kamar dipasang lebih rendah, dengan panahnya tepat di atasnya. Gambar kura-kura memakai file HD dari user (`assets/drawings/kota-di-atas-kura-kura.jpeg`, potongannya `...-crop.jpg`), ditampilkan sebagai gambar beresolusi penuh di atas kartu kertas HUD.
- Semua dialog di cutscene malam dan baris penutup di layar hitam lanjut dengan E atau klik, tidak ada yang berjalan sendiri. Pemain tetap tidak melakukan tindakan apa pun di adegan itu; klik hanya membaca teks (C43 tetap).
- Layar "Prolog selesai" dihapus. Sesudah "Angin." layar hitam langsung fade masuk ke Bab 1. Info bantuan (C41) tetap ada di layar peringatan di awal dan di menu (Esc), tapi tidak lagi muncul di akhir prolog.
- Bab 1. Padang Gantung, utuh sesuai tujuh beat di `MAIN_STORY.md` Bab 1, di halaman yang sama (`?scene=5` untuk uji):
  - Latarnya memakai konsep parallax playground beserta painter-nya (`playground/src/world/environment.js`, kini diekspor): awan berarak, gunung, hutan jauh, pohon tengah yang bergoyang, jalan setapak, rumput depan, dan siluet latar depan. Pohon dan semak di padang dan di atas pulau memakai `paintBroadleaf` dari playground.
  - Pulau melayang dibangun dengan pixelcore: tanah berlapis (`streaks`), topsoil (`grain`), inti tanah liat retak (`cells`), batu, dan tutup rumput (`clumps`). Sambungan antar lapisan dilukis sesudah bake: bibir rumput yang menjuntai, akar, dan sulur.
  - Pulau dekat berbentuk gugus taring batu (satu taring utama tempat tali tergantung, taring samping lebih pendek), dengan gundukan rumput dan batu menonjol di tepinya. Pulau jauh cukup satu kerucut bersih. Tiap pulau diberi shading sendiri agar terasa 3D: matahari tinggi di kanan, tanah makin gelap ke bawah, pita gelap di bawah bibir rumput, tiap taring gelap di kiri dan bertepi terang di kanan, langkahnya utuh dengan dither 2x2.
  - Tiang jemuran berbentuk silinder pixelcore, catnya mengelupas. Tali dari ujung bawah tiap pulau tersambung tanpa putus ke kait di palang tiang: dua pilin yang saling melilit, tebalnya mengikuti besar (dekatnya) pulau: 3 px untuk pulau besar, 2 px sedang, 1 px untai tunggal untuk pulau kecil, sisi matahari lebih terang, ikatan lilitan di taring dan simpul di kait. Pulau jauh juga punya tali utuh sampai ke tiang kecilnya.
  - VFX playground: preset natural, film grade, cahaya kunci karakter, bloom, kabut, debu di cahaya matahari, daun yang jatuh dari pohon, bayangan matahari dari protagonis dan tiang. God rays dimatikan di sini karena pulau yang lewat di depan matahari membuatnya jadi halo kotak.
  - Bab 1 dibuka dengan cutscene POV, kebalikan dari langit langit yang runtuh di akhir prolog: gelap merah hangat (cahaya tembus kelopak mata), celah terang yang menyilaukan, mata terpejam lagi, lalu berkedip dua kali sampai langit fokus. Fokusnya bukan blur tapi mosaik px yang makin halus (8, 4, 2, 1). Yang terlihat hanya langit cerah dan matahari, semuanya pixelcore: langit biru bersih tanpa awan, paling tua di pojok yang jauh dari matahari dan makin pucat ke arahnya, dalam tingkat warna utuh yang disambung dither 4x4 (halus tanpa satu px pun buram); matahari berupa massa bulat pixelcore dengan ramp putih hangat dan tepi selangkah lebih kuning, dikelilingi korona bertingkat; berkas sinar lebar yang lembut, panjang dan pendek berselang, bernapas pelan dalam dua frame yang ditahan; dan dua bayangan matahari tipis di seberang langit, seperti cahaya di dalam mata (saat mata belum fokus ia bergerak berlawanan dengan langit). Dialog POV khusus: silau, memejam, mengerjap, lalu langit dan matahari. Baris bangun semuanya dibaca setelah pindah ke tampilan samping.
  - Protagonis bangun berbaring telentang dengan kaki lurus (sel idle pertama, mata terbuka, diputar seperempat putaran px per px, wajah menghadap langit), lalu duduk dan berdiri. Pose berbaring miring di lantai pada malam itu tetap sel duduk dengan lutut tertekuk.
  - Tiap pulau dilukis di bidangnya sendiri, jadi bisa mengambang naik turun 1 px dengan iramanya sendiri dan menyentak saat talinya ditarik (paling 2 px ke atas, 1 px ke bawah). Talinya masuk 3 px ke dalam taring, di belakang pulau, jadi tidak pernah tampak putus. Nama pulau dari buku: Mbak Lurus (kiri, tenang, tempat tidur malam itu), Si Gendut (besar, tali nomor tiga), Pak Bandel (miring ke timur), pulau jemuran di atas tiang nomor empat. Padang selebar 1500 px dan pulaunya besar (lebar 70 sampai 150 px), digantung cukup rendah supaya tidak tertutup kotak dialog; palang tiang di y 140.
  - Pohon pisang (sesuai buku) di atas pulau dan satu di tepi jalan, gerobak singkong di bawah Si Gendut (pixelcore: kotak kayu bercat hijau toska bertulisan SINGKONG, roda sepeda berjari jari, kaki penyangga, etalase kaca berisi singkong, tungku tanah liat dengan bara yang menyala emissive, dandang aluminium bertutup kubah dan berkenop kayu, terpal biru di atas dua tiang bambu, daun pisang, kipas bambu, serbet kotak kotak di pegangan; tiga frame: buka, dan dikemas dengan jari jari roda berputar saat didorong), kucing belang Pak Haji di bawah tiang nomor empat (tidur telentang, duduk menghadap kanan saat senja), kampung Bab 2 di kejauhan kanan (atap rendah dan asap dapur).
  - NPC dibuat dari atlas user lewat wardrobe (`tools/npc`): Bang Simpul dari badan Daffa (Messy, Raven, Brown, Outfit 5, kulit sabuk dan selempangnya diwarnai jadi tali), penjual singkong dari badan Najwa (Low Bun, rambut Ash abu supaya tidak mirip protagonis, Tan, Outfit 3). Keduanya memakai potret wajah dari atlasnya sendiri di kotak dialog.
  - Beat 2 dan 3: Bang Simpul memanggil "Kok baru balik?" dari tiang Si Gendut. Pemain berjalan ke tali (tutorial jalan dan periksa), memegangnya, Si Gendut menyentak, nama nama pulau, lalu mengikat simpul lewat puzzle (`prolog/src/knot.js`): panel close up tiang dan tali, lilitan dipasang satu satu; tiap lilitan ada di depan atau di belakang tiang dan harus selang seling seperti anyaman (sesuai buku). Pemain membalik lilitan (klik atau W/S lalu E), lalu TARIK (Spasi). Kalau masih ada dua lilitan sebelahan di sisi yang sama, tali melorot, pulau menyentak, dan pasangan yang salah berkedip merah. Kalau benar, tahap kedua: tarik dari bawah tepat saat pulau mendekat (penanda berayun di meteran, zona hijau). Mbak Lurus punya empat lilitan dan satu simpul mati yang tidak bisa dibalik; Pak Bandel enam lilitan, dua simpul mati, dua kali tarik dengan zona sempit, dan menyentak tiap beberapa detik sehingga satu lilitan terbalik lagi. "Tuh kan. Tanganmu inget." Lalu dua tambatan lain dikencangkan (Mbak Lurus, Pak Bandel yang mencoba kabur ke timur).
  - Beat 4: amplop terbang sendiri ke dada protagonis (anak yang mengejarnya di buku tidak ditampilkan karena belum ada spritenya), kamera menoleh ke kucing Pak Haji, surat dibaca dan dibalas, amplop dilepas ke angin.
  - Beat 5: siang, Beli singkong di gerobak: penjual menghadap pemain, "Baru, ya?", dandang yang mengisi dirinya sendiri, lalu Bang Simpul memesan dua. Lalu tikar di bawah Si Gendut, Duduk (C38): protagonis dan Bang Simpul duduk (baris `sit`), kancing sebagai uang, pertanyaan soal penyesalan, "Nggak ada yang nyangkut di aku", lalu senandung laut (melodi original 6/8 yang disintesis, bukan lagu yang sudah ada). Selama duduk cahaya bergeser ke sore.
  - Beat 6, senja pertama (F7): preset natural bercampur ke sunset angka demi angka (32 langkah). Semua berhenti: angin, awan, daun, rumput, musik; semua tokoh dan kucing menghadap kanan; pemain tidak bisa bergerak; kamera ikut menatap ke ujung kanan, tempat garis sketsa pensil yang pucat muncul dalam tiga langkah. Tanpa teks selama itu. Lalu "Udah jamnya."
  - Senja ke malam dibuat pelan: langit turun dari sunset ke ungu lalu biru tua (campuran preset sunset ke malam, 32 langkah), penjual menutup dandang, melipat terpal, dan mendorong gerobaknya pulang (roda berderit), Bang Simpul menyuruh tidur di Mbak Lurus. Pemain menarik tali Mbak Lurus (tekan E berulang, Bang Simpul ikut menarik) sampai pulaunya turun 30 px, memanjat, lalu pulau diulur naik lagi sambil langit menggelap dan bintang pertama menyala.
  - Malam di Mbak Lurus (protagonis berbaring di atas pulau, ikut mengambang; pulau sedikit lebih rendah supaya protagonis dan Bang Simpul yang duduk di kaki tiang sama sama kelihatan): menghitung bintang sampai satu bintang bergeser, percakapan dengan Bang Simpul dari bawah, kunang kunang naik dari rumput melewati wajah, "Besok ya besok. Malem ya tidur.", Mbak Lurus bergoyang. Lalu pagi dan beat 7: "Ke Nek Sumi sana", kamera menoleh ke kampung, perut berbunyi, Si Gendut ikut bergoyang. Pemain berjalan ke kanan; di ujung padang layar "Bersambung" dengan Bab 2 (belum dibuat) dan info bantuan (C41).
  - Dua baris baru ditambahkan ke buku dulu sebelum masuk game: "Mbak Lurus sama Pak Bandel juga kendor... Kencengin." dan "Udah siang... Makan dulu." Satu baris hanya untuk game: Bang Simpul menahan pemain yang mau pergi sebelum pagi. Tambahan berikutnya juga masuk buku dulu: buka mata dan berkedip, "selang seling seperti anyaman tikar" saat mengikat, adegan penjual singkong, senja ke malam (penjual pulang, Mbak Lurus diturunkan, memanjat, bintang pertama), dan malam yang lebih panjang (menghitung bintang, percakapan dengan Bang Simpul, kunang kunang).
- Bab 1, putaran perbaikan (Desember 2026):
  - Dialog Bab 1 dipindah ke file sendiri, `prolog/dialog/bab1.js`, yang dibaca game langsung. Di kepala file ada petunjuk menulis baris dan aturan supaya game tidak rusak; di atas tiap kelompok dialog ada komentar "Alur" (kapan muncul, apa yang terjadi di antaranya: kamera, puzzle, suara).
  - Saat Bang Simpul memanggil, kamera bergeser ke arahnya sampai ia terlihat, lalu kembali ke protagonis.
  - Panah kuning: di tiang, panah di tengah tiang tepat di atas palang; untuk penjual, di atas kepalanya.
  - Penjual singkong pulang lewat di belakang semua tokoh. Begitu ia keluar layar, dialog berikutnya langsung muncul, langit menggelap sambil dialog berjalan.
  - Pose berbaring menempel ke tanah dan ke permukaan atas pulau: patokannya garis punggung, bukan rambut yang terurai di bawah kepala.
  - Pulau besar: shading baru yang lebih tiga dimensi. Tutup rumput jadi lempengan (permukaan atas terang, bibir terang, muka depan lebih gelap), tanah dan batu bersegi (sisi kiri bayangan, dua muka ke depan, sisi kanan terang, tepi berkilat), lapisan bertingkat dengan bibir terang dan garis bayangan, tanpa dither.
  - Pulau jauh digambar ulang khusus untuk ukurannya: lempengan rumput di atas badan batu yang meruncing, satu cuping di samping, pohon kecil atau pisang. Talinya satu garis utuh dari ujung pulau ke tiang.
  - Desa Bab 2 di ujung kanan: bukit yang naik landai dari hutan, punggung bukit lain yang lebih pucat di belakangnya, sawah bertingkat mengikuti lereng, rumah di dua deret lereng (dinding sisi matahari lebih terang, atap genteng atau seng dua bidang), pohon di sela rumah, asap dapur.
  - Cahaya karakter memakai template playground (`charKeyLight`): kekuatan dari nilai charKey preset dan warnanya dari api atau lampu preset, jadi siang, senja, dan malam masing masing menyinari tokoh sesuai jamnya. Malam ditambah lampu teplok Bang Simpul di palang tiang Mbak Lurus (adegan baru, ditulis di buku dulu): cahaya hangat berkedip ala lampu jalan playground, memberi bayangan, menerangi Bang Simpul di kaki tiang dan protagonis di atas pulau.
  - Langit malam berbintang, dengan painter langit pixelcore (`starField` dari `paint/air.js`, disalin utuh ke `playground/src/vendor/pixelcore/paint/`): bintang paling banyak satu per sel 6 px, kerapatannya mengikuti noise pelan sehingga mengumpul berkelompok, menipis ke arah cakrawala; yang terang berupa 2x2 atau silang 5 px, emissive sehingga berpendar lewat bloom tanpa lingkaran yang digambar. Pita galaksi dari medan bintang kedua yang rapat dan redup. Muncul bertahap seiring sore menggelap (yang terang dulu, galaksi terakhir). Berkelip dalam siklus utuh empat langkah yang ditahan: tiap bintang terang sekali menyala jadi kilau empat sudut (lengan 2 px, inti putih) dan sekali meredup, masing masing dengan fasenya sendiri; sebagian bintang redup padam satu langkah. Sesekali bintang jatuh (tiap 9 detik di tempat berbeda): kepala putih dengan ekor utuh yang memanjang lalu memudar, setengah detik. Bulan kini digambar sebagai bulan, bukan matahari.
  - Suara: perut keroncongan kini gemericik rendah yang berpindah nada dan berbuih, diakhiri cicit naik; senandung Bang Simpul kini suara laki laki bergumam (sumber suara dengan forman mulut tertutup dan hidung, sekitar 150 Hz, nada meluncur, vibrato di nada panjang, tarikan napas antar frase); bunyi korek untuk teplok.
- Bab 1, putaran revisi kedua (Desember 2026):
  - Pagi dan siang memakai preset Natural daylight dari playground apa adanya: god rays, kabut tipis, debu, daun gugur, dan cahaya karakternya (charKey 0.8). Senja dan malam tetap campuran preset seperti sebelumnya.
  - Saat Bang Simpul menyebut nama pulau, ketikan dialog berhenti sebentar di tiap nama, kamera bergeser ke pulau itu, dan pulaunya bergoyang di talinya (Pak Bandel paling keras). Pulau yang sudah di layar hanya bergoyang. Setelah dialog, kamera kembali ke protagonis.
  - Tali di puzzle simpul dilukis ulang dengan cara pixelcore (`prolog/src/rope.js`): satu tali utuh tiga pilin, bentuk silinder dengan pilinan yang memutar, cahaya dari kiri atas dalam langkah ramp utuh, alur gelap di antara pilinan, bayangan jatuh ke tiang dan latar. Seluruh lilitan satu jalur heliks mengelilingi tiang (melengkung ke bawah di depan, ke atas di belakang), jadi pilinan menyambung dari lilitan ke lilitan. Lilitan belakang lebih gelap dan tertutup tiang. Simpul mati berupa ikatan silang tali kecil. Bingkai kayu di sekeliling close up. Gambar diulang hanya saat ada yang berubah.
  - Puzzle baru di pagi (`prolog/src/ulur.js`): mengulur tali Mbak Lurus bersama Bang Simpul. Tekan terus E (atau tekan terus layar) untuk mengulur; tali menegang setiap kali diulur, angin punya irama sendiri (tenang, tanda, hembusan), dan saat hembusan tegangan naik cepat. Kalau tegangan penuh, tali lolos: pulau tersentak naik, Bang Simpul menangkap dan menarik sedikit kembali, tangan perlu jeda sebentar. Panel: tali dari hemp yang sama yang melengkung saat kendur dan lurus, bergetar, memerah saat tegang; garis angin di kiri; tinggi pulau di kanan. Suara tali meluncur dan hembusan angin. Teks dan baris dialognya di `prolog/dialog/bab1.js` (payAsk, payGrab, payHint, payWind, paySlip, paySlipped, payDone).
- Mobile (Desember 2026, `prolog/src/touchui.js`):
  - Kontrol sentuh muncul setelah sentuhan pertama. Stik analog mengambang di sisi kiri layar (muncul di tempat jempol menyentuh, ikut bergeser kalau jempol keluar jauh), lebih besar dari tombol lama. Tombol aksi bulat di kanan bawah dengan label apa yang akan terjadi (Lanjut, Periksa, Ulur, Tarik); tombol hanya tampil saat ada yang bisa dilakukan. Tombol menu di kanan atas, juga saat cutscene, jadi adegan malam tetap bisa dilewati dari HP.
  - Multi sentuh: jempol kiri jalan, jempol kanan menekan aksi, tanpa saling mengganggu. Semua sentuhan dilepas saat aplikasi pindah ke latar atau kehilangan fokus.
  - Sentuhan pertama meminta layar penuh dan kunci landscape (Android; diam saja kalau browser menolak). Dalam posisi tegak game berhenti dan muncul pesan putar HP.
  - Cegah zoom (viewport, gesture), menu tekan lama, seleksi teks, highlight ketukan dan tarik untuk refresh.
- Protagonis cowok dengan baju biasa sekarang memakai atlas versi wardrobe `assets/characters/wardrobe/daffa.png` (wajah tanpa hidung, sama seperti seragamnya). Atlas asli di `assets/characters/daffa/` tidak diubah; cara membuat ulang ada di README di folder itu.
- NPC yang atlasnya tidak punya baris bicara (Ibu, Bang Feri) tetap memakai animasi diam saat dialog. Sebelumnya Ibu hilang di setiap baris narasi karena dianggap sedang bicara.
- Cahaya karakter: look malam (charKey) meredupkan semua px karakter lalu menambah lampu hangat di samping tokohnya. Dulu lampunya hanya untuk protagonis, jadi Bang Simpul, penjual singkong dan NPC lain hanya kena redupnya dan tampak gelap. Sekarang setiap tokoh yang tampil punya lampunya sendiri (`charKeys` di renderer playground, sampai 6 tokoh); playground tetap satu.
- URL uji: `?scene=0..5` (4: langsung ke ponsel, 5: Bab 1), `?skip=1`, `?name=...`.
- Halaman tes Bab 1: `bab1/`. Tombol untuk mulai dari tiap beat (awal, tali, surat, siang, senja, malam, pagi); beat sebelumnya dianggap selesai. Juga bisa lewat `bab1/?dari=senja`. Tombol "Pilih beat" di pojok kanan atas kembali ke daftar.
- Sebelum rilis: nomor bantuan di bagian 8 wajib diverifikasi.

## 11. Bab 2 Hari 1 (`/bab2/`, halaman tes saja)

- Bab 2. Kampung Jam Tujuh, Hari 1, dari buku (`story/buku/01_bagian_satu.md`). Belum disambung ke prolog atau Bab 1: akhir Bab 1 tetap ke layar akhirnya. Kampung dan NPC Bab 2 hanya dimuat di halaman `bab2/` (`data-start="bab2"`), jadi halaman prolog dan Bab 1 tidak berubah bebannya.
- Halaman tes: `bab2/`, dengan tombol mulai dari tiap beat (awal, warung, upik, sore, fight, malam) atau `bab2/?dari=sore`. Akhirnya kartu "Bersambung" dengan "Bab 2, Hari 2 belum dibuat."
- Dialog di `prolog/dialog/bab2.js` (bisa diedit user seperti bab1.js, dengan komentar Alur). Sutradara di `prolog/src/bab2.js`, kampung di `prolog/src/kampung.js`.
- Kampung (pixelcore, 1600 px): gerbang "KP. JAM TUJUH", empat rumah dengan cat dan genteng masing masing (mint, krem, salem, biru papan), kasur dijemur di rak bambu, pos ronda beratap ijuk dengan kentongan, menara jam (berhenti di jam tujuh), mulut gang "GG. MELATI" dengan jemuran melintang, warung Nek Sumi (dinding papan, etalase kaca, kukusan, rak toples, jam dinding jam tujuh, kalender, papan nama), tembok samping dengan gambar krayon Upik, pagar bambu dan sawah bertingkat di ujung jalan. Latar jauh: bukit, sawah bertingkat yang makin rapat ke atas, pohon kelapa dan pohon bulat bergerombol, atap deretan belakang, dua pulau padang kecil di kejauhan.
- NPC (dari wardrobe, cara bake di `tools/npc/README.txt`): Nek Sumi, Upik, dua anak, Pak Pos, Pelari, ibu di jemuran, Pak Ronda, bapak bersepeda. Anak anak dibuat dengan membuang beberapa baris tubuh dari atlas dewasa lalu menggeser sisanya ke garis kaki (tanpa resample), jadi kepalanya tetap besar dan badannya pendek. Nek Sumi tiga baris lebih pendek. Pelari memakai kaos biru dan celana panjang (atlas wardrobe tidak punya celana pendek atau singlet), dengan tanda nomor kecil di dada.
- Pertarungan dengan Pelari: tangan kosong, sesuai buku. Mesin `combat/src/fight.js` dipakai apa adanya. Baris atlas yang memegang pedang (light, heavy, guard) ditampilkan tanpa pedang, di memori saja: px berwarna pedang dibuang, bintik sisa di sekitar gagang ikut dibuang, dan lubang yang ditinggalkan bilah di depan badan ditambal dari warna badan di sekitarnya. Sisa lilitan gagang di tepi kepalan dikupas, celah di antara jari ditutup warna kulit, dan serpihan kecil yang lepas dibuang. Frame yang bilahnya menutupi badan terlalu luas (lebih dari 15 px yang harus ditambal, dan dua frame terakhir dorongan saat bilah ditarik melintang badan) diganti dengan frame terdekat dari baris yang sama milik atlas itu sendiri, jadi tidak ada yang digambar baru. File atlas tidak diubah, jadi bisa dibalik kapan saja. Dorong: J atau E (sentuh: tombol Dorong). Tangkis: tahan K atau Shift (sentuh: tombol Tangkis biru). Kalah: ulang dari posisi awal.
- Efek, dengan aturan pixelcore (px utuh, gumpalan 2 px atau lebih, diterangi dari kiri atas, langkah yang ditahan): percikan pukulan 4 frame yang mengarah ke arah dorongan dan menyalakan cahaya hangat sesaat; busur tangkisan biru 3 frame dengan cahaya dingin; debu kaki 4 frame yang naik dan menipis; hit stop 2 sampai 6 tick dan guncangan kamera 1 sampai 2 px; Pelari tersentak (baris hurt) saat kena. Saat kalah ia memudar mengecil seperti foto tua, sambil serpihan px pucat lepas dan terbawa angin yang sama dengan jemuran. Jemuran 4 frame, gelombang angin merambat di sepanjang tali.


### 11.1 Bab 2 Hari 1, versi 2

- Alur sore tanpa potongan, satu latar: setelah Upik, protagonis duduk di bangku dan cahaya bergeser dari siang ke sore di tempat; dua anak menantang lomba lari ke pagar sawah (tahan kanan, lari; menang atau kalah tergantung seberapa cepat pemain mulai); di pagar, Bu Lastri memanggil anak pulang; angin membawa amplop merah muda ke pagar (Ambil); Pak Pos datang berlari mencarinya; kamera ke jembatan kecil di ujung jalan, si pelari berlari di tempat; setiap langkahnya mendekat, Pak Pos lupa satu hal; protagonis berdiri di antara mereka.
- Kampung diperlebar ke 2080 px: tiang listrik beton dengan kabel melengkung per bentang, papan "KOTA 12 KM", pagar bambu sawah, saluran air dengan jembatan bertembok putih belang hitam, pohon besar dan rumpun bambu di ujung jalan. Jam dinding warung diganti jam bandul (bandulnya berayun), jam di pos ronda dan menara digambar ulang dengan bingkai besi dan jarum yang jelas.
- Pertarungan (`prolog/src/hadang.js`, mesin baru): si pelari mau lewat ke Pak Pos. Ingatan Pak Pos tiga amplop di tengah atas layar; tiap kali pelari menyentuhnya satu hilang dan Pak Pos menggumamkan apa yang hilang. Gerakan: terjang (lutut menekuk dulu), lompat lewat (mundur ancang ancang lalu melompat; dorong saat di udara menjatuhkannya), tipuan, dan amplop yang ditendang (tangkis). Tangkis tepat saat ia sampai = tepis: ia limbung dengan bintik bintang, dorong tiga kali = dorong kuat. Babak terakhir ia melambat. Kalah karena napas habis atau ingatan habis: ulang dengan teks berbeda. Diuji dengan autopilot (`autopilot` di hadang.js): main rapi menang sekitar 20 detik, diam saja kalah.
- Pulang saat senja: kontrol bebas ke kiri, Pak Pos berjalan di samping; langit dari jingga ke malam menurut jarak yang ditempuh; lampu teras dan jendela menyala satu per satu dari ujung jalan ke warung; Upik membereskan krayon (Sapa); Pak Pos pamit dan hilang di mulut gang; kentongan tujuh kali, Pak Ronda datang membawa senter (cahayanya nyata) dan minta kopi; Nek Sumi membawa teh dan sarung. Lalu bebas: kursi biru bertudung saji, elus kucing, sapa Pak Ronda, Tidur di bangku (setelah dua di antaranya).
- Animasi serbet: Nek Sumi lewat di belakang bangku membawa piring; serbet diambil dari bahunya dan mengikuti tangan aslinya di baris light (tanpa pedang), mendarat di atas kepala tiap anak, plak; anak menunduk (hurt) lalu mengusap kepala (guard).
- Sepeda: `sepeda.png` dari `tools/npc/rider.py` (lihat README). Kaki pengendara sepanjang dan setebal kaki asli warga (4 px, warnanya sendiri, sepatu botnya), jadi sepedanya yang dibuat seukuran kaki itu. Roda berputar, engkol berputar 8 frame per putaran, ia meluncur, mengerem, kring dua kali, lalu mengayuh pergi.
- Anak anak (`kid.py`): kepala px asli dari bake, badan anak digambar baru dengan gaya yang sama. Nek Sumi berkebaya merah tua dan kain batik, beda dari protagonis. Kucing di pos ronda dipindah ke depan atap supaya kelihatan. Ibu di jemuran sekarang bernama Bu Lastri.
- Gambar Upik: slot untuk gambar user di `assets/drawings/upik-lapangan.png` (sekitar 52 x 32 px, digambar di tembok kapur hijau muda samping warung). Isinya: lapangan dengan lampion lampion di tali, panggung kecil, hujan yang cuma turun di atas lapangan, dan matahari di pinggirnya, dengan krayon. Setelah file ada, tambahkan "upik-lapangan" ke `assets/drawings/list.json`; gambar krayon bawaan lalu tidak dilukis.
- Halaman tes `bab2/`: beat awal, warung, upik, sore, fight, pulang, malam.

### 11.2 Bab 2 Hari 1, perbaikan cerita Pak Pos dan serbet

- Pagi, setelah protagonis makan: Pak Pos lewat warung sambil lari keliling, berhenti tapi tetap berlari di tempat, menyebut alamat yang ia hafal (Gang Seng nomor sebelas, rumahnya sendiri), lalu lanjut berlari. Dua anak bilang ia dulu pelari yang batal ikut lomba ke kota karena lututnya (dialog posPagi, posGosip).
- Sore: saat menerima amplop, Pak Pos lupa alamat rumahnya sendiri. Begitu melihat Pelari ia langsung kenal ("Waduh. Punyaku. Pantes."), minta protagonis menahannya, lalu Pelari maju selangkah dan kalimatnya putus (recog, recogCut). Setelah menang, ingatannya kembali dan ia menjelaskan: biasanya ia menenangkan Pelari dengan lari tiap pagi; hari ini ia kehabisan napas mengejar surat. Canon C49, C50.
- Serbet: Nek Sumi kini menapak jalan dan lewat di depan bangku (digambar di depan anak anak, piring di tangan jauhnya). Serbet digambar ulang lebih panjang: menggantung, tertinggal di bawah tangan yang naik, lalu melecut ke atas dan mendarat di belakang kepala anak; percikan pukulan muncul di ujung serbet.
- Kucing di pos ronda dipindah ke ujung pos, dan sekarang digambar di belakang karakter yang lewat.
- Bayangan pagi: saat Pak Pos lari di tempat, sosok pelari muda lewat sebentar di ujung jalan; protagonis berkedip dan ia sudah tidak ada (posShadow). Ini menanam Pelari sebelum fight.
- Motif Pelari dibuat jelas: ia tidak menyerang. Ia cuma ingin Pak Pos menengoknya, tapi kalau ia sampai duluan ke Pak Pos sebelum Pak Pos sanggup menengok, ingatan Pak Pos tertimpa olehnya. Diucapkan di recog, diulang di batin protagonis saat fight (fightIn, "seperti anak yang mengejar bapaknya di pasar"), di cutscene (cine4) dan di dialog sesudah (after). Canon C51: lari pagi menenangkan karena itu cara Pak Pos menengok sedikit demi sedikit; tenang betul hanya kalau ia menghadapinya penuh, dan fight protagonis yang membuat pertemuan itu mungkin.
- Fight hadang: lompatan Pelari kini bisa ditangkap dengan dorong saat ia mengudara atau di akhir sprint (jangkau 38 px), jendela parry 0,2 detik, Pelari mendarat dalam jangkauan dorong setelah ditahan, HP 140. Saat sprint muncul petunjuk sekali (sprint). Kalau Pelari sampai ke Pak Pos, Pak Pos merosot dan serpih ingatan terlempar dari kepalanya. Simulasi pemain manusia (reaksi 0,2 sampai 0,5 detik) menang dalam sekitar 40 detik.
- Cutscene setelah menang (won): bilah sinema masuk, angin berhenti, kamera mendekat. Pak Pos berjalan pelan ke depan pelarinya dan jongkok, menyebut nomornya ("Dua tujuh"), detak jantung, garis start kapur muncul di jalan di antara mereka. Pelari mengangkat kepala, Pak Pos berdiri dan mengaku ("Kamu dari tadi cuma pengin aku nengok, ya." lalu "Sana. Lari."). Letusan pistol start dari dua puluh tahun lalu: kilat putih, cahaya jadi keemasan, Pelari melesat ke arah kota, mengecil dan memudar menjadi serpih, tinggal kain nomor 27 yang melayang jatuh. Bilah keluar, Pak Pos memungut nomornya, lalu dialog sesudah (after, face) dan pulang. Suara baru: swell, heart, pistol.
