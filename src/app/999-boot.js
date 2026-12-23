/* Cadangan boot — SELALU file terakhir (999-) supaya semua modul sudah terdefinisi sebelum boot().
   Normalnya peak.js (dimuat sesudah app.js) yang memanggil boot(); index.html menyetel XB_DEFER_BOOT.
   Baris ini hanya jalan pada index.html lama dari cache yang belum punya penanda itu.
   Modul baru cukup diberi nomor < 999 — tidak perlu memindahkan baris ini lagi. */
if (!window.XB_DEFER_BOOT) boot();
