# Suara Hacimi

Semua klip dirender lebih dulu, dicek pengenal suara, lalu dikemas. App hanya memutar MP3.

1. `node tools/suara/ekspor.mjs teks.json` mengumpulkan kalimat dan pinyinnya dari app.
2. Unduh model dari GitHub Releases k2-fsa/sherpa-onnx dan buka di `buka/`: `vits-melo-tts-zh_en`, `kokoro-multi-lang-v1_1`, `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09`, `sherpa-onnx-paraformer-zh-2024-03-09`.
3. `pip install sherpa-onnx onnxruntime pypinyin opencc scipy numpy`, ffmpeg harus ada.
4. `python3 render.py 0 1 2` untuk suara guru, `python3 render.py 0 1 2 zm_010` untuk suara pria, `python3 ulang.py` untuk klip yang belum lolos.
5. `python3 kemas.py ../../` menulis `suara/*.bin` dan `suara.js`.

Bunyi dikendalikan oleh pinyin app per suku kata (termasuk bacaan Taiwan seperti 星期 qí dan 垃圾 lè sè) dan perubahan nada 一, 不, serta nada 3 berurutan. Klip yang tidak terbaca sama oleh pengenal suara tidak dipakai.

## Menambah klip tanpa mengemas ulang (V2.6, mocktest)

`kemas.py` mengemas ulang **semua** klip dari log lokal. Kalau log putaran lama sudah tidak ada, paket lama ikut hilang. Untuk kalimat baru, pakai jalur tambah:

1. `node tools/suara/mocktest-teks.mjs teks.json` mengumpulkan kalimat menyimak mocktest yang belum punya klip (pilihan L1 dalam suara pria dan wanita, karena urutannya diacak).
2. Render seperti di atas (`render.py`, lalu `ulang.py`). Tanpa model Paraformer, pengecekan memakai SenseVoice saja. Python dijalankan dengan `-X utf8`, dan `FFMPEG` boleh menunjuk ffmpeg dari `imageio-ffmpeg`.
3. `node tools/suara/tambah.mjs <folder-kerja> --coba` menunjukkan klip yang akan masuk dan yang tidak lolos.
4. `node tools/suara/tambah.mjs <folder-kerja> [--izinkan id1,id2]` menambah paket baru `suara/pNNN-*.bin` di belakang daftar. Paket lama dan sidik jarinya tidak berubah.

`--izinkan` hanya untuk klip yang sudah didengar dan "gagal" karena pengenal suara salah dengar: 您→你, 女的→你的, 網路→网络 (bentuk daratan), atau 星期 xīng qí→新奇 (bacaan Taiwan).

## Paket khusus Mocktest (V2.6.1)

Listening mocktest diputar dari satu paket `suara/mt-<sidik>.bin` (indeks: `mocktest-suara.js`). Paket ini disimpan di HP sebelum tes dimulai, jadi suara tidak terputus karena unduhan. Isinya salinan klip yang sudah ada, tanpa render baru. Setelah bank soal atau klip berubah, jalankan `node tools/suara/mocktest-paket.mjs`. `npm run build` menolak bila paketnya sudah tidak cocok.
