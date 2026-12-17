# Story Bible: The Lives We Never Lived

Status: semua PHASE selesai sebagai **draft 1**, 2026-12-12 ("udah gas aja semua"). Semua bisa diubah user; tinggal sebut nomornya di registri.
**Revisi Kelabu (2026-12-17):** konsep "yang hampir" diganti Kelabu (C52 sampai C62). Baris berstatus DIGANTI dan bagian Dunia di bawah yang membahas The Unfinished adalah konsep lama; sumber cerita yang berlaku adalah buku di `story/buku/`. `MAIN_STORY.md`, `CHARACTERS.md`, `TIMELINE.md` dan `AUDIT.md` belum ditulis ulang.

Cerita sebelumnya diarsipkan: `story/archive/STORY_BIBLE_mudik.md` dan `story/archive/STORY_BIBLE_penjaga_lampu.md`.

> "I wonder how many talented people never found out what they're capable of because they were too busy trying to survive."

## Peta dokumen

| File | Phase | Isi |
|---|---|---|
| `story/STORY_BIBLE.md` | 1, 2 | registri canon, fondasi, dunia, wilayah |
| `story/CHARACTERS.md` | 3 | semua tokoh |
| `story/TIMELINE.md` | 4 | kronologi objektif dan kebenaran semua misteri |
| `story/MAIN_STORY.md` | 5, 6 | alur per bab, dialog kunci, foreshadowing |
| `story/AUDIT.md` | 7 | cek kontinuitas dan hasilnya |
| `story/IMPLEMENTATION.md` | 8 | kebutuhan produksi: adegan, boss, mekanik, sprite, preset |

## Cara kerja dokumen ini

- Setiap keputusan berlabel **CANON**, **PROVISIONAL** atau **REJECTED**.
- Sumber setiap CANON dicatat di registri:
  - *pilihan user*: user memilih di antara opsi;
  - *pernyataan user*: user menyatakannya sendiri;
  - *rekomendasi, disetujui umum*: rekomendasi Claude yang masuk canon karena user berkata "pakai rekomendasimu saja semua tak perlu konfirmasi lagi" dan "udah gas aja semua" (2026-12-12). Bisa dibalik kapan saja; cukup bilang.
- Tidak memaksa penjelasan. Kontinuitas dijaga lewat registri dan `AUDIT.md`.
- Referensi (Until Then, A Space for the Unbound, OMORI, Your Name) hanya inspirasi rasa. Plot, karakter, sistem, adegan ikonik, dialog dan struktur twist mereka tidak dipakai.
- Trope umum boleh. Yang penting absurditasnya terasa dan maknanya jelas. Jangan memaksa ide serba baru (C22). Kritik ide diarahkan ke kejelasan makna, bukan kebaruan. Yang tetap dilarang hanya menyalin karya tertentu.
- Tanpa tanda pisah panjang di teks game maupun dokumen.

## Roadmap

| Phase | Isi | Status |
|---|---|---|
| 1 | Story Foundation | draft 1 |
| 2 | Worldbuilding | draft 1 |
| 3 | Character Bible | draft 1 |
| 4 | Master Timeline | draft 1 |
| 5 | Main Story | draft 1 |
| 6 | Narrative Details | draft 1 |
| 7 | Continuity Audit | draft 1, perbaikan sudah diterapkan |
| 8 | Implementation Docs | draft 1, kode belum disentuh |

## Registri canon

| # | Keputusan | Status | Sumber |
|---|---|---|---|
| C1 | Game: RPG fantasy side-scrolling 2D, cerita misteri, emosional, psikologis. Durasi 10 sampai 12 jam (maks 14). | CANON | pernyataan user (brief) |
| C2 | Tema: potensi yang tak pernah sempat ditemukan karena sibuk bertahan hidup. Prinsip: tidak semua orang harus hebat; tragedinya adalah tidak pernah dapat kesempatan mencari tahu. Hidup biasa tetap berharga. Tanpa menggurui. | CANON | pernyataan user (brief) |
| C3 | Satu protagonis, laki laki atau perempuan, tampilan dari wardrobe. | CANON | pernyataan user (brief) |
| C4 | Protagonis mulai tanpa harapan, membantu orang lain menemukan harapan, belajar bahwa dirinya juga layak dapat kesempatan. | CANON | pernyataan user (brief) |
| C5 | Batas sensitif: kematian tidak pernah jadi hadiah atau tiket; tidak ada glorifikasi menyakiti diri; tidak ada sembuh instan; protagonis tetap menghadapi hidup nyata saat pulang. | CANON | pernyataan user (brief) |
| C6 | Dunia fantasi: aneh, hangat, berwarna, tidak generik. Nada bergerak dari hangat, ke janggal, ke surreal dan meresahkan, ke personal. Tidak ada horor mendadak. | CANON | pernyataan user (brief) |
| C7 | Asal usul dunia tidak pernah dijelaskan. Bukan "ternyata cuma mimpi". Isinya boleh acak dan absurd. | CANON | pernyataan user |
| C8 | Absurd tapi konsisten: isi dunia bebas, tapi kejanggalan utama mengikuti pola yang bisa diamati. Yang dijelaskan hanya "apa", tidak pernah "kenapa". | CANON | pilihan user |
| C9 | Empat pola The Unfinished (lihat Dunia). | DIGANTI (C52) | pilihan user ("A + senja dari B") |
| C10 | Siklus hari memakai semua preset color grading yang ada. | CANON | pilihan user |
| C11 | The Wanderer = "Yang tidak pulang". | DIGANTI (C52) | rekomendasi, disetujui umum |
| C12 | Pintu ke dunia fantasi: tertidur kelelahan sebelum ada tindakan apa pun. | REJECTED | diganti C42 (pernyataan user) |
| C13 | Kursi makan yang selalu disiapkan untuk satu orang yang tidak pernah datang (pengganti foto terhapus). | CANON | rekomendasi, disetujui umum |
| C14 | Benda di meja saat ending adalah benda nyata yang dulu diabaikan dan kini dilihat dengan mata baru. | CANON | rekomendasi, disetujui umum |
| C15 | Combat = menghadapi yang hampir ada sampai tuntas. Yang kalah mengendap jadi benda, tidak mati. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C16 | Nama dunia: **Antahberantah**. | CANON | pilihan user |
| C17 | Lima wilayah: Padang Gantung, Kampung Jam Tujuh, Alun-alun Pesta yang Batal, Rumah Tumpuk, Tempat yang Belum Ditulis. | CANON | rekomendasi, disetujui umum |
| C18 | Bumbu kehidupan sehari-hari: cuaca menurut hari, uang kancing baju, surat diantar angin dan kadang nyasar. | CANON | rekomendasi, disetujui umum |
| C19 | Geografi: lima wilayah satu garis kiri ke kanan; Tempat yang Belum Ditulis selalu terlihat samar di ujung kanan langit. | CANON | rekomendasi, disetujui umum |
| C20 | Padang Gantung: pulau ditambat ke tiang jemuran; Bang Simpul; senja pertama; tanpa combat. | CANON | rekomendasi, disetujui umum |
| C21 | Kampung Jam Tujuh: Nek Sumi, kursi untuk dirinya yang dulu jadi ke kota, boss Juru Masak Kota, endapan kunci kamar kos, Upik. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C22 | Trope umum boleh; yang dinilai absurditas dan kejelasan makna, bukan kebaruan. | CANON | pernyataan user ("gapapasih udh umum jg yg penting absurditas dan maknanya jelas gaperlu ngide sendiri malah aneh") |
| C23 | Judul: "The Lives We Never Lived". | CANON | draft user, disetujui umum |
| C24 | Struktur: prolog, Act I sampai IV, klimaks, ending, pasca kredit. Judul act dari draft user. Kira kira 11,5 jam. | CANON | draft user, disetujui umum |
| C25 | Alun-alun Pesta yang Batal: hujan hanya di alun-alun, Pak Gagah, boss Pemusik Panggung berirama, endapan pick gitar, festival kecil akhirnya terjadi, Kelana muncul pertama kali. | DIGANTI (C52) | rekomendasi, disetujui umum ("udah gas aja semua") |
| C26 | Protagonis: nama diisi pemain, **tanpa nama default** karena bisa laki laki atau perempuan (pernyataan user). 24 tahun, kerja shift ganda di minimarket sejak lulus SMA untuk keluarga, adik bernama Nala, hobi lama menggambar. | CANON | rekomendasi, disetujui umum |
| C27 | Kejadian malam krisis: minimarket tutup (kehilangan kerja) di hari yang sama Nala diterima kuliah. Tujuan yang ia kejar tercapai, dan ia tidak punya tujuan untuk dirinya sendiri. Malam itu terjadi percobaan bunuh diri (C42). | CANON | rekomendasi, disetujui umum |
| C28 | Benda di meja (C14): set pena gambar hadiah ulang tahun dari Nala, masih terbungkus plastik. | CANON | rekomendasi, disetujui umum |
| C29 | Protagonis pernah ke Antahberantah umur 9, malam ayahnya masuk rumah sakit. Bang Simpul mengajarinya simpul tambat; Kelana mengantarnya pulang. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C30 | Upik: satu satunya penghuni yang belum punya "hampir". Menggambar tempat yang akan didatangi. Gambar terakhirnya: kamar protagonis dengan jendela terbuka, yang masih bisa terjadi. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C31 | Wanderer memperkenalkan diri sebagai Kelana; nama aslinya Damar. Dulu pengantar pulang, lalu berhenti melepas dan mulai menahan. The Unfinished miliknya: Damar yang pulang. Status hidup nyatanya tidak pernah diungkap. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C32 | Rumah Tumpuk: Mbak Tari, boss Penari Tumpuk, endapan selendang, kamar replika protagonis; yang ditahan Kelana bocor dan salah masuk pintu. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C33 | Tempat yang Belum Ditulis: lanskap sketsa berisi semua yang ditahan; boss Yang Ditahan memakai jurus semua boss sebelumnya. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C34 | Klimaks: duduk menemani versi komikus diri sendiri, ia mengendap jadi pena. Protagonis tidak memaksa Kelana pulang; Kelana: "Mungkin nanti." | DIGANTI (C52) | rekomendasi, disetujui umum |
| C35 | Pilihan "tinggal" tersedia tapi bukan ending: senja yang sama berulang dan memudar, lalu kembali ke pilihan. Tidak indah, tidak menghukum, bukan kematian. | CANON | rekomendasi, disetujui umum |
| C36 | Ending dua bagian. (a) Rumah sakit: bangun, ibu tertidur di kursi samping ranjang, Nala datang dan hanya menemani; ada jadwal kontrol ke psikolog. (b) Seminggu kemudian, kamar yang sama: kerja tetap hilang; buka jendela, bicara jujur pada Nala, buka set pena, satu garis, sarapan di kursi yang ibu siapkan. Kalimat penutup draft user. | CANON | draft user dan rekomendasi, disetujui umum |
| C37 | Pasca kredit: saat senja semua menatap ke kanan; Kelana, untuk pertama kali, menatap ke kiri. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C38 | Mekanik Duduk: tombol di dekat bangku atau orang, waktu berjalan, dialog terbuka. Cara menghadapi tanpa combat. | CANON | rekomendasi, disetujui umum |
| C39 | Menghadapi tidak harus bertarung: yang hampir ada juga bisa mengendap pelan kalau ditemani setiap hari (Bu Ratmi). Combat terjadi ketika pola 2 sudah berbahaya. | DIGANTI (C52) | rekomendasi, disetujui umum |
| C40 | Empat boss utama (Juru Masak Kota, Pemusik Panggung, Penari Tumpuk, Yang Ditahan) dan empat mini boss (Pelari, Awan Panitia, Tukang Pindahan, Pelaut Simpul). | DIGANTI (C52) | rekomendasi, disetujui umum |
| C41 | Info layanan bantuan krisis di layar awal, menu, dan setelah kredit. Nomor diverifikasi sebelum rilis. | CANON | rekomendasi, disetujui umum |
| C42 | Penyebab protagonis tiba di Antahberantah: percobaan bunuh diri dengan overdosis obat. Saat kehilangan kesadaran, ia terbangun di sana. | CANON | pernyataan user ("percobaan bunuh diri ia meminum banyak obat berencana membuatnya overdose saat kehilangan kesadaran dia terbangun disana") |
| C43 | Penanganan C42: jenis, jumlah dan asal obat tidak pernah disebut atau terbaca; tidak ada close up; tidak interaktif. Antahberantah tidak pernah digambarkan sebagai hadiah atau jalan keluar. | CANON | rekomendasi, disetujui umum |
| C45 | Percobaan ditampilkan sebagai cutscene gelap di akhir prolog ("Malam Itu"), dalam batas C43. | CANON | pernyataan user ("tampilkan aja sebagai cutscene percobaannya biar dark") |
| C46 | Opsi "Lewati adegan sensitif" di peringatan konten dan menu: cutscene C45 diganti layar gelap dengan suara saja. | CANON | rekomendasi, disetujui umum |
| C44 | Peringatan konten (trigger warning) di awal game: depresi, percobaan bunuh diri, overdosis. | CANON | pernyataan user ("kasih triggerwarn aja nanti") |
| C47 | Rupa yang hampir ada: wajahnya berhenti di umur saat jalan itu ditinggalkan, bajunya baju hidup yang tidak jadi (Pelari: Pak Pos muda bernomor dada; Nek Sumi umur 17 berbaju bepergian, lalu berseragam koki). Padat dan bisa disentuh, bukan bayangan, hantu, atau kenangan. | DIGANTI (C52) | rekomendasi, disetujui user ("pakai rekomendasimu") |
| C48 | Cara protagonis tahu aturannya di Bab 2: Pak Pos menyebutnya santai setelah Pelari mengendap ("Yang hampir. Biasa itu, Nak. Tiap orang sini kadang punya. Kalo nggak diurus, bikin lupa."), dan stiker bunga pudar di kursi biru muda juga ada di tas jinjing perempuan di ujung kampung. Tebakan protagonis tentang Nek Sumi berasal dari dua hal itu ditambah gumaman Jalan Kenanga dan nama Upik yang terlupa. | DIGANTI (C52) | rekomendasi, disetujui user ("pakai rekomendasimu") |
| C49 | Penghuni kenal "yang hampir" miliknya sendiri begitu melihatnya, dan tahu aturannya. Yang hilang lebih dulu justru pengetahuan itu: makin dekat, makin lupa, sampai lupa pernah minta tolong. Pak Pos langsung bilang "Waduh. Punyaku. Pantes." dan minta protagonis menahannya, lalu kalimatnya putus saat Pelari maju selangkah. | DIGANTI (C52) | diskusi dengan user, disetujui ("boleh implementasikan hasil diskusi kita") |
| C50 | Sebelum protagonis datang, "yang hampir" tidak dikalahkan dengan bertarung. Penghuni menenangkannya dengan kebiasaan sehari hari (Pak Pos lari keliling antar surat tiap pagi, Bu Ratmi menemani), atau Kelana menahannya. Kalau kebiasaan itu putus, ia menyusul. Penghuni jarang bisa mendorongnya; protagonis bisa, dan alasannya belum dijawab (Pak Pos: "Kamu kok bisa, Nak?"). | DIGANTI (C52) | diskusi dengan user, disetujui ("boleh implementasikan hasil diskusi kita") |
| C51 | Kenapa kebiasaan menenangkan: "yang hampir" mendekat karena hidup itu ingin dijalani. Kebiasaan yang menjalani sepotong kecil darinya (Pak Pos tetap berlari tiap pagi) membuatnya cukup mengikuti dari jauh, tidak mengejar. Ia tidak mengendap karena pemiliknya tidak pernah menoleh dan mengakuinya (Bu Ratmi mengakui, jadi miliknya mengecil). Mengendap terjadi saat pemiliknya menghadapinya sampai tuntas: Pak Pos menyebut nomornya, mengaku tidak pernah menengok, lalu membiarkannya lari ke arah kota; ia mengendap sambil berlari. Combat protagonis membuat pertemuan itu mungkin; yang membuatnya tuntas adalah pemiliknya. | DIGANTI (C52) | diskusi dengan user, disetujui ("boleh") |
| C52 | **Revisi Kelabu.** Konsep "yang hampir" (The Unfinished) diganti total dengan Kelabu, karena aturannya membingungkan. Konsep lama diarsipkan di `story/archive/yang_hampir/`. | CANON | pernyataan user ("ganti total aja konsep yang hampir"), konsep dipilih user ("iya buat dulu cerita lengkap") |
| C53 | Kelabu: kabut abu abu yang datang dari ujung kanan. Yang kena tetap bekerja, tapi lupa apa yang ia suka. Kesukaan itu jadi makhluk abu abu tanpa wajah berbentuk kesukaan itu, mengikuti pemiliknya dan mengambil ingatan lain (nama jalan, nama orang). Dikalahkan, ia pecah jadi warna, pemiliknya ingat lagi, dan satu benda kecil kesukaannya tertinggal. | CANON | rekomendasi, disetujui user |
| C54 | Kelabu datang bersama orang dari dunia nyata yang sangat capek. Kelabu yang menyebar sekarang datang bersama protagonis; Kelabu lama milik Kelana sudah diam dan mengendap di Rumah Tumpuk. Kelana menegaskan: "Capek itu bukan salah." | CANON | rekomendasi, disetujui user |
| C55 | Pena: pena gambar paling tipis dari set hadiah Nala ada di saku protagonis di Antahberantah, plastiknya sobek; ia tidak ingat membukanya. Setiap makhluk Kelabu yang pecah memberi satu tetes warna. Warna adalah kemampuan: merah garis luncur (Pelari), kuning garis cahaya (Juru Masak), biru garis perisai (Awan), hijau garis tangga (Pemusik), jingga (Penari), ungu (Pelaut). Di rumah, set penanya masih lengkap dan terbungkus. | CANON | rekomendasi, disetujui user |
| C56 | Pola kesukaan: setiap warga dulu punya mimpi besar yang tidak jadi, tapi tetap mengerjakan sepotong kecilnya untuk senang (Pak Pos lari pagi, Pak Gagah main gitar di pos, Mbak Tari menari sendirian). Kelabu mengambil potongan kecil itu. Bu Ratmi tidak kena karena tetap bernyanyi tiap malam: "Kelabu nggak doyan yang masih dikerjain tiap hari. Walau dikit. Walau jelek." | CANON | rekomendasi, disetujui user |
| C57 | Boss baru: Pelari Abu (mini, Pak Pos), Juru Masak Abu (Nek Sumi, sendok kayu berstiker bunga), Awan Abu (mini, Pak Lurah, peluit kuning), Pemusik Abu (Pak Gagah, pick gitar), Penari Abu (Mbak Tari, selendang jingga), Pelaut Abu (mini, Bang Simpul, jangkar kecil), boss akhir Si Lelah. | CANON | rekomendasi, disetujui user |
| C58 | Kursi biru Nek Sumi: kursi untuk dirinya sendiri, ditaruh saat buka warung umur 17 supaya ingat duduk dan makan. Kelabu membuatnya lupa itu untuk siapa. Setelah Juru Masak Abu pecah: "Oh. Itu buat aku, ya." Cermin kursi yang Ibu siapkan untuk protagonis. | CANON | rekomendasi, disetujui user |
| C59 | Si Lelah: protagonis sendiri berseragam minimarket, abu abu, menghitung uang logam di minimarket di tengah kota di atas kura-kura (gambar terakhirnya umur 17). Tidak bisa dikalahkan dengan dipukul; setiap pukulan memucatkan protagonis. Selesai ketika protagonis berhenti, duduk di sebelahnya, dan berkata "Aku capek." Si Lelah: "Aku juga." Kelabu berhenti mengalir tapi tidak hilang; capeknya ikut pulang. | CANON | rekomendasi, disetujui user |
| C60 | Kelana (Damar) datang 20 tahun lalu; Kelabunya memakan semua kesukaannya, jadi ia "aman" karena tidak suka apa apa lagi, dan tidak pernah berwarna. Ia mengajak tinggal. Setelah bercerita soal sayur asem ibunya, muncul hijau kacang panjang di manset jaketnya. "Mungkin nanti." | CANON | rekomendasi, disetujui user |
| C61 | Umur 9 protagonis nyasar ke Padang Gantung; Bang Simpul mengajarinya simpul tambat dan mengantarnya ke ujung kiri padang: "Pulang sana, ada yang nungguin." Diulang di akhir. Upik tidak pernah kena Kelabu: "Upik belum sempet capek." | CANON | rekomendasi, disetujui user |
| C62 | Surat kosong dari Pak Pos ("Berarti kamu yang nulis") dan pasca kredit baru: Kelana minta Nek Sumi masak sayur asem dan, saat senja, tidak ikut menatap ke kanan. | CANON | rekomendasi, disetujui user |
| P4 | Kalimat penutup: "Maybe I don't know what tomorrow will bring." "But I think... I'd like to find out." Versi Indonesia di `MAIN_STORY.md`; bahasa final teks game belum diputuskan. | PROVISIONAL | draft user |
| P5 | Pemetaan color grading per adegan (lihat `IMPLEMENTATION.md`). | PROVISIONAL | rekomendasi |
| P6 | Detail mini boss (nama, jurus, endapan). | PROVISIONAL | rekomendasi |
| P7 | Lagu lama di malam krisis: lagu original buatan sendiri, judul kerja "Lagu Jam Tujuh". | PROVISIONAL | rekomendasi |
| R1 | Premis "Penjaga Lampu" dan twistnya (terlalu dekat dengan Shadow of the Colossus). | REJECTED | diganti brief baru |
| R2 | Foto keluarga dengan satu wajah terhapus (terlalu dekat dengan OMORI). | REJECTED | diganti C13 |
| R3 | Wanderer sebagai versi lain atau alter ego protagonis. | REJECTED | rekomendasi, disetujui umum |
| R4 | Nama dunia "The Somewhere", "The Dream Between", "Negeri Entah". | REJECTED | diganti C16 |
| R5 | Antahberantah sebagai pikiran protagonis atau dunia buatannya. | REJECTED | melanggar C7 dan terlalu dekat dengan referensi |

---

# PHASE 1: Story Foundation

## Premise

Di malam terberatnya, seseorang yang sudah berhenti membayangkan masa depan mencoba mengakhiri hidupnya. Saat kesadarannya hilang, ia terbangun di padang rumput di bawah pulau pulau yang melayang. Di dunia ini, hidup yang hampir terjadi milik para penghuninya muncul sebagai sesuatu yang bisa dilihat dan disentuh. Sambil menolong mereka berdamai dengan hidup yang tak pernah sempat mereka jalani, ia didekati seseorang yang juga dulu datang dari dunia nyata, dan tidak pernah pulang.

## Tema dan prinsip

- Pertanyaan inti: berapa banyak orang yang tidak pernah tahu bisa jadi apa, karena terlalu sibuk bertahan.
- Game tidak berkata "kamu pasti bisa jadi hebat". Yang dikatakan: kamu layak dapat kesempatan untuk mencari tahu, dan hidup biasa yang kamu jalani juga nyata dan berharga.
- Yang hampir ada tidak dibuang. Ia diakui, lalu dilepas.
- Tidak menggurui: pesan datang dari pilihan, benda, dan orang, bukan dari ceramah.

## Emotional core

- Rasa utama: kehilangan sesuatu yang tidak pernah dimiliki.
- Penyeimbang: hangat dan lucu. "Dunia ini harus terasa hidup, bukan museum berisi orang orang sedih."
- Kalimat kunci Act III: "Kadang orang hanya butuh ditemani."
- Pembeda halus yang dipegang seluruh game: **yang hampir terjadi** (masa lalu, dilepas) dan **yang masih bisa terjadi** (masa depan, gambar terakhir Upik).

## Protagonis (ringkas; lengkap di `CHARACTERS.md`)

- **Kontradiksi:** pandai menyalakan harapan orang lain, tidak bisa membayangkan masa depannya sendiri.
- **Kelemahan:** merasa bertanggung jawab atas bahagia semua orang; tidak bisa menerima tidak bisa menolong semua; mengabaikan perasaannya sendiri; mendorong harapan pada orang yang hanya ingin didengar.
- **Arc:** dari "aku menolong supaya tidak perlu melihat diriku" ke "aku juga layak dapat kesempatan".
- **Kejadian spesifik (C27):** biasa dan bisa dikenali. Bukan tragedi besar.

## Opening (penanganan sensitif)

- **Peringatan konten (C44)** sebelum game dimulai, dengan info layanan bantuan krisis (C41).
- Prolog di dunia nyata, bercerita lewat lingkungan.
- **Penyebab (C42):** percobaan bunuh diri dengan overdosis obat. Ia kehilangan kesadaran dan terbangun di Antahberantah.
- **Cutscene "Malam Itu" (C45)** di akhir prolog: gelap dan berat, ditampilkan apa adanya. Detail adegannya di `MAIN_STORY.md` bab 0.
- **Batas yang tetap dipegang (C43):**
  - jenis, jumlah dan asal obat tidak pernah disebut, tidak ada label yang terbaca, tidak ada hitungan;
  - tidak ada close up obat di tangan atau saat menelan; kamera lebar, siluet;
  - cutscene, bukan gameplay: pemain tidak pernah menekan tombol untuk tindakan itu;
  - musik tidak membesar atau terdengar indah; lagu lama terdengar tipis dan pecah;
  - tidak ada kata "berhasil" atau "gagal" untuk percobaan itu;
  - opsi melewati adegan (C46).
- **Setelahnya:** bunyi monitor menembus Antahberantah (bab 7), Kelana menyebutnya pelan (bab 9), protagonis bangun di rumah sakit (bab 11).
- **Antahberantah bukan hadiah.** Dunianya hangat, tapi Kelana adalah bukti bahwa tidak pulang itu tidak indah. Kunjungan umur 9 (C29), yang terjadi karena tertidur sendirian, menunjukkan dunia ini tidak hanya didatangi lewat percobaan.
- **Pilihan tinggal** sekarang berarti tidak bangun. Karena itu ia tetap bukan ending (C35), dan sekuensnya tidak boleh indah.
- **Krisisnya tetap menunggu saat ia pulang (C5):** rumah sakit, keluarga yang ketakutan, kerja yang hilang, dan bantuan yang dimulai, bukan sembuh.

## Dunia

Nama: Antahberantah (C16). Asal usul tidak dijelaskan (C7).

**Absurd tapi konsisten (C8).** Isi dunia boleh aneh tanpa alasan. Yang wajib konsisten hanya The Unfinished.

**Empat pola The Unfinished (C9):**
1. Hidup yang hampir terjadi muncul secara fisik di dekat orang yang menyesalinya.
2. Kalau dibiarkan, ia perlahan menimpa ingatan orang itu.
3. Kalau dihadapi sampai tuntas, ia mengendap jadi benda kecil, dan orang itu utuh kembali.
4. Setiap senja, semua penghuni menatap ke satu arah: Tempat yang Belum Ditulis.

**Rupa (C47):** wajah yang hampir ada berhenti di umur saat jalan itu ditinggalkan; bajunya baju hidup yang tidak jadi. Ia padat dan bisa disentuh. Penghuni menyebutnya "yang hampir" dengan santai (C48). Pemiliknya kenal dan tahu aturannya, sampai jarak membuatnya lupa (C49). Sehari hari ia ditenangkan lewat kebiasaan; bertarung itu jarang (C50).

**Penjelasan "menghadapi" (C39):** menghadapi bisa lewat combat atau lewat ditemani pelan pelan setiap hari. Combat terjadi ketika pola 2 sudah berbahaya dan tidak ada waktu.

**Yang ditahan (C31, C32):** Kelana bisa membawa yang hampir ada ke Tempat yang Belum Ditulis sebelum ia mengendap. Yang ditahan tidak menimpa ingatan pemiliknya, tapi pemiliknya juga tidak pernah utuh. Kalau terlalu banyak, yang ditahan bocor dan mencoba pulang ke pemiliknya. Di Rumah Tumpuk pintunya tertukar, jadi ia salah masuk.

Pemain hanya pernah tahu "apa". "Kenapa" tidak pernah dijawab.

## Central conflict: Kelana, "Yang tidak pulang" (C11, C31)

- Datang dari dunia nyata kira kira 20 tahun lalu, di malam yang sama beratnya, dan tidak pernah kembali.
- Dulu mengantar orang yang nyasar pulang. Bertahun tahun sendirian membuatnya berhenti melepas; ia mulai menahan yang hampir ada supaya tidak mengendap, karena baginya melepas berarti kehilangan untuk kedua kali.
- Ingin protagonis tinggal. Motifnya bukan jahat: ia kesepian, dan ia sungguh percaya tinggal itu lebih baik.
- Batas sensitif: tidak pernah dikatakan ia sudah mati; hidup nyatanya "berhenti" dan tidak digambarkan indah; pilihan tinggal bukan ending (C35).
- Ia bukan versi lain protagonis (R3).

## Central mystery

Kebenaran lengkap dan kronologinya di `TIMELINE.md`.

| Misteri | Objective truth | Player knowledge | Character knowledge | Revelation point |
|---|---|---|---|---|
| The Unfinished | Empat pola C9. Kenapa ada: tidak pernah dijelaskan. | Act I samar; Act II pola 1 dan 3 jelas; Act III pola 2 meresahkan; Act IV pola 4. | Penghuni menganggapnya biasa. Kelana tahu keempat pola. | Bertahap, tidak ada adegan penjelasan. |
| Bang Simpul "pernah bertemu" | Protagonis pernah datang umur 9; Bang Simpul mengajarinya simpul tambat (C29). | Prolog: simpul aneh di kardus. Bab 1: tangan protagonis hafal simpul. Bab 9: Bang Simpul ingat. | Bang Simpul merasa kenal, lupa dari mana. Protagonis lupa sama sekali. | Bab 9, setelah Pelaut Simpul mengendap. |
| Kursi untuk satu orang | Untuk Nek Sumi sendiri, versi yang dulu jadi ke kota belajar masak. | Petunjuk: kursi ukuran remaja, nasi uduk kesukaan masa remaja, nama jalan kota. | Nek Sumi tidak tahu. Warga menjadikannya lelucon. | Bab 2, setelah Juru Masak Kota mengendap. |
| Upik menggambar tempat | Upik belum punya "hampir"; ia menggambar tempat yang akan didatangi seseorang. Kenapa ia bisa: tidak dijelaskan (C30). | Bab 2 gambar alun-alun; bab 6 gambar kamar di puncak tumpukan; klimaks gambar kamar nyata dengan jendela terbuka. | Upik menganggapnya biasa: "Upik cuma gambar yang kelihatan." | Bertahap; puncaknya di klimaks. |
| Kamar replika | Hidup yang hampir terjadi milik protagonis: versi yang jadi komikus. Ia mengikuti protagonis dan makin dekat. | Bab 4: lapak kosong "Gambar Tempat Khayalan". Bab 8: kamar replika. | Protagonis menolak mengenalinya, lalu mengenali. | Bab 8, tuntas di klimaks. |
| Kenapa protagonis bisa ada di Antahberantah | Percobaan bunuh diri, overdosis obat (C42). Ia tidak sadar di rumah sakit selama seluruh petualangan. | Prolog: cutscene "Malam Itu". Bab 7: bunyi monitor dan bau antiseptik. Bab 9: Kelana menyebutnya. | Protagonis tahu tapi menghindar. Kelana tahu sejak awal. Penghuni tidak tahu dan tidak bertanya. | Pemain tahu sejak prolog; bab 9 diucapkan di Antahberantah, bab 11 bangun. |
| Identitas Wanderer | Damar, dari dunia nyata, dulu pengantar pulang. The Unfinished miliknya: Damar yang pulang. | Bab 3 muncul; bab 5 "Sayang, ya"; bab 8 mengajak tinggal; bab 9 pesan suara dan nama asli. | Ia lupa hampir seluruh hidup nyatanya (pola 2 pada dirinya), kecuali pesan suara adiknya. | Bab 9. |
| Kenapa Bang Simpul "nggak ada yang nyangkut" | Hidupnya yang hampir jadi pelaut sudah lama ditahan Kelana, jadi tidak pernah muncul di dekatnya. | Bab 1 ia bilang begitu dan bersenandung lagu laut; bab 9 Pelaut Simpul. | Bang Simpul tidak tahu. | Bab 9. |

## Player experience

**Tiga lapisan:** petualangan (eksplorasi, boss, benda), misteri (pola yang bisa ditebak), kisah manusia (penghuni dengan hidup, humor dan penyesalan sendiri).

**Progresi nada dan color grading:**

| Bagian | Nada | Preset |
|---|---|---|
| Prolog | berat, sunyi | Neutral; Vintage untuk kilasan masa kecil |
| Act I | hangat, lucu | Natural, Golden; Sunset saat kejanggalan |
| Act II | aneh, melankolis | Night, Rainy |
| Act III | surreal, meresahkan | Dark fantasy |
| Act IV dan klimaks | personal | Dreamlike |
| Ending | jujur, kecil | Neutral |

Siklus hari di Antahberantah memakai semua preset (C10). Senja selalu jadi momen pola 4.

## Gameplay yang terhubung cerita

- **Combat (C15):** menghadapi yang hampir ada sampai tuntas. Yang kalah mengendap jadi benda kecil, tidak mati, tidak berdarah.
- **Boss (C40):** hidup yang hampir terjadi milik penghuni. Mekaniknya diambil dari hidup itu. Sprite boss = sprite pemiliknya dengan kostum hidup yang lain.
- **Benda endapan:** collectible yang membuka ingatan dan dialog baru.
- **Duduk (C38):** beberapa orang tidak butuh dilawankan apa pun, hanya butuh ditemani. Memaksa combat atau nasihat pada mereka adalah kelemahan protagonis yang bisa dimainkan.
- **Arah:** sepanjang game protagonis berjalan ke kanan, ke arah tatapan senja. Pulang adalah berjalan ke kiri.

---

# PHASE 2: Worldbuilding

## Antahberantah

- Nama dari ungkapan "negeri antah-berantah": tempat yang tidak diketahui letaknya.
- Penghuni menyebutnya biasa saja, seperti orang menyebut kampungnya sendiri. Tidak ada yang bercanda soal nama itu.
- Penghuni punya sejarah sendiri di dunia ini, termasuk "kota" yang sering disebut tapi tidak pernah dikunjungi. Tidak dijelaskan di mana.
- Penghuni tidak menua dengan jelas. Tidak ada yang mempersoalkannya.

## Kehidupan sehari-hari (C18)

Bumbu, bukan sistem. Boleh ditambah kapan saja selama tidak menabrak empat pola.
- Cuaca menurut hari: hujan turun ke atas setiap Selasa; Kamis berangin sampai topi orang tertukar.
- Uang berupa kancing baju. Kancing jas lebih mahal dari kancing kemeja.
- Surat diantar angin, dan kadang nyasar ke orang yang salah. Membaca surat nyasar dianggap sopan asal dibalas.
- Semua orang tahu senja itu "jamnya", seperti orang tahu waktu sholat atau jam pulang kerja.

## Geografi (C19)

- Lima wilayah tersambung satu garis dari kiri ke kanan.
- Tempat yang Belum Ditulis selalu terlihat samar di ujung kanan langit dari wilayah mana pun.
- Pemain selalu melihat tujuan akhir, tanpa tahu artinya.

## Lima wilayah

| Wilayah | Act | Ciri absurd | Pola | Boss | Mini boss | Preset |
|---|---|---|---|---|---|---|
| Padang Gantung | prolog akhir, Act I | Pulau melayang ditambat ke tiang jemuran | senja (4) | tidak ada | tidak ada | Natural, Sunset |
| Kampung Jam Tujuh | Act I | Semua jam pukul tujuh, warga selalu "baru mau sarapan" | 1 samar, 2, 3 | Juru Masak Kota | Pelari | Golden, Sunset |
| Alun-alun Pesta yang Batal | Act II | Festival abadi yang tak pernah terjadi, hujan hanya di alun-alun | 1 dan 3 jelas, C39 | Pemusik Panggung | Awan Panitia | Night, Rainy |
| Rumah Tumpuk | Act III | Rumah saling menumpuk, pintu tertukar | 2 meresahkan, bocoran | Penari Tumpuk | Tukang Pindahan | Dark fantasy |
| Tempat yang Belum Ditulis | Act IV | Lanskap sketsa yang belum selesai | 4 terjawab "apa"-nya | Yang Ditahan | Pelaut Simpul | Dreamlike |

## Padang Gantung (C20)

- **Rupa:** padang rumput luas. Pulau pulau kecil melayang, ditambat tali ke tiang jemuran supaya tidak hanyut. Di beberapa pulau ada jemuran baju yang tidak jelas milik siapa.
- **Bang Simpul:** penjaga tali. Tiap pagi mengencangkan tambatan sambil mengomel soal angin. Menyapa protagonis "kok baru balik?".
- **Senja pertama:** semua penghuni berhenti dan menatap ke kanan. Bang Simpul: "Udah jamnya."
- **Tanpa combat.** Jam pertama dibiarkan hangat.
- **Di akhir game:** Bang Simpul melepas tambatan terakhir untuk protagonis berjalan pulang ke kiri.

## Kampung Jam Tujuh (C21)

- **Rupa:** warung, kabel jemuran, kucing. Semua jam pukul tujuh; waktu tetap berjalan. Jam tujuh hanya kebiasaan, tanpa makna simbolis.
- **Nek Sumi** dan kursi untuk satu orang. The Unfinished miliknya: perempuan muda berbaju bepergian di ujung kampung saat senja.
- **Pola 2:** Nek Sumi lupa nama anak anak, ingat dapur kota yang tidak pernah ia lihat.
- **Boss Juru Masak Kota:** piring terbang (shot), sabetan pisau (slash), panci raksasa (slam). Endapan: kunci kamar kos.
- **Mini boss Pelari:** milik Pak Pos. Endapan: nomor dada lomba lari.
- **Upik** tinggal di sini.
- **Setelah tuntas:** kursi itu sekarang diduduki Upik setiap pagi.

## Alun-alun Pesta yang Batal (C25)

- **Rupa:** lampion, panggung, bendera kecil, lapak dengan papan "besok buka". Hujan hanya turun di alun-alun; lima langkah di luarnya kering. Warga latihan tiap malam untuk festival yang selalu "besok".
- **Pak Gagah:** menjaga panggung kosong dari tidak ada apa apa. The Unfinished miliknya: Pemusik Panggung.
- **Pola 2:** Pak Gagah lupa cara memegang pedang, jarinya hafal kunci gitar.
- **Boss Pemusik Panggung:** semua serangan mengikuti ketukan gendang yang terdengar. Nada terbang (shot), sabetan gitar (slash), pukulan gendang besar (slam). Endapan: pick gitar.
- **Mini boss Awan Panitia:** milik Pak Lurah, yang menunggu "waktu yang pas" untuk festival sampai waktunya lewat. Endapan: peluit panitia. Setelah ini, hujannya berhenti.
- **Bu Ratmi (C39):** penjual lapak. Hidupnya yang hampir jadi penyanyi duduk di sebelahnya sebesar kucing, mengecil tiap tahun karena ia temani setiap hari. Ia tidak mau ditolong.
- **Lapak kosong:** papan "Gambar Tempat Khayalan, 1 kancing". Milik protagonis (foreshadowing).
- **Festival kecil** akhirnya terjadi. Pak Gagah memainkan satu lagu, tidak terlalu bagus, dan semua bertepuk tangan, kecuali Kelana.

## Rumah Tumpuk (C32)

- **Rupa:** rumah rumah saling menumpuk ke atas seperti kardus pindahan. Pintu tertukar: buka pintu dapur sendiri, keluar di kamar tetangga. Semakin ke atas, semakin sunyi.
- **Kejanggalan:** yang ditahan Kelana bocor ke sini dan salah masuk pintu. Warga mulai ingat hidup orang lain: seorang bapak yakin ia punya tiga anak yang bukan anaknya.
- **Yang sudah mengendap aman:** Nek Sumi dan Pak Gagah yang datang berkunjung tidak ikut tertukar.
- **Mbak Tari:** hampir jadi penari, takut ditonton. The Unfinished miliknya menari menembus kamar kamar dan menukar pintu.
- **Boss Penari Tumpuk:** muncul dari pintu kiri atau kanan (teleport), putaran sabetan (slash beruntun), perabot jatuh (slam). Endapan: selendang.
- **Mini boss Tukang Pindahan:** milik Pak Rusdi, yang hampir pindah ke "kota" tapi telat daftar. Kardus dilempar (shot), dorongan (slash), lemari jatuh (slam). Endapan: tiket yang tanggalnya sudah lewat.
- **Kamar replika** di puncak tumpukan (lihat `MAIN_STORY.md` bab 8).

## Tempat yang Belum Ditulis (C33)

- **Rupa:** lanskap seperti sketsa pensil; garis bantu masih terlihat, warna belum diisi. Semakin jauh, semakin putih.
- **Isinya:** semua yang ditahan Kelana selama bertahun tahun, berdiri diam seperti patung yang menunggu: pelaut, pengantin, guru, pembalap, pemain bola, dan seterusnya.
- **Damar yang pulang:** satu sosok di tepi kiri yang menghadap ke kiri, satu satunya yang tidak menatap ke kanan saat senja. Kelana tidak pernah mau melihatnya.
- **Mini boss Pelaut Simpul:** milik Bang Simpul, ditahan paling lama. Tali (slash), jangkar (slam), simpul terlempar (shot). Endapan: jangkar kecil.
- **Boss Yang Ditahan:** gumpalan yang hampir ada, memakai jurus semua boss sebelumnya bergiliran. Bukan Kelana; Kelana tidak pernah bertarung.
- **Pola 4 terjawab "apa"-nya:** pemain akhirnya melihat apa yang ditatap penghuni setiap senja: tempat yang penuh hidup yang belum selesai. Kenapa mereka menatap: tidak dijelaskan, dan mereka tetap menatap setelah semuanya mengendap.

## Bisa diubah user kapan saja

- Semua nomor di registri. Yang paling layak dipertimbangkan ulang: bahasa final teks game (P4), nama nama NPC, detail mini boss (P6).
