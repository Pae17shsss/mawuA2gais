# Gambar Mocktest

Pipa untuk mengganti gambar soal Mocktest dengan ilustrasi semi-realistis. Panduan gaya dan alur kerja: `ART-BIBLE.md`. Latar riset: `reports/Ilustrasi realistis Mocktest TOCFL.md` (lokal, tidak di-commit).

| Perintah | Hasil |
|---|---|
| `node tools/gambar/manifest.mjs` | `manifest.json` (75 lukisan, teks alt, set, status) dan `PROMPT.md`. Jalankan lagi setiap kali `mocktest.js` berubah. |
| `node tools/gambar/cek.mjs` | Cek master berstatus `draf`/`disetujui`: ukuran, rasio 4:3, transparansi, pojok badge, kemiripan opsi satu set. |
| `node tools/gambar/lembar.mjs` | `out/lembar.html`: lembar kontak 390 px, terang dan gelap, untuk ditinjau di HP. |
| `node tools/gambar/kemas.mjs` | Paket `gambar/mt-a-*.bin` (AVIF) + `gambar/mt-w-*.bin` (WebP) + `mocktest-gambar.js`, hanya status `disetujui`. |
| `node tools/gambar/contoh.mjs <dir>` | Master contoh dari SVG lama, untuk menguji pipa (`kemas.mjs --contoh <dir>`, `cek.mjs --master <dir> --semua`). Build menolak paket contoh; jalankan `kemas.mjs` biasa sesudahnya. |

Status di `manifest.json`: `svg` (belum ada lukisan) → `draf` (master ada, belum ditinjau) → `disetujui` (masuk paket). Kolom `status`, `overlay`, `catatan`, dan `alt` + `altTetap: true` diisi manusia dan dipertahankan saat manifest dibuat ulang.

`master/` dan `out/` tidak masuk git. Folder proyek ada di OneDrive, jadi master tetap tercadang.
