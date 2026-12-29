# Gambar Mocktest

Pipa untuk mengganti gambar soal Mocktest dengan ilustrasi semi-realistis. Panduan gaya dan alur kerja: `ART-BIBLE.md`. Latar riset: `reports/Ilustrasi realistis Mocktest TOCFL.md` (lokal, tidak di-commit).

| Perintah | Hasil |
|---|---|
| `node tools/gambar/manifest.mjs` | `manifest.json` (75 lukisan, teks alt, set, status) dan `PROMPT.md`. Jalankan lagi setiap kali `mocktest.js` berubah. |
| `node tools/gambar/impor.mjs <file> <kunci> [--x 0.5]` | Memotong gambar hasil generator ke 4:3 (bagian tengah; `--x` menggeser potongan kiri–kanan), meratakan ke #fbf8f2, menyimpannya sebagai `master/<kunci>.png`, dan mengubah status `svg` → `draf`. |
| `node tools/gambar/cek.mjs` | Cek master berstatus `draf`/`disetujui`: ukuran, rasio 4:3, transparansi, pojok badge, kemiripan opsi satu set. |
| `node tools/gambar/lembar.mjs` | `out/lembar.html`: lembar kontak 390 px, terang dan gelap, untuk ditinjau di HP. |
| `node tools/gambar/kemas.mjs` | Paket `gambar/mt-a-*.bin` (AVIF) + `gambar/mt-w-*.bin` (WebP) + `mocktest-gambar.js`, hanya status `disetujui`. |
| `node tools/gambar/contoh.mjs <dir>` | Master contoh dari SVG lama, untuk menguji pipa (`kemas.mjs --contoh <dir>`, `cek.mjs --master <dir> --semua`). Build menolak paket contoh; jalankan `kemas.mjs` biasa sesudahnya. |

Status di `manifest.json`: `svg` (belum ada lukisan) → `draf` (master ada, belum ditinjau) → `disetujui` (masuk paket). Kolom `status`, `overlay`, `catatan`, dan `alt` + `altTetap: true` diisi manusia dan dipertahankan saat manifest dibuat ulang.

`master/` dan `out/` tidak masuk git. Folder proyek ada di OneDrive, jadi master tetap tercadang.

## Lukisan V2.6.3

Empat lukisan pilot (`street__train`, `street__bus`, `street__car`, `street__old_woman+bus`) dibuat lebih dulu dengan generator gambar vidIQ dan menjadi acuan gaya; sisanya dibuat dengan Gemini (model gambar Google) mengikuti `ART-BIBLE.md`. Ringkasan cara kerja yang terbukti:

- **Satu obrolan per kelompok, satu gambar acuan gaya.** Obrolan pertama melampirkan lukisan yang sudah disetujui hanya sebagai acuan gaya. Untuk gambar bertokoh, acuannya `street__old_woman+bus`. Untuk gambar benda tanpa orang, acuannya `polos__coffee`, karena acuan bertokoh membuat model ikut menggambar orangnya. Gambar berikutnya dalam obrolan yang sama cukup diminta "gaya sama dengan gambar sebelumnya".
- **Set satu-detail** dibuat dengan menyunting gambar terakhir ("ubah hanya satu detail"), sehingga latar dan tokoh tetap sama. Set yang bendanya sendiri berbeda letak (HP/kacamata di tas, kasur, meja) dibuat sebagai gambar baru bergaya sama.
- **Ambil gambar ukuran asli.** Gambar Gemini berukuran 1152 × 864 (WebP), baik lewat tombol salin maupun dari elemen gambarnya di halaman. Simpan, lalu impor dengan `impor.mjs`. Ukuran ini cukup karena gambar terbesar di app 720 × 540, sehingga batas master diturunkan ke 1152 × 864. Clipboard Windows tidak bisa dipakai saat layar terkunci.
- **Kuota.** Gemini membatasi jumlah gambar per beberapa jam; setelah batas tercapai, tunggu sampai waktu reset yang ditampilkan.
- **Jebakan yang ditemukan:** rambu kecil di kejauhan tak terbaca pada opsi selebar 102 px (rambu dibuat besar, memenuhi gambar); uang kertas buatan model memuat angka (diminta pola polos tanpa angka); muka jam selalu dibuat kosong lalu posisinya dicatat di `overlay.jam` agar jarum digambar kode.

Status per 29 Desember 2026: 57 dari 75 lukisan disetujui. Sisanya tercatat di `manifest.json` (status `svg`/`draf`, kolom `catatan`) dan di `PROMPT.md`.
