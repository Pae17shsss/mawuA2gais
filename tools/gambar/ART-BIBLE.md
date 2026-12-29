# Art bible gambar Mocktest (draf 1)

Pegangan untuk membuat ulang 75 lukisan Mocktest Terverifikasi agar terlihat lebih bagus dan lebih realistis, tetapi tetap adil sebagai soal ujian. Daftar lukisan, teks alt, dan prompt tiap gambar ada di `manifest.json` dan `PROMPT.md` (keduanya dibuat oleh `node tools/gambar/manifest.mjs`). Latar riset ada di `reports/Ilustrasi realistis Mocktest TOCFL.md`.

Status draf: **menunggu persetujuan pemilik**. Bagian yang paling perlu dicek: palet, tokoh tetap, dan larangan.

## 1. Gaya: semi-realistis yang bersih

Yang dikejar adalah gambar yang **langsung dikenali di ukuran kecil**, bukan gambar yang mirip foto. 69 dari 84 gambar tampil sebagai opsi kecil (sekitar 110 px di HP) yang dibandingkan berdampingan, jadi siluet yang jelas dan tiga opsi yang tampak sekeluarga lebih penting daripada detail.

- Proporsi tubuh dan perspektif yang benar, pose wajar.
- Bayangan lembut 2–3 nada (cel shading halus), tanpa bayangan dramatis.
- Garis tipis abu-abu hangat (`#5b5249`), tidak hitam pekat.
- Satu subjek di tengah, mengisi sekitar 60% bidang gambar.
- Latar tipis dan agak pudar: cukup memberi tahu tempatnya, tidak ikut bercerita.
- Bukan foto, bukan render 3D mengilap, bukan anime, bukan kartun berkepala besar.

## 2. Palet

| Peran | Warna | Hex |
|---|---|---|
| Latar dasar | putih gading | `#fbf8f2` |
| Biru utama | biru kalem | `#4d7cc7` |
| Hijau | sage | `#7fae8a` |
| Netral hangat | pasir | `#e9d6b5` |
| Aksen (satu benda saja) | koral | `#e8765f` |
| Garis | abu-abu hangat | `#5b5249` |

Kulit memakai rentang alami (kuning langsat, sawo matang, kuning terang). Jangan memakai merah dan hijau sebagai satu-satunya pembeda dua opsi, karena sebagian pelajar buta warna.

## 3. Kamera dan cahaya

- Kamera setinggi mata orang dewasa, lensa normal (tidak fish-eye), sedikit dari depan-samping.
- Cahaya siang lembut dari kiri atas di semua gambar. Adegan malam tidak dipakai di bank soal sekarang.
- Format 4:3 mendatar. Sisakan ruang kosong sekitar 15% di **pojok kanan atas**: di situ kode menaruh badge jam, harga, atau hari.

## 4. Tokoh tetap

Setiap tokoh selalu tampil dengan wajah, rambut, dan pakaian yang sama di semua gambar. Buat **lembar tokoh** (depan, samping, tiga perempat, satu pose aksi) sebelum gambar soal, lalu lampirkan lembar itu sebagai referensi setiap kali tokoh muncul.

| Kode | Ikon | Deskripsi (untuk prompt) |
|---|---|---|
| BOY | `boy` | Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers |
| GIRL | `girl` | Taiwanese girl about 8, shoulder-length black hair with a small clip, light-green dress |
| MAN | `man` | Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers |
| WOMAN | `woman` | Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers |
| GRANDPA | `old_man` | Taiwanese man about 70, short grey hair, glasses, brown vest over a white shirt |
| GRANDMA | `old_woman` | Taiwanese woman about 70, short grey permed hair, purple floral blouse, small handbag |
| TEACHER | `teacher` | Taiwanese woman about 45, bob haircut, navy blazer, holding a book |
| STUDENT | `student` | Indonesian university student about 20, light-blue hijab, white long-sleeve blouse, backpack |
| DOCTOR | `doctor` | Taiwanese man about 50, white coat, stethoscope, short hair with grey temples |
| FAMILY | `family` | MAN, WOMAN, BOY and GIRL together |

Ciri pembeda antartokoh harus terbaca dari siluet saja: tinggi badan, potongan rambut, dan satu warna pakaian. Uji dengan memperkecil lembar tokoh ke lebar 110 px.

## 5. Lokasi

| Latar | Deskripsi |
|---|---|
| `home` | Ruang tamu apartemen Taiwan sederhana: lantai kayu terang, jendela, sofa kecil |
| `street` | Jalan tenang dengan ruko rendah, arkade (騎樓) samar di belakang, tanpa papan nama terbaca |
| `park` | Taman kota: rumput, satu pohon, bangku |
| `rain` | Luar ruangan saat hujan: langit abu-abu terang, garis hujan halus |
| `shop` | Toko lingkungan kecil: rak, meja kasir, tanpa logo minimarket |
| `school` | Ruang kelas: papan tulis polos, meja siswa |
| `polos` | Latar putih gading polos dengan bayangan lantai tipis |

## 6. Pelat kosong: detail penentu jawaban digambar kode

Jarum jam, harga, waktu, hari, dan tulisan Mandarin **tidak boleh dilukis**. Lukisan menyediakan permukaan kosong; app menggambar isinya sebagai SVG di atas lukisan. Alasannya: model gambar sering salah (jam 10:10, huruf rusak), satu lukisan bisa dipakai beberapa opsi yang hanya beda waktu atau harga, dan teks tetap terbaca pembaca layar.

- Jam: muka jam kosong, tanpa jarum dan angka. Catat posisi pusat dan jari-jarinya di `overlay.jam` manifest (`{"x":0.5,"y":0.4,"r":0.12}`, nilai 0–1 terhadap lebar dan tinggi) bila jarum analog ingin digambar kode.
- Label harga, tiket, papan nama: bentuk polos tanpa tulisan.
- Rambu arah: papan polos dengan panah padat sederhana.

## 7. Set tiga opsi

| Tipe | Jumlah | Cara membuat |
|---|---|---|
| `satu-detail` | 14 | Buat opsi pertama, lalu **sunting gambar itu** untuk opsi lain. Hanya detail yang disebut yang berubah; tokoh, kamera, cahaya, latar tetap. |
| `kategori` | 7 | Tiga adegan berbeda, tetapi tokoh, kamera, cahaya, dan kerapatan detail sama. |
| `overlay` | 2 | Cukup satu lukisan; perbedaannya badge yang digambar kode. |

Tiga opsi harus sama "rapinya". Opsi yang lebih detail, lebih terang, atau lebih besar membocorkan jawaban.

## 8. Larangan

- Tidak menjiplak, menelusuri, atau meniru komposisi gambar dari buku dan mocktest TOCFL, serta tidak memakai logo atau tata letak bukletnya. Yang ditiru hanya pola soal.
- Tidak ada teks, angka, logo, watermark, atau gelembung bicara di dalam lukisan.
- Tidak ada merek (7-Eleven, FamilyMart, Taipei Metro, logo kendaraan).
- Tokoh tidak dikarikaturkan menurut ras atau agama; tidak ada peran yang stereotip.
- Saran pemilik: hindari hidangan babi sebagai rujukan kunci soal.

## 9. File master

- PNG atau WebP lossless, 4:3, minimal **1152 × 864** (ukuran salinan Gemini; ukuran terbesar di app 720 × 540), sRGB, tanpa transparansi.
- Nama file = kunci di manifest + `.png`, misalnya `street__old_woman+bus.png`, disimpan di `tools/gambar/master/`.
- Folder `master/` tidak masuk git (terlalu besar). Folder proyek ada di OneDrive, jadi tetap tercadang. Yang masuk git hanya paket hasil kemas di `gambar/`.

## 10. Alur kerja

1. Buat lembar tokoh BOY, WOMAN, GRANDMA, dan STUDENT dulu (paling sering dipakai).
2. Uji coba enam gambar: satu di tiap latar `street`, `shop`, `home`, `school`, satu jam, satu harga. Tambah satu set `satu-detail` lengkap (misalnya `L1-6`: kereta / bus / mobil).
3. Simpan hasilnya ke `tools/gambar/master/`, ubah statusnya di `manifest.json` menjadi `"draf"`, lalu jalankan `node tools/gambar/cek.mjs` dan buka `tools/gambar/lembar.html`.
4. Tinjau di HP dengan daftar di bawah. Yang lolos diubah menjadi `"disetujui"`.
5. `node tools/gambar/kemas.mjs` mengemas semua gambar berstatus `disetujui` ke paket app. Gambar lain tetap memakai SVG lama.

## 11. Daftar tinjauan per gambar

1. Subjek langsung dikenali di lebar 110 px.
2. Tidak ada teks, angka, atau logo yang terlukis.
3. Tokoh sama dengan lembar tokohnya.
4. Kamera, cahaya, dan latar sama dengan opsi lain di setnya.
5. Hanya satu dimensi yang berbeda dari opsi lain (untuk set `satu-detail`).
6. Tidak ada benda di latar yang kebetulan cocok dengan kalimat pengecoh.
7. Pojok kanan atas cukup kosong untuk badge, bila gambar memakai badge.
8. Tangan, jari, dan wajah tidak cacat.
