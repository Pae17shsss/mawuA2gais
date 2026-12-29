/* Uji otomatis Xiǎobù Kelas — dijalankan di browser lewat tes.html (tanpa Node).
   Penyimpanan dikunci (SAVE_LOCK) sebelum boot, jadi progres di perangkat tidak tersentuh.
   Hasil juga tersedia di window.__tes = { ok, gagal, daftar } untuk dibaca alat otomatis. */
(async function () {
  const list = document.getElementById('tes-list'), sum = document.getElementById('tes-sum');
  const res = []; const sl = ms => new Promise(r => setTimeout(r, ms));
  const eq = (a, b, m) => { if (a !== b) throw new Error((m || 'tidak sama') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
  const ya = (c, m) => { if (!c) throw new Error(m || 'syarat tidak terpenuhi'); };
  async function T(nama, fn) {
    let ok = true, err = '';
    try { await fn(); } catch (e) { ok = false; err = (e && e.message) || String(e); }
    res.push({ nama, ok, err });
    const li = document.createElement('li'); li.className = ok ? 'ok' : 'no'; li.textContent = nama + (ok ? '' : ' — ' + err); list.appendChild(li);
  }
  const PK = window.XB_PEAK;
  const kartu = (g, now) => fsrsApply(null, g, now, true);
  const NOW = Date.UTC(2026, 10, 1, 12);

  await T('app dan lapisan V1.7 berhasil boot', () => { ya(PK && PK.booted, 'peak.js tidak boot'); ya(Array.isArray(W) && W.length > 10000, 'daftar kata tidak termuat'); ya(SAVE_LOCK === true, 'penyimpanan harus terkunci'); });

  /* ---------- FSRS ---------- */
  await T('FSRS: kartu baru memakai stabilitas awal sesuai nilai', () => { [1, 2, 3, 4].forEach(g => eq(kartu(g, NOW).s, FSRS_W[g - 1], 'nilai ' + g)); });
  await T('FSRS: peluang ingat 100% saat baru diulang, 90% saat t = stabilitas', () => { eq(fsrsR(0, 5), 1); ya(Math.abs(fsrsR(5, 5) - 0.9) < 1e-9, 'R(s,s) = ' + fsrsR(5, 5)); ya(fsrsR(30, 5) < fsrsR(10, 5), 'R harus turun'); });
  await T('FSRS: benar memperpanjang jeda, lupa memendekkannya', () => {
    const base = () => ({ iv: 10, ef: 2.4, r: 3, lp: 0, st: 3, s: 10, d: 5, lr: NOW - 10 * DAY, ls: NOW - 10 * DAY, ph: 'rev', lrated: 1, due: NOW });
    const g1 = fsrsApply(base(), 1, NOW, true), g2 = fsrsApply(base(), 2, NOW, true), g3 = fsrsApply(base(), 3, NOW, true), g4 = fsrsApply(base(), 4, NOW, true);
    ya(g1.s < 10, 'lupa harus menurunkan stabilitas'); ya(g2.s > 10 && g3.s > g2.s && g4.s > g3.s, 'urutan stabilitas Sulit < Bisa < Mudah');
    eq(g1.ph, 'relearn'); ya(g1.iv < 0.01, 'lupa → muncul lagi dalam menit');
  });
  await T('FSRS: target ingatan mengubah jeda (85% > 90% > 93%)', () => {
    const lama = S.settings.retain; const iv = v => { S.settings.retain = v; return fsrsIvl(20); };
    const a = iv('0.85'), b = iv('0.9'), c = iv('0.93'); S.settings.retain = 'aneh'; const d = fsrsIvl(20); S.settings.retain = lama;
    ya(a > b && b > c, `${a} > ${b} > ${c}`); ya(Math.abs(b - 20) < 1e-6, 'pada 90% jeda = stabilitas'); eq(d, b, 'nilai tak sah → bawaan');
  });

  /* ---------- kode progres ---------- */
  await T('kode progres: bolak-balik utuh (XB2)', async () => { const c = await progressCode(); ya(c.startsWith('XB2:'), c.slice(0, 6)); eq(JSON.stringify(await readCode(c)), JSON.stringify(S)); });
  await T('kode progres: terpotong atau berubah → ditolak', async () => {
    const c = await progressCode(); let a = '', b = '';
    try { await readCode(c.slice(0, -7)); } catch (e) { a = e.message; }
    try { await readCode(c.slice(0, 30) + (c[30] === 'A' ? 'B' : 'A') + c.slice(31)); } catch (e) { b = e.message; }
    eq(a, 'xb-cut'); eq(b, 'xb-cut');
  });
  await T('kode progres: format lama XB0 masih terbaca', async () => { const d = await readCode('XB0:' + btoa(JSON.stringify({ cards: { 1: { iv: 1 } }, settings: {} }))); eq(d.cards[1].iv, 1); });

  /* ---------- pindah HP lewat QR ---------- */
  await T('QR: base45 bolak-balik untuk semua panjang dan nilai byte', () => {
    for (const n of [0, 1, 2, 3, 255, 256, 1001]) { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (i * 151 + 7) & 255; const b = PK.qr.b45dec(PK.qr.b45enc(a)); eq(b.length, n, 'panjang ' + n); for (let i = 0; i < n; i++) if (a[i] !== b[i]) throw new Error('byte ' + i + ' pada panjang ' + n); }
    const all = new Uint8Array(512); for (let i = 0; i < 512; i++) all[i] = i < 256 ? i : 255; const s = PK.qr.b45enc(all); ya(/^[0-9A-Z $%*+\-./:]*$/.test(s), 'di luar abjad alfanumerik QR');
  });
  await T('QR: bingkai acak + berulang tersusun kembali jadi progres yang sama', async () => {
    const besar = JSON.parse(JSON.stringify(S)); besar.cards = {}; for (let i = 0; i < 600; i++) besar.cards[i] = { iv: i % 30, ef: 2.4, r: i % 7, lp: 0, st: 2, due: 1794400000000 + i * 977, s: 3.1 + i / 10, d: 5.2, lr: 1794000000000 + i * 131, ph: 'rev', lrated: 1, h: W[i].w };
    const fr = PK.qr.frames(await PK.qr.payload(besar)); ya(fr.length >= 3, 'harus lebih dari satu bingkai: ' + fr.length);
    const urut = fr.concat(fr.slice(0, 2)).sort(() => Math.random() - 0.5); const st = { parts: {} }; let r;
    for (const f of urut) { r = PK.qr.feed(st, f); if (r.done) break; }
    ya(r && r.done, 'tidak selesai'); eq(JSON.stringify(await PK.qr.unpack(r.bytes)), JSON.stringify(besar));
  });
  await T('QR: teks asing diabaikan, bingkai rusak ditolak oleh CRC', async () => {
    const fr = PK.qr.frames(await PK.qr.payload({ cards: { 1: { iv: 1 } }, settings: {}, isi: 'x'.repeat(4000) + Math.random() }));
    const st = { parts: {} }; eq(PK.qr.feed(st, 'https://contoh.id').ok, false); eq(PK.qr.feed(st, 'XQ1:rusak').ok, false);
    const p = fr[0].split(':'); const body = p.slice(5, -1).join(':'); const ganti = body[10] === '0' ? '1' : '0';
    const jelek = p.slice(0, 5).join(':') + ':' + body.slice(0, 10) + ganti + body.slice(11) + ':';
    let r; [jelek].concat(fr.slice(1)).forEach(f => { r = PK.qr.feed(st, f); });
    ya(r.rusak && !r.done, 'bingkai rusak harus ditolak');
    fr.forEach(f => { r = PK.qr.feed(st, f); }); ya(r.done, 'setelah ditolak, pindai ulang harus berhasil');
  });
  await T('QR: gambar kode terbaca kembali oleh pembaca (tiap bingkai)', async () => {
    await PK.qr.lib(); ya(window.qrcode && window.jsQR, 'pustaka QR tidak termuat');
    const fr = PK.qr.frames(await PK.qr.payload()); const cv = document.createElement('canvas'); cv.width = cv.height = 720; const g = cv.getContext('2d');
    const st = { parts: {} }; let r, modul = 0;
    for (const f of fr.slice(0, 6)) { modul = PK.qr.draw(cv, f); const im = g.getImageData(0, 0, 720, 720); const d = window.jsQR(im.data, 720, 720, { inversionAttempts: 'dontInvert' }); ya(d, 'bingkai tidak terbaca'); eq(d.data, f, 'isi bingkai'); r = PK.qr.feed(st, d.data); }
    ya(modul <= 81, 'kode terlalu rapat: ' + modul + ' modul'); if (fr.length <= 6) { ya(r.done, 'tidak selesai'); eq(JSON.stringify(await PK.qr.unpack(r.bytes)), JSON.stringify(S)); }
  });

  await T('QR pasang: kode alamat app terbaca kembali sebagai alamat yang sama', async () => {
    await PK.qr.lib(); const url = 'https://xiaobu-kelas.netlify.app/'; const cv = document.createElement('canvas'); cv.width = cv.height = 720;
    PK.qr.draw(cv, url, 'Byte', 'M'); const im = cv.getContext('2d').getImageData(0, 0, 720, 720); const d = window.jsQR(im.data, 720, 720);
    ya(d, 'kode tidak terbaca'); eq(d.data, url); ya(/^https?:\/\//.test(PK.appUrl()) && !/index\.html$/.test(PK.appUrl()), 'alamat app: ' + PK.appUrl());
  });

  /* ---------- gabung ---------- */
  await T('gabung: ulangan terbaru menang, tidak ada kartu hilang', () => {
    const a = { cards: { 1: { lr: 100, r: 1, x: 'a' }, 2: { lr: 300, r: 2, x: 'a' } }, days: { d1: { ok: 5, xp: 10 } }, xp: 50, streak: { cur: 2, best: 4, last: '2026-11-01' }, settings: { rate: 1 }, stories: { 我: 'punyaku' } };
    const b = { cards: { 1: { lr: 200, r: 2, x: 'b' }, 2: { lr: 250, r: 5, x: 'b' }, 3: { lr: 50, r: 1, x: 'b' } }, days: { d1: { ok: 3, xp: 40 }, d2: { ok: 1 } }, xp: 30, streak: { cur: 1, best: 9, last: '2026-10-20' }, settings: { rate: 0.5 }, stories: { 你: 'dari cadangan' }, tema: { t1: 1 } };
    const m = PK.mergeStates(a, b);
    eq(m.cards[1].x, 'b'); eq(m.cards[2].x, 'a'); eq(m.cards[3].x, 'b');
    eq(m.days.d1.ok, 5); eq(m.days.d1.xp, 40); eq(m.days.d2.ok, 1); eq(m.xp, 50);
    eq(m.streak.last, '2026-11-01'); eq(m.streak.best, 9); eq(m.settings.rate, 1, 'pengaturan milik dasar');
    eq(m.stories['我'], 'punyaku'); eq(m.stories['你'], 'dari cadangan'); eq(m.tema.t1, 1);
  });

  /* ---------- snapshot ---------- */
  await T('snapshot: 400 hari → paling banyak 7 harian + 4 mingguan + 6 bulanan', () => {
    const keys = []; const d0 = new Date(2026, 10, 12);
    for (let i = 0; i < 400; i++) { const d = new Date(d0 - i * 864e5); keys.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); }
    keys.push('terkini', 'pra-pulih-2026-11-01', 'pra-pulih-2026-11-02', 'pra-pulih-2026-11-03', 'pra-pulih-2026-11-04');
    const k = PK.keep(keys); const harian = [...k].filter(x => /^\d{4}-/.test(x));
    ya(harian.length <= 17 && harian.length >= 15, 'jumlah harian ' + harian.length);
    keys.slice(0, 7).forEach(x => ya(k.has(x), '7 hari terakhir harus ada: ' + x));
    ya(k.has('terkini')); eq([...k].filter(x => x.startsWith('pra-pulih')).length, 3); ya(!k.has('pra-pulih-2026-11-01'), 'label tertua dibuang');
  });

  /* ---------- nada ---------- */
  await T('soal nada: 4 pilihan unik, jawaban benar ada, pasangan tertukar dijamin muncul', () => {
    const lama = S.adapt.tc; S.adapt.tc = [[0, 0, 0, 0, 0], [0, 0, 6, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
    try { for (let i = 0; i < 100; i++) { const p = tonePatterns([2, 4]).map(x => x.join('')); eq(new Set(p).size, 4); ya(p.includes('24'), 'jawaban benar hilang'); ya(p.includes('34'), 'pengecoh 2→3 tidak muncul'); } }
    finally { S.adapt.tc = lama; }
  });
  await T('garis nada: satu bentuk per suku kata', () => { const s = PK.toneSvg([3, 5, 1]); eq((s.match(/<path/g) || []).length, 2); eq((s.match(/<circle/g) || []).length, 1); eq(PK.toneSvg([]), ''); });

  /* ---------- kelelahan ---------- */
  await T('kelelahan: kata baru ditunda, lalu sesi dipendekkan jadi 3 soal', () => {
    const lamaSES = SES, lamaPace = S.settings.pace, lamaN = S.adapt.fatN; S.settings.pace = 'on';
    try {
      const items = [{ type: 'mc_mean', wid: 1 }, { type: 'mc_mean', wid: 2 }, { type: 'intro', wid: 30, isNew: true }, { type: 'mc_mean', wid: 30, isNew: true }];
      for (let i = 3; i < 12; i++) items.push({ type: 'mc_mean', wid: i });
      SES = { items, i: 0, opts: { rebuild: () => [] }, combo: 0 };
      for (let k = 0; k < 16; k++) { PK.last = { type: 'mc_mean', ok: false, ms: 9000, z: 2.2, n: 40, at: Date.now() }; PK.fatigue(false, items[0], { ms: 9000, r: 0.95 }); }
      ya(!SES.items.some(x => x.isNew), 'kata baru masih ada'); eq(SES.items.length - 1, 3, 'sisa soal'); eq(SES.fat.lvl, 2);
    } finally { SES = lamaSES; S.settings.pace = lamaPace; S.adapt.fatN = lamaN; }
  });
  await T('kelelahan: jawaban lancar tidak mengubah sesi', () => {
    const lamaSES = SES;
    try {
      const items = []; for (let i = 0; i < 12; i++) items.push({ type: 'mc_mean', wid: i, isNew: i % 3 === 0 });
      SES = { items, i: 0, opts: { rebuild: () => [] }, combo: 0 };
      for (let k = 0; k < 30; k++) { PK.last = { type: 'mc_mean', ok: true, ms: 1500, z: -0.2, n: 40, at: Date.now() }; PK.fatigue(true, items[0], { ms: 1500, r: 0.95 }); }
      eq(SES.items.length, 12); eq(SES.fat.lvl, 0);
    } finally { SES = lamaSES; }
  });

  /* ---------- karantina ---------- */
  await T('karantina: data rusak disalin, bukan dibuang', () => {
    const lamaQ = window.__xbQuarantine, lamaLock = SAVE_LOCK;
    try { quarantineState('{"rusak', 'uji'); const q = window.__xbQuarantine; ya(q && q.key.startsWith('xiaobu.karantina.'), 'kunci karantina'); eq(localStorage.getItem(q.key), '{"rusak'); localStorage.removeItem(q.key); }
    finally { window.__xbQuarantine = lamaQ; SAVE_LOCK = lamaLock; }
  });

  /* ---------- V1.8: buku kesalahan, sambungan guru ---------- */
  await T('buku kesalahan: salah dicatat, dua kali benar baru dicoret', () => {
    const P = XB_PLUS.mis; const keep = S.mis; S.mis = {};
    const it = { type: 'mc_mean', wid: A2_ORDER[0] };
    P.note(it, false); P.note(it, false); eq(P.list().length, 1, 'jumlah entri'); eq(P.list()[0][1].n, 2, 'hitungan salah');
    P.note(it, true); eq(P.list().length, 1, 'sekali benar belum dicoret'); P.note(it, true); eq(P.list().length, 0, 'dua kali benar dicoret');
    P.note({ type: 'mc_mean', wid: A2_ORDER[1], place: true }, false); eq(P.list().length, 0, 'tes penempatan tidak dicatat');
    P.note({ type: 'hz', ch: '好' }, false); const b = P.build(); eq(b.length, 1, 'sesi ulang'); eq(b[0].type, 'hz', 'jenis soal huruf');
    S.mis = keep;
  });
  await T('guru: profil murid memuat kata, 7 hari, kesalahan, dan nilai bicara', () => {
    const p = XB_PLUS.guru.profile(); ya(Array.isArray(p.c) && p.c.length % 3 === 0, 'daftar kata'); eq(p.days.length, 7, 'hari');
    ya(Array.isArray(p.mis) && Array.isArray(p.spk) && Array.isArray(p.rec), 'kesalahan/bicara/baru');
  });
  await T('guru: tautan cadangan — kode tes dan hasil terbaca kembali', () => {
    const o = { id: 't1', ti: '老師 tes', items: [{ k: 'ucap', w: 12 }] }; eq(JSON.stringify(XB_PLUS.codec.unb64u(XB_PLUS.codec.b64u(o))), JSON.stringify(o), 'bolak-balik');
    ya(/^[A-Za-z0-9_-]+$/.test(XB_PLUS.codec.b64u(o)), 'aman untuk URL');
  });
  await T('guru: tes diterima, soal tak sah dibuang, hasil mencatat jawaban pertama', async () => {
    const G = XB_PLUS.guru; const keep = JSON.stringify(G.state()); const g = G.state(); const ids = A2_ORDER.slice(0, 3);
    G.msg({ t: 'tes', tes: { id: 'uji1', ti: 'Uji', items: ids.map(i => ({ k: 'mc_mean', w: i })).concat([{ k: 'jahat', w: ids[0] }, { k: 'mc_mean', w: 9e9 }]) } });
    eq(g.pend.items.length, 3, 'hanya soal sah'); closeModal();
    G.start(); await sl(250); ya(SES && SES.opts.guru === 'uji1', 'sesi tes terbuka');
    let n = 0; while (SES && !SES.summarized && n++ < 20) { if (!SES.answered) answer(n !== 2); SES.lastNext = 0; nextItem(); await sl(30); }
    await sl(120); ya(SES && SES.summarized, 'sampai ringkasan');
    eq(g.log[0].id, 'uji1', 'riwayat'); eq(g.log[0].n, 3, 'jumlah soal'); eq(g.log[0].ok, 2, 'benar = jawaban pertama saja');
    eq(g.pend, null, 'tes tidak lagi menunggu'); eq(g.out.length, 1, 'hasil antre untuk guru'); eq(g.out[0].det.filter(Boolean).length, 3, 'rincian lengkap');
    endSession(false, true); await sl(80); S.guru = JSON.parse(keep);
  });

  await T('guru: hasil tes lisan masuk riwayat dan kata yang salah masuk buku kesalahan (sekali saja)', async () => {
    const G = XB_PLUS.guru; const keepG = JSON.stringify(G.state()); const keepM = S.mis; S.mis = {}; const ids = A2_ORDER.slice(0, 2);
    const pesan = { t: 'lisan', r: { id: 'lis1', ti: 'Dialog', n: 5, ok: 3, at: 1 }, salah: ids.concat([9e9]), tags: { Nada: 2 } };
    G.msg(pesan); await sl(60); const g = G.state();
    eq(g.log[0].id, 'lis1', 'riwayat'); eq(g.log[0].lisan, 1, 'ditandai lisan'); eq(XB_PLUS.mis.list().length, 2, 'kata tak dikenal dibuang');
    G.msg(pesan); await sl(60); eq(XB_PLUS.mis.list()[0][1].n, 1, 'kiriman ulang tidak menggandakan kesalahan'); eq(g.log.filter(x => x.id === 'lis1').length, 1, 'riwayat tidak ganda');
    G.msg({ t: 'soal', ti: 'Dialog', i: 1, n: 5, ask: 'Katakan', big: '<b>x</b>' }); const el = document.getElementById('plsoal'); ya(el && !el.querySelector('.pl-sbig b'), 'teks soal tidak dijalankan sebagai HTML');
    G.msg({ t: 'soal', end: 1 }); ya(!document.getElementById('plsoal'), 'layar soal ditutup');
    closeModal(); S.mis = keepM; S.guru = JSON.parse(keepG);
  });

  await T('data: setiap kata (A1 sampai C1) punya arti Indonesia dan Inggris, bukan hanya label kelas kata', () => {
    const kosong = W.filter(w => !w.semi && !w.kl && !(w.m && w.m[0] && w.m[1]));
    eq(kosong.length, 0, 'kata tanpa arti: ' + kosong.slice(0, 5).map(w => w.w).join(' '));
    eq(W[791].p, 'chà', '差 bernada 4'); eq(W[3063].p, 'guólì', '國立'); eq(W[3064].p, 'guòjié', '過節'); ya(W[5428].p, '供給 berpinyin');
  });
  await T('iPhone: kalimat panjang dipotong sesudah tanda baca, tanpa regex lookbehind', () => {
    const s = '今天天氣很好，我們一起去公園散步吧。你要不要跟我們一起來？好啊，我們現在就出發，不要再等了，快一點走吧！';
    const c = TTS.chunks(s); ya(c.length >= 2, 'terpotong'); eq(c.join(''), s.replace(/\s/g, ''), 'tidak ada huruf yang hilang');
    ya(c.every(x => x.length <= 40), 'tiap potongan pendek'); ya(/[。？！]$/.test(c[0]), 'potongan pertama berakhir di tanda baca');
    ya(!/\(\?<[=!]/.test(TTS.chunks.toString()), 'tanpa lookbehind');
  });
  await T('iPhone: panduan pasang menampilkan 3 langkah dan bisa beralih Chrome/Safari', async () => {
    XB_PLUS.ios.guide('chrome'); await sl(80); const sh = document.querySelector('.pl-ios-sheet'); ya(sh, 'panduan terbuka');
    eq(sh.querySelectorAll('.pl-ios-steps li').length, 3, 'jumlah langkah'); ya(/bilah alamat/.test(sh.textContent), 'langkah Chrome');
    sh.querySelector('[data-v=safari]').click(); await sl(80); ya(/Safari/.test(document.querySelector('.pl-ios-steps li').textContent), 'langkah Safari');
    ya(document.querySelector('.pl-ios-sheet a[href="pasang-iphone.html"]'), 'tautan panduan lengkap'); closeModal();
  });

  /* ---------- Roleplay Kerja ---------- */
  await T('roleplay kerja: 5 tempat, pinyin = jumlah hanzi, arti tiap hanzi, dialog terbuka, kuis lengkap', async () => {
    eq(KJ.length, 5, 'jumlah tempat kerja');
    const han = s => [...s].filter(c => /[\u3400-\u9fff]/.test(c)).length, syl = s => s.split(/\s+/).filter(Boolean).length;
    KJ.forEach(p => {
      p.vocab.forEach(v => { eq(syl(v[1]), han(v[0]), 'pinyin ' + v[0]); ya(v[3], 'arti ' + v[0]); ya(KJ_GLOSS[v[0]] && KJ_GLOSS[v[0]].split('|').length === [...v[0]].length, 'arti per hanzi ' + v[0]); });
      p.story.lines.forEach(l => eq(syl(l.py), han(l.zh), 'cerita ' + l.zh));
      p.conv.forEach(id => { const d = b1Conv(id); ya(d && d.kj, 'dialog ' + id); d.lines.forEach(l => eq(syl(l.py), han(l.zh), id + ' ' + l.zh)); });
      const it = kjQuizItems(p); ya(it.length >= 10, 'kuis ' + p.k + ' cuma ' + it.length);
      it.filter(x => x.type === 'lmcq').forEach(x => ya(x.a >= 0 && x.opts.length >= 3, 'opsi kuis ' + p.k + ' ' + x.label));
    });
    ya(!CONV.some(d => d.kj), 'dialog kerja tidak masuk daftar Percakapan/Jalur');
    if (/[?&]cli=1/.test(location.search)) PK.noVT = true;   // lihat catatan di uji "halaman terbuka"
    go('kerja'); for (let k = 0; k < 25 && ROUTE !== 'kerja'; k++) await sl(100); await sl(200);
    document.querySelector('.kj-card[data-v="pabrik"]').click(); await sl(150);
    ya(/滑軌/.test(document.querySelector('#main').textContent), 'kartu kata pabrik');
    ya(/kerja/.test(document.querySelector('.kj-cs').textContent) && /pabrik/.test(document.querySelector('.kj-cs').textContent), 'arti per hanzi 工廠');
    document.querySelector('.kj-tab[data-v="conv"]').click(); await sl(150); document.querySelector('.cv-card').click();
    for (let k = 0; k < 30 && !(ROUTE === 'conv' && document.querySelector('[data-a="cvback"]')); k++) await sl(100);
    eq(ROUTE, 'conv', 'dialog dibuka di Percakapan'); document.querySelector('[data-a="cvback"]').click();
    for (let k = 0; k < 30 && ROUTE !== 'kerja'; k++) await sl(100); await sl(150);
    eq(ROUTE + ':' + KJ_UI.k, 'kerja:pabrik', 'kembali ke tempat kerja'); KJ_UI.k = null;
  });

  /* ---------- mesin suara TTS Server (tts-server-android) ---------- */
  await T('TTS Server: bahasa & suara per bahasa dipilih benar, cadangan ke suara browser bila server mati', async () => {
    eq([XTS.langKey('zh-TW', '你好'), XTS.langKey('id-ID', 'halo'), XTS.langKey('fil-PH', 'x'), XTS.langKey('vi-VN', 'x'), XTS.langKey('', '火鍋')].join(','), 'zh,id,tl,vi,zh', 'kunci bahasa');
    const vs = [{ name: 'DEFAULT_默认', locale: 'zh-CN' }, { name: '雲哲（zh-TW-YunJheNeural）_2', locale: 'zh-TW' }, { name: '曉臻（zh-TW-HsiaoChenNeural）_1', locale: 'zh-TW' }, { name: 'Gadis（id-ID-GadisNeural）_3', locale: 'id-ID' }];
    eq(xtsAutoVoice('zh', vs), '曉臻（zh-TW-HsiaoChenNeural）_1', 'Mandarin → 曉臻'); eq(xtsAutoVoice('id', vs), 'Gadis（id-ID-GadisNeural）_3', 'Indonesia → Gadis');
    eq(xtsAutoVoice('en', vs), null, 'English tanpa suara server → browser'); eq(xtsAutoVoice('zh', []), '', 'tanpa daftar → suara bawaan server');
    const keep = { e: S.settings.ttsEng, u: S.settings.ttsrvUrl };
    S.settings.ttsEng = 'ttsrv'; S.settings.ttsrvUrl = 'http://127.0.0.1:9'; XTS.failT = 0; XTS.mem.clear();
    let ended = false; await new Promise(res => { TTS.speakWith(TTS.voice, '你好', 0.85, () => { ended = true; res(); }); setTimeout(res, 7000); });
    ya(ended, 'ucapan tetap selesai lewat cadangan'); ya(XTS.failT > Date.now() && XTS.st === 'fail', 'server ditandai gagal 60 detik');
    S.settings.ttsEng = keep.e; S.settings.ttsrvUrl = keep.u; XTS.failT = 0; XTS.st = 'idle';
    ACT.voicepick(); await sl(150); ya(document.querySelector('.vp-sheet [data-xts]'), 'bagian Mesin suara di pemilih suara'); closeModal();
  });

  /* ---------- rencana & sesi ---------- */
  await T('rencana harian: kata baru 0–40', () => { const p = planToday(); ya(p && p.new >= 0 && p.new <= 40, 'new = ' + (p && p.new)); });
  await T('sesi pintar: bisa disusun, dibuka, dan ditutup', async () => {
    const items = buildSmart(); ya(Array.isArray(items) && items.length > 0, 'sesi kosong');
    startSession(items, { rebuild: () => buildSmart() }); await sl(250); ya(SES && document.getElementById('session'), 'sesi tidak terbuka');
    endSession(true, true); await sl(100); ya(!SES && !document.getElementById('session'), 'sesi tidak tertutup');
  });

  /* ---------- Hacimi Guru ---------- */
  await T('Hacimi: Bab 1–15 lengkap, semua kata & pola kebagian bagian', () => {
    const ls = hcLs(); eq(ls.length, 15, 'jumlah bab');
    ls.forEach(L => { const U = hcUnits(L.n), v = new Set(U.flatMap(u => u.vi || [])), g = U.filter(u => u.gi !== undefined).length; eq(v.size, L.vocab.length, 'kata bab ' + L.num); eq(g, L.grammar.length, 'pola bab ' + L.num); ya(HC_BAB[L.num] && HC_BAB[L.num].tw.length >= 2, 'bahan Taiwan bab ' + L.num); });
  });
  await T('Hacimi: setiap bagian bisa disusun dan soalnya punya satu jawaban benar', () => {
    const w = HC.win; hcLs().forEach((L, i) => { HC.win = i % 2 ? [0, 0, 0, 0, 0, 0] : [1, 1, 1, 1, 1, 1]; hcUnits(L.n).forEach(u => { const B = hcBuild(L.n, u); ya(B.length > 0, L.num + ' ' + u.k + ' kosong'); B.forEach(b => { if (b.t === 'q') { ya(b.a >= 0 && b.a < b.opts.length, 'jawaban ' + u.k); eq(new Set(b.opts).size, b.opts.length, 'pilihan kembar ' + L.num + ' ' + u.k); } }); }); }); HC.win = w;
  });
  await T('Hacimi: tingkat penguasaan naik saat benar, turun saat salah, dan tidak pernah macet di 100%', () => {
    const k = 'w:__uji'; delete hcS().kc[k]; const p0 = hcKc(k); for (let i = 0; i < 20; i++) hcKc(k, true); const hi = hcKc(k); ya(hi > 0.9 && hi < 1, 'naik ' + hi); hcKc(k, false); const a1 = hcKc(k); hcKc(k, false); ya(a1 < hi && hcKc(k) < 0.8 && p0 < 0.5, 'turun ' + a1 + ' ' + hcKc(k)); delete hcS().kc[k];
  });
  await T('Hacimi: yang salah diajarkan ulang dulu sebelum cek penguasaan', () => {
    const n = hcLs()[0].n, h = hcS(), was = h.ch[n]; const U = hcUnits(n); h.ch[n] = {}; U.forEach(u => { if (u.k !== 'cek') h.ch[n][u.k] = 80; }); eq(hcChStat(n).next.k, 'cek');
    const k = 'w:' + KL(n).vocab[0].hz, kc = h.kc[k]; h.kc[k] = [0.3, 2, 2]; h.ch[n].re = [k]; eq(hcChStat(n).next.k, 're'); ya(hcBuild(n, hcReUnit()).some(b => b.t === 'q'), 'tanpa soal'); if (kc) h.kc[k] = kc; else delete h.kc[k]; if (was) h.ch[n] = was; else delete h.ch[n];
  });
  await T('Hacimi: pemeriksa kalimat menangkap salah umum dan tidak menuduh kalimat buku', () => {
    [['我是很忙。', '我很忙。'], ['我有二個妹妹', '我有兩個妹妹'], ['我不有錢', '我沒有錢'], ['今天比昨天很冷', '今天比昨天冷'], ['我吃飯在家。', '我在家吃飯。'], ['我去也', '我也去'], ['我有三書', '我有三本書'], ['他說中文得很好', '他說中文說得很好']].forEach(([a, b]) => eq(hcCheck(a).fix, b, a));
    hcLs().forEach(L => L.dialog.forEach(x => { const c = hcCheck(x.zh); ya(!c.errs.length, 'salah tuduh: ' + x.zh); }));
  });
  await T('Hacimi: menjawab pertanyaan dari isi app, dan jujur kalau tidak tahu', () => {
    ['beda 不 dan 沒', 'kapan pakai 得?', 'apa arti 朋友?', '我是很忙'].forEach(q => { const r = hcAsk(q); ya(r && r.h && !/undefined|NaN|\[object/.test(r.h), q); }); ya(hcAsk('beda 不 dan 沒').h.includes('沒'), 'penjelasan pasangan');
    eq(hcPyOf('今天是星期一，你不去嗎？'), 'jīn tiān shì xīng qí yī nǐ bú qù ma', 'pinyin otomatis');
  });
  await T('Hacimi: satu bagian dijalani sampai selesai lewat tombol', async () => {
    const n = hcLs()[0].n, h = hcS(), was = h.ch[n] ? JSON.parse(JSON.stringify(h.ch[n])) : null; go('hacimi'); for (let k = 0; k < 25 && ROUTE !== 'hacimi'; k++) await sl(80); hcStart(n, 'w:' + KL(n).vocab[0].g + ':1');
    for (let i = 0; i < 90 && HC.v === 'kelas'; i++) { const b = hcBeat(); if (b.t === 'q') document.querySelector('.hc-o[data-v="' + b.a + '"]').click(); else if (b.t === 'build') { b.ch.forEach(w => document.querySelector('[data-a="hcpk"][data-v="' + b.pool.findIndex(o => o.x === w && !b.pick.includes(o)) + '"]').click()); document.querySelector('[data-a="hcchk"]').click(); } document.querySelector('.btn[data-a="hcnext"]').click(); }
    eq(HC.v, 'usai', 'layar selesai'); eq(HC.fin.sc, 100, 'nilai'); HC.v = 'home'; if (was) h.ch[n] = was; else delete h.ch[n];
  });
  await T('Hacimi: 99 pola buku dan 18 pola lanjutan punya naskah ajar yang utuh', () => {
    const cek = (A, tag) => { ya(A, 'tanpa naskah ' + tag); ya(A.s && A.s[0] && A.a && A.a[0] && A.m && A.m[0], 'inti ' + tag); ya(A.e.length >= 2, 'contoh ' + tag); ya(A.q[2].length >= 2 && A.q[4] < A.q[2].length, 'tebakan ' + tag); ya(A.x[0] !== A.x[1] && A.x[2], 'jebakan ' + tag); A.y[3].split(' ').filter(Boolean).forEach(k => ya(A.y[2].includes(k), 'kata wajib ' + tag + ' ' + k)); ya(!A.b || hcLane(A.b), 'urutan ' + tag); ya(!A.v || hcVis(A.v), 'gambar ' + tag);
      [...A.e.map(e => hcEx(e).zh), A.x[1], A.y[2]].forEach(z => { const c = hcCheck(z); ya(!c.errs.length, 'salah tuduh ' + tag + ': ' + z); ya(hcPyOf(z), 'tanpa pinyin ' + tag + ': ' + z); }); };
    let n = 0; hcLs().forEach(L => L.grammar.forEach((g, i) => { cek(hcAj(L.n, i), L.num + '.' + i); n++; })); eq(n, 99, 'pola buku'); HC_AJX.forEach((A, i) => cek(A, 'x' + i)); eq(HC_AJX.length, 18, 'pola lanjutan');
  });
  await T('Hacimi: semua huruf Bab 1–15 dan kosakata pelengkap punya cerita bentuk', () => {
    const cs = new Set(hcLs().flatMap(L => L.vocab.flatMap(v => [...v.hz].filter(isHan)))); Object.keys(HC_PLUS).forEach(k => hcPlusV(k).forEach(v => [...v.hz].forEach(c => cs.add(c)))); const kurang = [...cs].filter(c => !HC_HZ[c] || !HC_HZ[c][1]); eq(kurang.join(''), '', 'tanpa cerita'); ya(cs.size > 700, 'jumlah ' + cs.size);
    [...cs].forEach(c => { const ps = hcHzParts(c); ya(ps.length && ps.every(x => x.m), 'bagian tanpa arti ' + c); ya(!/undefined|NaN/.test(hcShape(c)), 'kartu ' + c); });
  });
  await T('Hacimi: kosakata pelengkap di luar buku, 10 kata per bab, contohnya memuat katanya', () => {
    const buku = new Set(hcLs().flatMap(L => L.vocab.map(v => v.hz))); hcLs().forEach(L => { const P = hcPlusV(L.num); eq(P.length, 10, 'Bab ' + L.num); P.forEach(v => { ya(!buku.has(v.hz), 'sudah ada di buku ' + v.hz); ya(v.ex.zh.includes(v.hz) && v.py && hcTr(v), 'isi ' + v.hz); ya(!hcCheck(v.ex.zh).errs.length, 'salah tuduh ' + v.ex.zh); }); });
  });
  await T('Hacimi: salah pertama memberi petunjuk lalu boleh coba lagi, dan hanya dinilai sekali', async () => {
    const n = hcLs()[0].n; go('hacimi'); for (let k = 0; k < 25 && ROUTE !== 'hacimi'; k++) await sl(80); hcStart(n, 'w:' + KL(n).vocab[0].g + ':1'); const i = HC.beats.findIndex(b => b.t === 'q' && !b.guess && b.opts.length > 2); HC.i = i; hcEnter(); const b = hcBeat(), q0 = HC.qN;
    hcPick((b.a + 1) % b.opts.length); ya(!HC.ans && b.try !== undefined, 'belum dikunci'); ya(document.querySelector('.hc-fb.hint'), 'petunjuk tampil'); eq(HC.qN, q0 + 1, 'dinilai'); hcPick(b.a); ya(HC.ans && HC.ans.ok, 'benar di percobaan kedua'); eq(HC.qN, q0 + 1, 'tidak dinilai dua kali'); eq(HC.okN, 0, 'tetap dihitung belum lancar'); ya(HC.beats.length > i, 'ditanya lagi');
    const g = HC.beats.findIndex(x => x.guess); if (g >= 0) { HC.i = g; hcEnter(); const x = hcBeat(), q1 = HC.qN; hcPick((x.a + 1) % x.opts.length); ya(HC.ans, 'tebakan langsung dibahas'); eq(HC.qN, q1, 'tebakan tidak dinilai'); } HC.v = 'home';
  });
  await T('Hacimi: kalimat jebakan yang ditulis murid dikenali di polanya sendiri', async () => {
    go('hacimi'); for (let k = 0; k < 25 && ROUTE !== 'hacimi'; k++) await sl(80); hcLs().forEach(L => L.grammar.forEach((g, i) => { const A = hcAj(L.n, i); if (A.x[4]) return; hcStart(L.n, 'g:' + i); HC.i = HC.beats.findIndex(b => b.t === 'free'); hcEnter(); hcFree(A.x[0]); ya(HC.ans && !HC.ans.ok, 'lolos: ' + L.num + '.' + i + ' ' + A.x[0]); })); HC.v = 'home';
    [['我是姓王，叫小明', '我姓王，叫小明'], ['我吃飯跟朋友', '我跟朋友吃飯'], ['他比較很高', '他比較高']].forEach(([a, z]) => eq(hcCheck(a).fix, z, a));
    ['我要去車站坐公車', '我去那裡坐捷運', '就我一個人去', '這樣很好對嗎', '你是姓王還是姓李？', '我把飯吃完了', '他沒有我高', '我在寫功課了', '請你幫我把門關上', '我也很喜歡這裡', '我們先去吃飯吧', '我跟朋友去看電影', '因為下雨，所以我沒去', '你昨天去了哪裡？', '我從來沒吃過臭豆腐', '他高高興興地回家了'].forEach(z => ya(!hcCheck(z).errs.length, 'salah tuduh: ' + z + ' → ' + (hcCheck(z).errs[0] || {}).id));
  });
  await T('Hacimi 3D: warna tetap asli di semua ekspresi dan aman untuk GPU 16-bit', async () => {
    const src = await (await fetch('hacimi3d.js')).text(); ya(!/normalize\(K-E\)/.test(src), 'arah pandang tidak boleh dihitung di fragment shader'); if (!window.HC3D) await new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'hacimi3d.js'; x.onload = ok; x.onerror = no; document.head.appendChild(x); });
    if (!document.createElement('canvas').getContext('webgl')) return;
    for (const e of ['happy', 'joy', 'wow', 'think', 'oops', 'wave', 'sleepy']) { const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:220px;z-index:99'; document.body.appendChild(cv); let bad = 0; const h = HC3D.mount(cv, { mascot, expr: e, fit: 84, onBad: () => { bad = 1; } }); await sl(700); h.dispose(); cv.remove(); ya(!bad, 'salah curiga pada ' + e); }
  });

  /* ---------- Hacimi V2.5: tema A2, peta, catatan murid, kesiapan, suara ---------- */
  const simpan = () => { const j = JSON.stringify({ hc: S.hc || {}, cards: S.cards, tc: S.adapt.tc, days: S.days, st: S.start, td: S.targetDays }); return () => { const o = JSON.parse(j); S.hc = o.hc; S.cards = o.cards; S.adapt.tc = o.tc; S.days = o.days; S.start = o.st; S.targetDays = o.td; HC.v = 'home'; HC.tp = null; HC.ses = 0; HC.win = []; }; };
  await T('Hacimi: semua kata resmi TOCFL sampai A2 diajarkan di bab, pelengkap, atau tema', () => {
    const ada = new Set([...hcLs(), ...hcTs()].flatMap(L => L.vocab.map(v => v.hz))); Object.keys(HC_PLUS).forEach(b => hcPlusV(b).forEach(v => ada.add(v.hz))); const sisa = []; for (let i = 0; i < HC_OFF; i++) if (W[i] && !ada.has(W[i].s) && !ada.has(W[i].w)) sisa.push(W[i].s); ya(sisa.length <= 30, sisa.length + ' kata belum diajarkan: ' + sisa.slice(0, 20).join(' '));
    eq(hcTs().length, 24, 'tema'); eq(new Set(hcTs().flatMap(L => L.vocab.map(v => v.wid))).size, 600, 'kata tema');
  });
  await T('Hacimi: isi tema benar: contoh memuat katanya, pinyin lengkap, tidak dituduh salah', () => {
    hcTs().forEach(L => { const T0 = L.T; L.vocab.forEach(v => { ya(v.ex && v.ex.zh.includes(v.hz), 'contoh ' + v.hz); ya(v.ex.py, 'pinyin ' + v.ex.zh); ya(!hcCheck(v.ex.zh).errs.length, 'salah tuduh ' + v.ex.zh); [...v.hz].filter(isHan).forEach(c => ya(HC_HZ[c], 'cerita ' + c)); }); hcTDlg(T0).forEach(x => ya(x.py && x.id && x.en, 'dialog ' + x.zh)); ya(hcPyOf(T0.r.zh), 'pinyin bacaan ' + T0.id); [...T0.r.q, ...T0.d.q].forEach(q => { eq(new Set(q.slice(1, 4)).size, 3, 'pilihan ' + q[0]); ya(hcPyOf(q[0]) && q[4] && q[5], 'soal ' + q[0]); }); });
  });
  await T('Hacimi: semua bagian tema dan latihan khusus bisa disusun, satu jawaban benar', () => {
    const balik = simpan(); try { const cek = (B, tag) => { ya(B.length > 1, 'kosong ' + tag); B.forEach(b => { if (b.t !== 'q') return; ya(b.a >= 0 && b.a < b.opts.length, 'jawaban ' + tag); eq(new Set(b.opts).size, b.opts.length, 'pilihan kembar ' + tag); }); }; hcTs().forEach(L => hcUnits(L.n).forEach(u => cek(hcBuild(L.n, u), L.num + ' ' + u.k)));
      hcLs().forEach(L => L.grammar.forEach((_, i) => { hcS().kc['g:' + L.n + ':' + i] = [0.4, 6, 4]; })); HC_AJX.forEach((_, i) => { hcS().kc['x:' + i] = [0.4, 6, 4]; }); [...Object.keys(HC_TPR).map(k => 'nada:' + k), ...Object.keys(HC_BPR).map(k => 'bunyi:' + k), 'bentuk', 'dengar', 'baca', 'susun', ...Object.keys(HC_FAM).map(k => 'pola:' + k)].forEach(k => { const u = hcFkUnit('fk:' + k); ya(u, k); cek(hcBuild(HC_NF, u), k); });
      const pola = new Set(Object.keys(HC_FAMK)); hcLs().forEach(L => L.grammar.forEach((_, i) => ya(pola.has(L.num + '.' + i), 'pola tanpa keluarga ' + L.num + '.' + i))); HC_AJX.forEach((_, i) => ya(pola.has('x' + i), 'pola tanpa keluarga x' + i)); } finally { balik(); }
  });
  await T('Peta: antrean memuat semua bab dan tema sekali, sasaran minggu dan sesi harian terisi', () => {
    const balik = simpan(); try { S.hc = {}; const h = hcS(); const o = hcOrdL().map(L => L.n); eq(o.length, 39, 'jumlah'); eq(new Set(o).size, 39, 'kembar'); const b = hcOrdL().filter(L => !L.T).map(L => L.num); ya(b.every((x, i) => x === i + 1), 'urutan bab');
      h.goal = { d: keyAdd(todayKey(), 20), m: 10, dy: 3 }; eq(hcPeta().st, 'kurang', 'waktu mepet harus jujur'); ya(hcPeta().want > 10, 'saran menit'); h.goal = { d: keyAdd(todayKey(), 400), m: 60, dy: 7 }; eq(hcPeta().st, 'aman', 'waktu longgar'); const K = hcWeek(); ya(K.n > 0 && K.ok === 0, 'minggu'); const ids = JSON.stringify(h.wk.ids); hcWeek(); eq(JSON.stringify(h.wk.ids), ids, 'sasaran minggu tidak boleh berubah sendiri');
      const Z = hcSesi(); ya(Z.n >= 1 && Z.next, 'sesi'); const x = Z.next; hcCh(x.n)[x.k] = 90; hcStepDone(x.n, x.k, x.min, 60000); eq(hcSesi().ok, 1, 'langkah selesai tercatat'); eq(hcWeek().ok, 1, 'minggu ikut maju'); const pj = hcQueue().length; h.goal.lean = 1; ya(hcQueue().length < pj, 'jalur hemat lebih pendek'); } finally { balik(); }
  });
  await T('Tes awal: yang tahu semua mulai di atas, yang belum tahu mulai dari Bab 1', () => {
    const balik = simpan(); try { const jalan = f => { S.hc = {}; hcTpStart(); for (let i = 0; i < 60 && HC.tp; i++) hcTpAns(f(HC.tp)); return hcS().tp; }; const a = jalan(t0 => t0.q[t0.i].a); ya(a.lv >= 17, 'jago dapat ' + a.lv); ya(a.n <= 26, 'terlalu panjang ' + a.n); eq(Object.keys(hcS().skip).length, hcLs().filter(L => !kbLessonDone(L.n)).length, 'bab dilewati'); const z = jalan(() => -1); eq(z.lv, 0, 'nol'); eq(Object.keys(hcS().skip).length, 0, 'tanpa lompatan'); const m = jalan(t0 => (t0.lv <= 7 ? t0.q[t0.i].a : -1)); eq(m.lv, 7, 'tengah'); } finally { balik(); }
  });
  await T('Catatan: nada yang tertukar ditemukan, dilatih, lalu berkurang', () => {
    const balik = simpan(); try { S.hc = {}; S.adapt.tc = S.adapt.tc.map(r => r.map(() => 0)); const [x, y] = hcMinPairs(d => d.k === 'nada' && [d.a, d.b].sort().join('-') === '2-3')[0]; eq(hcDiag().length, 0, 'tanpa data harus kosong'); for (let i = 0; i < 6; i++) hcNoteQ({ t: 'q', ty: 'listen', v: x, o: [x, y], mode: 'hear' }, false, 4000, 1); const D = hcDiag().find(d => d.id === 'nada:2-3'); ya(D && D.unit === 'fk:nada:2-3' && D.ev, 'tidak terdeteksi'); hcFkUnit(D.unit).done(90); ya(!hcDiag().some(d => d.id === 'nada:2-3' && !d.cool), 'sesudah dilatih harus reda');
      eq(hcSndDiff(['sì'], ['shì']).p, 'sh-s', 'bunyi sh/s'); eq(hcSndDiff(['yīn'], ['yīng']).p, 'n-ng', 'bunyi n/ng'); eq(hcSndDiff(['mǎi'], ['mài']).k, 'nada', 'nada'); eq(hcWhyMix({ hz: '買', y: ['mǎi'] }, { hz: '賣', y: ['mài'] }, 'hz').k, 'nada'); eq(hcWhyMix({ hz: '找', y: ['zhǎo'] }, { hz: '我', y: ['wǒ'] }, 'hz').k, 'bentuk'); } finally { balik(); }
  });
  await T('Catatan: telinga lemah mengubah pelajaran biasa', () => {
    const balik = simpan(), v0 = Object.getOwnPropertyDescriptor(TTS, 'voice'); try { Object.defineProperty(TTS, 'voice', { configurable: true, get: () => ({ name: 'uji', lang: 'zh-TW' }), set() {} }); S.hc = {}; const h = hcS(); h.sk = { dengar: [0.45, 30, 14], arti: [0.9, 40, 36], pakai: [0.9, 40, 36], bentuk: [0.9, 40, 36] }; const n = hcLs()[0].n, u = hcUnits(n).find(x => x.vi); const B = hcBuild(n, u), C = hcTune(n, u, B); ya(C.length > B.length && C.some(b => b.fk), 'tidak ada selipan'); ya(hcDiag()[0].unit === 'fk:dengar', 'diagnosa'); eq(hcTune(n, { k: 'cek' }, B).length, B.length, 'cek tidak boleh diubah'); } finally { if (v0) Object.defineProperty(TTS, 'voice', v0); else delete TTS.voice; balik(); }
  });
  await T('Kesiapan: naik bersama penguasaan, mengikuti hasil simulasi, dan tidak menjanjikan tanpa bukti', () => {
    const balik = simpan(), k = klState(), tf0 = k.tf; try { k.tf = []; S.hc = {}; S.cards = {}; const a = hcReady(); ya(!a.ok, 'data kosong harus mengaku belum cukup'); eq(a.st, 0, 'nol'); const h = hcS(); for (let i = 0; i < HC_OFF; i++) h.kc['w:' + W[i].s] = [0.95, 6, 0]; const b = hcReady(); ya(b.L.e > a.L.e && b.R.e > a.R.e, 'harus naik'); hcLs().forEach(L => L.grammar.forEach((_, i) => { h.kc['g:' + L.n + ':' + i] = [0.95, 6, 0]; })); HC_AJX.forEach((_, i) => { h.kc['x:' + i] = [0.95, 6, 0]; }); h.sk = { dengar: [0.95, 200, 190], baca: [0.95, 200, 190], arti: [0.95, 200, 190] }; const c = hcReady(); ya(c.L.e >= 62 && c.L.e <= 80, 'menguasai semua → ' + c.L.e); eq(c.conf, 0, 'tanpa simulasi keyakinan tetap kasar'); ya(c.L.r >= 12, 'rentang harus lebar');
      ['L', 'R'].forEach(s => k.tf.push({ sec: s, c: 25, n: 50, scaled: 40, level: 0, parts: {}, form: 1, mode: 'exam', d: todayKey(), ts: 1 })); const d = hcReady(); ya(d.L.e < c.L.e - 12, 'hasil simulasi harus lebih dipercaya: ' + d.L.e); ya(d.L.r < c.L.r, 'rentang menyempit'); ya(d.st < 3, 'belum siap'); const N = hcSimNext(); eq(N.form, 2, 'form yang belum dipakai'); hcLevers(c.m).forEach(l => ya(l[0] > 0, 'pengungkit')); } finally { k.tf = tf0; balik(); }
  });
  await T('Halaman Hacimi: beranda, target, catatan, kesiapan, tema, dan cek mingguan tampil utuh', async () => {
    const balik = simpan(); try { go('hacimi'); for (let k = 0; k < 25 && ROUTE !== 'hacimi'; k++) await sl(80); hcS().goal = { d: keyAdd(todayKey(), 100), m: 20, dy: 5 }; const lihat = (v, n) => { HC.v = v; if (n) HC.n = n; render(); const e = document.querySelector('#hcb'); ya(e && e.innerText.length > 80, v + ' kosong'); ya(!/undefined|NaN|\[object/.test(e.innerText), v + ': ' + (e.innerText.match(/.{0,30}(undefined|NaN|\[object).{0,10}/) || [])[0]); }; ['home', 'goal', 'catat', 'siap'].forEach(v => lihat(v)); lihat('bab', HC_TN + 3); ['t', 'x', 'b'].forEach(m => { HC.map = m; lihat('home'); }); hcCmStart(); ya(HC.tp && HC.tp.q.length >= 12, 'soal cek mingguan'); for (let i = 0; i < 40 && HC.tp; i++) { const q = HC.tp.q[HC.tp.i]; document.querySelector('[data-a="hctp"][data-v="' + (i % 3 ? q.a : -1) + '"]').click(); } eq(HC.v, 'cmok', 'hasil cek'); eq(hcS().cm.length, 1, 'tercatat'); lihat('cmok'); } finally { balik(); }
  });
  await T('Suara Hacimi: daftar cocok dengan isi paket, dan teks yang tidak ada memakai suara HP', async () => {
    await new Promise(ok => { HV.load(ok); setTimeout(ok, 6000); }); ya(HV.map, 'suara.js tidak termuat'); eq(HV.find('zzz'), null); eq(HV.find('這句話一定沒有人說過哈哈哈'), null); if (!HV.map.size) return; const tot = {}; HV.map.forEach(c => { tot[c[0]] = Math.max(tot[c[0]] || 0, c[1] + c[2]); }); for (const i of [0, HV.packs.length - 1]) { const b = new Uint8Array(await HV.pack(i)); eq(b.length, tot[i], 'ukuran paket ' + i); HV.map.forEach(c => { if (c[0] === i) ya(b[c[1]] === 0xff && (b[c[1] + 1] & 0xe0) === 0xe0, 'awal klip bukan MP3'); }); }
    const L = hcLs()[0].dialog[0]; ya(hcTs().flatMap(x => x.vocab).filter(v => HV.find(v.ex.zh, 'F')).length > 400, 'contoh tema bersuara'); ya(L, 'dialog');
  });

  /* ---------- V2.6 Mocktest Terverifikasi ---------- */
  // pulihkan hanya bagian S yang berubah (log, hasil, kartu, statistik), supaya uji tidak meninggalkan jejak
  const mqSnap = () => { const b = {}; Object.keys(S).forEach(k => { b[k] = JSON.stringify(S[k]); }); return () => { Object.keys(S).forEach(k => { if (!(k in b)) delete S[k]; else if (JSON.stringify(S[k]) !== b[k]) S[k] = JSON.parse(b[k]); }); }; };
  const mqSiap = () => new Promise(ok => { mqLoad(ok); setTimeout(ok, 8000); });
  /* jalankan satu tahap tanpa audio: tandai semua soal tahap ini tampil + dijawab, lalu kumpulkan */
  const mqJawabTahap = benar => { TF.phase = 'q'; TF.qs.forEach(q => { if (!q.seen) { q.seen = 1; q.user = benar(q) ? q.a : (q.a + 1) % q.opts.length; q.ms = 4000; } }); TF.i = TF.qs.length - 1; tfSubmit(false); clearTimeout(TF && TF.pt); };
  const mqTutup = () => { if (TF) { TF.xp = 0; clearTimeout(TF.pt); } tfClose(); };
  await T('Mocktest: bank dan mesin adaptif termuat, tiap modul 10 / 8 / 7 soal', async () => {
    await mqSiap(); ya(window.TF_MOCK && window.XBA, 'mocktest.js / adaptif.js tidak termuat'); ya(TFD && TF_ICONS, 'tocfl.js');
    ['L', 'R'].forEach(sec => eq(JSON.stringify(TF_MOCK.sesi[sec].tahap), '[10,8,7]', 'tahap ' + sec));
    Object.keys(TF_MOCK.modul).forEach(k => eq(XBA.susun(TF_MOCK, k, 0).length, [10, 8, 7][+k[1] - 1], 'jumlah soal ' + k));
    ['L2A1', 'L2A2', 'L2B1', 'L3A1', 'L3A2', 'L3B1', 'R2A1', 'R2A2', 'R2B1', 'R3A1', 'R3A2', 'R3B1'].forEach(k => ya(TF_MOCK.modul[k], 'modul ' + k));
    eq(Object.keys(MQ_ID).length, 110, 'jumlah soal di indeks');
  });
  await T('Mocktest: semua gambar memakai ikon yang ada di TF_ICONS, label ≤ 9 karakter', () => {
    const miss = []; const cek = (p, at) => { (p.i || []).forEach(x => { if (!TF_ICONS[x]) miss.push(at + ':' + x); }); if (!(p.i || []).length) miss.push(at + ': tanpa ikon'); if (p.b && [...String(p.b)].length > 9) miss.push(at + ': label ' + p.b); };
    Object.values(TF_MOCK.modul).flat().forEach(it => { if (it.pic) cek(it.pic, it.id); if (it.type === 'Lpic' || it.type === 'Rpic') it.opts.forEach((o, j) => cek(o, it.id + '#' + j)); });
    eq(miss.join(', '), '', 'ikon hilang');
    const q = MQ_ID['L1-5'] || Object.values(MQ_ID).find(x => x.q.type === 'Lpic'); ya(tfPic(q.q.opts[0]).includes('<svg') || tfPic(q.q.opts[0]).includes('tf-pic'), 'gambar tidak tergambar');
  });
  await T('Mocktest: rute adaptif mengikuti jawaban, level dan keyakinan masuk akal', () => {
    const tahap1 = XBA.susun(TF_MOCK, 'L1', 0), A = ok => tahap1.map(q => ({ b: q.b, n: q.opts.length, ok: ok(q), jb: q.jb }));
    eq(XBA.rute(A(() => true)), 'B1', 'semua benar'); eq(XBA.rute(A(() => false)), 'A1', 'semua salah'); eq(XBA.rute(A(q => q.lv === 'A1')), 'A1', 'hanya soal A1 yang benar');
    eq(XBA.rute([]), 'A2', 'tanpa jawaban mulai dari tengah');
    const L = XBA.level(A(() => false)); eq(L.k, 0, 'semua salah = belum A1'); ya(L.p.length === 4 && Math.abs(L.p.reduce((a, b) => a + b, 0) - 1) < 1e-6, 'peluang berjumlah 1');
    const L2 = XBA.level(A(() => true)); ya(L2.k >= 2, 'semua benar ≥ A2: ' + L2.k); ya(!L2.pasti ? L2.antara.length === 2 : true, 'tidak pasti → dua level');
  });
  await T('Mocktest: tes lengkap 25 + 25 soal, rute naik untuk yang benar semua, hasil di klState().mt (bukan tfState)', async () => {
    const balik = mqSnap(), tf0 = JSON.stringify(tfState()); try {
      mqS().jalan = null; const h0 = mqS().hasil.length, n0 = mqS().log.length;
      mqOpen({ sec: 'full', twice: 0 }); await sl(30); ya(TF && TF.mt && TF.phase === 'cover', 'sampul'); eq(TF.qs.length, 10, 'tahap 1');
      ya($('#tf.mq') && $('#tfbody').innerText.includes(mqSub()), 'subjudul wajib di sampul');
      mqJawabTahap(() => true); eq(TF.phase, 'stage', 'layar antar-tahap'); eq(TF.qs.length, 18, 'tahap 2'); eq(TF.mt.ses.L.tahap[1], 'L2B1', 'rute tahap 2');
      ya(mqS().jalan && mqS().jalan.sec === 'L', 'posisi tersimpan setelah tahap');
      mqJawabTahap(() => true); eq(TF.qs.length, 25, 'tahap 3'); eq(TF.mt.ses.L.tahap[2], 'L3B1', 'rute tahap 3');
      mqJawabTahap(() => true); eq(TF.phase, 'break', 'istirahat sebelum Reading'); eq(TF.results.length, 1);
      tfToReading(); eq(TF.sec, 'R'); eq(TF.qs.length, 10, 'reading tahap 1');
      for (let k = 0; k < 3; k++) mqJawabTahap(() => true);
      eq(TF.phase, 'result', 'hasil'); eq(TF.results.length, 2); TF.results.forEach(x => { eq(x.qs.length, 25, 'soal ' + x.sec); eq(x.res.rute.length, 3, 'rute ' + x.sec); eq(x.res.c, 25, 'benar ' + x.sec); ya(x.res.k >= 2, 'level ' + x.sec + ' ' + x.res.k); });
      const H = mqS().hasil; eq(H.length, h0 + 1, 'hasil tersimpan'); ya(H[H.length - 1].L && H[H.length - 1].R, 'dua sesi'); eq(mqS().log.length, Math.min(600, n0 + 50), 'log 50 jawaban'); eq(mqS().jalan, null, 'tes selesai = tidak ada posisi');
      eq(JSON.stringify(tfState()), tf0, 'tfState tidak boleh berubah (Hacimi membaca skor simulasi dari sana)');
      const body = $('#tfbody').innerText; ya(/Listening/.test(body) && /Reading/.test(body), 'kartu hasil'); ya(!/resmi TOCFL|S[1-9]\b|lulus TOCFL/i.test(body.replace(/bukan (hasil|skor|soal) (atau nilai )?(TOCFL )?resmi|not (an )?official/gi, '')), 'tidak boleh mengaku resmi');
      ya($('#tfbody .mq-jeb'), 'tabel jebakan'); $('#tfbody [data-t="review"]').click(); ya($('#tfbody .tf-rev'), 'pembahasan'); ya($('#tfbody').innerText.includes(t('Jawaban')), 'isi pembahasan');
    } finally { mqTutup(); balik(); }
  });
  await T('Mocktest: yang salah semua dibawa ke modul A1 dan hasilnya belum A1 / A1', async () => {
    const balik = mqSnap(); try {
      mqS().jalan = null; mqOpen({ sec: 'L', twice: 0 }); await sl(30);
      for (let k = 0; k < 3; k++) mqJawabTahap(() => false);
      eq(TF.phase, 'result'); const r = TF.results[0].res; eq(r.rute.join(','), 'L1,L2A1,L3A1', 'rute'); ya(r.k <= 1, 'level ' + r.k); eq(TF.results.length, 1, 'hanya Listening');
    } finally { mqTutup(); balik(); }
  });
  await T('Mocktest: ditutup di tengah Reading → dilanjutkan di soal yang sama, urutan pilihan dan sisa waktu sama', async () => {
    const balik = mqSnap(); try {
      mqS().jalan = null; mqOpen({ sec: 'R', twice: 0 }); await sl(30); TF.phase = 'q'; TF.deadline = Date.now() + 20 * 60000; TF.t0 = Date.now() - 10 * 60000;
      for (let i = 0; i < 6; i++) { tfShow(i); tfPick((TF.qs[i].a + (i % 2)) % TF.qs[i].opts.length); } tfShow(6);
      tfShow(2); eq(TF.i, 6, 'reading tidak boleh mundur');
      const lama = TF.qs.slice(0, 7).map(q => [q.id, JSON.stringify(q.opts), q.user, q.a].join('|'));
      mqTutup(); const j = mqS().jalan; ya(j, 'posisi tersimpan saat ditutup'); eq(j.i, 6); eq(j.sec, 'R'); ya(j.sisa > 19 * 60000 && j.sisa <= 20 * 60000, 'sisa waktu ' + j.sisa);
      const kopi = JSON.parse(JSON.stringify(j)); mqOpen(kopi.cfg, kopi); await sl(30);
      eq(TF.i, 6, 'lanjut di soal 7'); eq(TF.phase, 'cover'); eq(JSON.stringify(TF.qs.slice(0, 7).map(q => [q.id, JSON.stringify(q.opts), q.user, q.a].join('|'))), JSON.stringify(lama), 'soal, pilihan, dan jawaban sama');
      ya($('#tfbody').innerText.includes('7 / 25'), 'sampul menyebut posisi'); eq(TF.mt.sisa, j.sisa, 'sisa waktu dibawa');
    } finally { mqTutup(); balik(); }
  });
  await T('Mocktest: latihan satu per satu, pembahasan langsung, kata salah masuk FSRS, level tidak berubah', async () => {
    const balik = mqSnap(); try {
      const h0 = mqS().hasil.length, n0 = mqS().log.length, c0 = Object.keys(S.cards).length;
      mqLatih('R'); await sl(30); ya(TF && TF.mt.latih, 'latihan terbuka'); eq(TF.qs.length, 1);
      const q = TF.qs[0]; tfPick((q.a + 1) % q.opts.length); ya(q.done, 'langsung dinilai'); ya($('#tffb .tf-exp.bad'), 'pembahasan tampil');
      const e = mqS().log[mqS().log.length - 1]; eq(e[0], q.id); eq(e[2], 0); eq(e[6], 'l', 'tercatat sebagai latihan'); eq(mqS().log.length, Math.min(600, n0 + 1));
      ya(Object.keys(S.cards).length >= c0, 'kartu'); eq(mqS().hasil.length, h0, 'latihan tidak mengubah level');
      tfSubmit(false); eq(TF.qs.length, 2, 'soal berikutnya'); ya(TF.qs[1].id !== q.id, 'tidak mengulang soal yang sama');
      for (let k = 0; k < 12; k++) { const x = TF.qs[TF.qs.length - 1]; tfPick(x.a); tfSubmit(false); } eq(new Set(TF.qs.map(x => x.id)).size, TF.qs.length, '14 soal latihan tanpa ulangan');
    } finally { mqTutup(); balik(); }
  });
  await T('Mocktest: semua kalimat menyimak diputar dari paket suara khusus yang tersimpan di HP', async () => {
    await new Promise(ok => { HV.load(ok); setTimeout(ok, 6000); }); ya(HV.map && HV.map.size, 'suara.js tidak termuat');
    await new Promise(ok => { mqSuara(ok); setTimeout(ok, 20000); }); eq(MQV.st, 2, 'paket suara mocktest siap'); ya(MQV.buf && MQV.buf.byteLength > 1e6, 'paket dipegang di memori');
    const c = await caches.open('xb-suara'); let ada = null; for (let k = 0; k < 30 && !ada; k++) { ada = await c.match('suara/' + MQV.f + '.bin'); if (!ada) await sl(100); }
    ya(ada, 'paket tersimpan di Cache Storage xb-suara (tetap ada tanpa internet)');
    mqBaru({ sec: 'L', twice: 0 });
    try {
      ya(HV.all(), 'suara Hacimi harus dipaksa menyala selama mocktest');
      const miss = [], luar = [], cek = (zh, who) => { const r = HV.find(String(zh).replace(/[()（）＿]/g, '').replace(/\n/g, '，'), who); if (!r) miss.push(who + ':' + zh); else if (r.some(x => x[0] !== MQ_PK)) luar.push(who + ':' + zh); };
      Object.keys(TF_MOCK.modul).filter(k => k[0] === 'L').forEach(k => XBA.susun(TF_MOCK, k, 0).forEach(q => {
        if (q.type === 'L1') q.opts.forEach(o => { cek(o.zh, 'F'); cek(o.zh, 'M'); });        // pilihan diacak: tiap pilihan bisa dibaca pria atau wanita
        else { q.dlg.forEach(l => cek(l.zh, l.sp === 'M' ? 'M' : 'F')); cek('問：' + q.q.zh, 'N'); }
      }));
      for (let n = 1; n <= 25; n++) cek('第' + numZh(n) + '題。', 'N');
      eq(miss.slice(0, 5).join(' / '), '', miss.length + ' kalimat tanpa klip'); eq(luar.slice(0, 5).join(' / '), '', luar.length + ' kalimat masih diambil dari paket lain');
      const r = HV.find('第一題。', 'N'), ab = await HV.pack(r[0][0]), h = new Uint8Array(ab, r[0][1], 3);
      ya(h[0] === 0x49 && h[1] === 0x44 && h[2] === 0x33 || h[0] === 0xff && (h[1] & 0xe0) === 0xe0, 'klip dari paket mocktest berawalan MP3');
    } finally { TF = null; }
    ya(HV.find('第一題。', 'N')[0][0] !== MQ_PK, 'di luar mocktest, menu lain tetap memakai paket biasa');
  });
  await T('Mocktest: klip yang lambat mulai tidak dipotong pemutar listening', async () => {
    await new Promise(ok => { mqSuara(ok); setTimeout(ok, 20000); }); if (MQV.st !== 2) return;
    hushAll(); tfStop(); await sl(300);                                                    // suara berantai dari uji lain berhenti dulu
    const p0 = HV.play, h0 = HV.halt, ini = u => u && u.text === '第一題。'; let potong = 0, main = 0;
    HV.play = function (u) { if (!ini(u)) return p0.apply(this, arguments); main++; return new Promise(ok => setTimeout(ok, 4500)); };   // = unduhan/HP lambat; tfPlay lama memotong di 2,5 + 4 × 0,42 = 4,18 dtk
    HV.halt = function () { if (ini(this.cur)) potong++; return h0.call(this); };
    mqBaru({ sec: 'L', twice: 0 });
    try { const t0 = Date.now(); await new Promise(ok => { tfPlay([{ who: 'N', zh: '第一題。', gap: 10 }], ok); setTimeout(ok, 9000); }); eq(main, 1, 'klip diputar lewat HV'); eq(potong, 0, 'tidak dipotong'); ya(Date.now() - t0 >= 4400, 'menunggu klip selesai'); }
    finally { HV.play = p0; HV.halt = h0; tfStop(); TF = null; }
  });
  await T('Mocktest: gambar dari paket tampil dengan badge di atasnya, dan SVG lama tetap jadi cadangan', async () => {
    const idx = await mqgIndeks(); ya(idx && typeof idx.n === 'number', 'indeks gambar termuat');
    ya((await (await fetch('sw.js', { cache: 'no-store' })).text()).includes("!k.startsWith('xb-gambar')"), 'sw.js tidak menghapus cache gambar saat rilis');
    const sp = Object.values(TF_MOCK.modul).flat().find(x => x.id === 'L3A1-4').opts[0], k = mqgKunci(sp); eq(k, 'polos__clock', 'kunci sama dengan manifest');
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 6; cv.getContext('2d').fillRect(0, 0, 8, 6);
    const buf = await (await new Promise(ok => cv.toBlob(ok, 'image/webp'))).arrayBuffer(), n = buf.byteLength;
    const s0 = { ...MQG }; await new Promise(ok => { loadTF(ok); setTimeout(ok, 8000); });
    Object.assign(MQG, { st: 2, fmt: 'w', buf, url: new Map(), idx: { n: 1, g: { [k]: { t: 'Jam contoh', k: [0, 0, 0, n], b: [0, 0, 0, n], j: [0.5, 0.5, 0.2] } } } });
    mqBaru({ sec: 'L', twice: 0 });
    try {
      TF.mt.g = null; let h = tfPic(sp); eq(TF.mt.g, 1, 'gaya gambar dipilih sekali per bagian');
      ya(h.includes('tfp tfi') && h.includes('<img src="blob:'), 'lukisan dari paket'); ya(h.includes('aria-label="Jam contoh, tanda bertuliskan ' + sp.b + '"'), 'teks alt + isi badge');
      ya(h.includes('class="tf-badge"') && h.includes('>' + sp.b + '<') && h.includes('tf-jarum'), 'badge dan jarum digambar kode');
      ya(!tfPic({ i: ['cat'], bg: 'park' }).includes('tfi'), 'gambar yang belum ada memakai SVG');
      const lain = { i: ['cat'], bg: 'park' }; TF.qs.push({ id: 'uji', type: 'Lpic', opts: [sp, lain, sp] }); const i0 = TF.i; TF.i = TF.qs.length - 1;
      ya(!tfPic(sp).includes('tfi'), 'opsi satu soal tidak dicampur lukisan dan SVG'); TF.qs.pop(); TF.i = i0;
      TF.mt.g = 0; ya(!tfPic(sp).includes('tfi'), 'bagian yang dimulai sebelum paket siap tetap SVG');
      const d = document.createElement('div'); TF.mt.g = 1; d.innerHTML = tfPic(sp, 'big'); document.body.appendChild(d);
      const img = d.querySelector('img'); await new Promise(ok => { if (img.complete) ok(); img.onload = img.onerror = ok; }); ya(img.naturalWidth === 8, 'gambar bisa dibuka'); d.remove();
    } finally { TF = null; Object.assign(MQG, s0); }
    ya(!tfPic(sp).includes('tfi'), 'di luar mocktest tetap SVG');
  });
  await T('Mocktest: hub, kartu masuk di Kelas dan Simulasi TOCFL tampil dengan subjudul wajib', async () => {
    const v0 = VK.view; try {
      ya(tfBanner().includes('data-a="mqopen"') && tfBanner().includes(mqSub()), 'kartu masuk di peta Kelas'); ya(U2_KL.mqopen, 'ikon ubin');
      ya(vTocfl().includes('data-a="mqopen"'), 'tautan di Simulasi TOCFL');
      go('kelas'); for (let k = 0; k < 25 && ROUTE !== 'kelas'; k++) await sl(80); ACT.mqopen(); await sl(60);
      const m = $('#main'); ya(m.innerText.includes('Mocktest Terverifikasi') && m.innerText.includes(mqSub()), 'hub'); ya(m.querySelector('[data-a="mqgo"]') && m.querySelectorAll('[data-a="mqlatih"]').length === 2, 'tombol mode');
    } finally { VK.view = v0; render(); }
  });

  /* ---------- semua halaman ---------- */
  // Dari baris perintah (uji.mjs → ?cli=1) browser tanpa jendela tidak menggambar frame,
  // jadi transisi antar halaman tidak pernah selesai di sana: dimatikan khusus untuk jalur itu.
  if (/[?&]cli=1/.test(location.search)) PK.noVT = true;
  for (const r of ROUTES.map(x => x[0])) {
    await T('halaman terbuka: ' + r, async () => {
      go(r); for (let k = 0; k < 25 && ROUTE !== r; k++) await sl(100); await sl(280);
      const m = document.querySelector('#main'); eq(ROUTE, r, 'rute'); ya(m && m.innerText.length > 40, 'halaman kosong'); ya(!m.innerText.includes('Halaman gagal dimuat'), 'halaman gagal dimuat');
    });
  }

  const gagal = res.filter(x => !x.ok);
  sum.textContent = gagal.length ? `${gagal.length} dari ${res.length} uji GAGAL` : `Semua ${res.length} uji lolos`;
  sum.style.color = gagal.length ? '#c73b55' : '#1b8560';
  window.__tes = { ok: res.length - gagal.length, gagal: gagal.length, daftar: res };
})();
