/* Mocktest Terverifikasi — mesin adaptif A1 / A2 / B1 (tanpa dependensi, tanpa DOM, tanpa jam).
   Satu jawaban  = { b, n, ok, jb, sec }   b = kesulitan soal (logit), n = jumlah pilihan, ok = benar?, jb = tag jebakan
   Dipakai dua mode:
     TES     3 tahap 10 + 8 + 7 per sesi  → XBA.rute() memilih modul, XBA.level() menentukan level
     LATIHAN satu per satu tanpa batas    → XBA.pilih() memilih soal berikutnya
   Angka-angkanya diuji di sim.mjs. */
(function (root) {
  const LV = ['pra-A1', 'A1', 'A2', 'B1'];
  const B0 = { A1: -2, A2: 0, B1: 2 };                 // kesulitan awal per level
  const CUT = [-1.6, 0.4, 2.4];                        // batas bawah A1, A2, B1: menguasai ± 60% soal level itu di luar tebakan
  const SD = 2.4;                                      // sebaran awal kemampuan
  const GRID = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1);
  const peluang = (th, b, n) => 1 / n + (1 - 1 / n) / (1 + Math.exp(b - th));   // menebak ikut dihitung

  /* perkiraan kemampuan dari semua jawaban: rata-rata sebaran akhir (EAP) + ketidakpastian */
  function duga(ans) {
    const lp = GRID.map(t => -t * t / (2 * SD * SD));
    for (const a of ans) GRID.forEach((t, i) => { const p = peluang(t, a.b, a.n); lp[i] += Math.log(a.ok ? p : 1 - p); });
    const mx = Math.max(...lp), w = lp.map(x => Math.exp(x - mx)), s = w.reduce((x, y) => x + y, 0), q = w.map(x => x / s);
    const th = q.reduce((x, p, i) => x + p * GRID[i], 0);
    return { th, se: Math.sqrt(q.reduce((x, p, i) => x + p * (GRID[i] - th) ** 2, 0)), q };
  }

  /* level + keyakinan. Kalau keyakinan < 70%, tampilkan sebagai "di antara dua level", jangan dipastikan */
  function level(ans) {
    const d = duga(ans), p = [0, 0, 0, 0];
    d.q.forEach((x, i) => { p[CUT.filter(c => GRID[i] >= c - 1e-9).length] += x; });
    const k = p.indexOf(Math.max(...p)), r = p.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
    return { lv: LV[k], k, yakin: p[k], pasti: p[k] >= 0.7, antara: [r[0][1], r[1][1]].sort().map(i => LV[i]), p, th: d.th, se: d.se };
  }

  /* tahap berikutnya: modul yang kesulitannya paling dekat dengan perkiraan kemampuan saat ini */
  function rute(ans) { const { th } = duga(ans); return th < -1 ? 'A1' : th < 1 ? 'A2' : 'B1'; }

  /* pola jawaban: bandingkan benar/salah per jebakan dengan yang DIHARAPKAN pada kemampuan user.
     z <= -1.3 berarti lebih sering jatuh di jebakan ini daripada di soal lain yang sama sulitnya */
  function pola(ans) {
    const { th } = duga(ans), m = {};
    for (const a of ans) { const p = peluang(th, a.b, a.n), r = m[a.jb] || (m[a.jb] = { jb: a.jb, n: 0, benar: 0, harap: 0, v: 0 }); r.n++; r.benar += a.ok ? 1 : 0; r.harap += p; r.v += p * (1 - p); }
    return Object.values(m).map(r => ({ jb: r.jb, n: r.n, benar: r.benar, harap: r.harap, z: (r.benar - r.harap) / Math.sqrt(r.v + 1e-9), lemah: r.n >= 5 && (r.benar - r.harap) / Math.sqrt(r.v + 1e-9) <= -1.3 })).sort((a, b) => a.z - b.z);
  }

  /* mode latihan: soal yang peluang benarnya ± 70% (cukup menantang, tidak bikin putus asa),
     diberi bobot untuk jebakan lemah, belum pernah dilihat, dan topik yang berbeda dari soal terakhir */
  function pilih(bank, ans, opt) {
    const o = Object.assign({ target: 0.7, dilihat: {}, topik: [], acak: Math.random }, opt), { th } = duga(ans.slice(-60));
    const lemah = new Set(pola(ans.slice(-120)).filter(x => x.lemah).map(x => x.jb));
    const s = bank.map(q => ({ q, v: -3 * Math.abs(peluang(th, q.b, q.n) - o.target) + (lemah.has(q.jb) ? 0.6 : 0) - 0.8 * Math.min(3, o.dilihat[q.id] || 0) - (o.topik.includes(q.topik) ? 0.3 : 0) + 0.25 * o.acak() }));
    return s.sort((a, b) => b.v - a.v)[0].q;
  }

  /* ubah satu modul bank (mis. "L2A2") menjadi daftar soal yang dimengerti mesin tes app (src/app/063-…simulasi-tocfl…) */
  function susun(bank, kode, mulai) {
    const sec = kode[0], out = [];
    (bank.modul[kode] || []).forEach((it, k) => {
      const dasar = { sec, p: it.p, k, form: 'MT', src: it, topik: it.topik }, isi = q => ({ id: q.id, b: q.b, jb: q.jb, lv: q.lv, opts: q.opts, a: q.a });
      if (it.type === 'Rcomp') it.qs.forEach((q, qi) => out.push(Object.assign({}, dasar, { type: 'Rcomp', qi, q }, isi(q))));
      else out.push(Object.assign({}, dasar, { type: it.type, pic: it.pic, dlg: it.dlg, q: it.q }, isi(it)));
    });
    out.forEach((q, i) => { q.n = (mulai || 0) + i + 1; q.user = null; q.flag = false; });
    return out;
  }

  root.XBA = { LV, B0, CUT, peluang, duga, level, rute, pola, pilih, susun };
})(typeof window !== 'undefined' ? window : globalThis);
