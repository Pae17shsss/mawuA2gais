# Suara Hacimi

Semua klip dirender lebih dulu, dicek pengenal suara, lalu dikemas. App hanya memutar MP3.

1. `node tools/suara/ekspor.mjs teks.json` mengumpulkan kalimat dan pinyinnya dari app.
2. Unduh model dari GitHub Releases k2-fsa/sherpa-onnx dan buka di `buka/`: `vits-melo-tts-zh_en`, `kokoro-multi-lang-v1_1`, `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2025-09-09`, `sherpa-onnx-paraformer-zh-2024-03-09`.
3. `pip install sherpa-onnx onnxruntime pypinyin opencc scipy numpy`, ffmpeg harus ada.
4. `python3 render.py 0 1 2` untuk suara guru, `python3 render.py 0 1 2 zm_010` untuk suara pria, `python3 ulang.py` untuk klip yang belum lolos.
5. `python3 kemas.py ../../` menulis `suara/*.bin` dan `suara.js`.

Bunyi dikendalikan oleh pinyin app per suku kata (termasuk bacaan Taiwan seperti 星期 qí dan 垃圾 lè sè) dan perubahan nada 一, 不, serta nada 3 berurutan. Klip yang tidak terbaca sama oleh pengenal suara tidak dipakai.
