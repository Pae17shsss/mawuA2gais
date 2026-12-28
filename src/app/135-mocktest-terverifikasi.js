/* ========== V2.6 · MOCKTEST TERVERIFIKASI ==========
   Tes adaptif A1 / A2 / B1 dari bank soal orisinal (mocktest.js) dan mesin adaptif (adaptif.js).
   Satu tes = Sesi 1 聽力 (10 + 8 + 7 soal) lalu Sesi 2 閱讀 (10 + 8 + 7 soal, 30 menit untuk satu sesi).
   Tahap 1 campuran; tahap 2 dipilih dari jawaban tahap 1, tahap 3 dari semua jawaban sebelumnya (XBA.rute).
   Layar memakai mesin Simulasi TOCFL (063): fungsinya dibungkus, tidak ditulis ulang.
   Semua data ada di klState().mt, BUKAN tfState() (Hacimi membaca skor simulasi dari sana).
   Suara: klip Hacimi (134) dipaksa menyala selama mocktest; semua kalimat menyimak sudah dirender. */
const MQ_SUB_ID = 'Soal orisinal yang sudah dicek, bukan soal resmi TOCFL';
const mqSub = () => hcL(MQ_SUB_ID, 'Original, checked questions, not official TOCFL questions');
const mqLepas = () => hcL('Xiǎobù tidak berafiliasi dengan SC-TOP, penyelenggara TOCFL. "Terverifikasi" berarti setiap soal lolos pemeriksaan Xiǎobù di atas, bukan diverifikasi oleh SC-TOP.', 'Xiǎobù is not affiliated with SC-TOP, the organiser of TOCFL. "Verified" means every question passed Xiǎobù’s checks above; it is not verified by SC-TOP.');
const MQ_LVN = [['Belum A1', 'Pre-A1'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1']];
const mqLvTxt = k => (k ? MQ_LVN[k][0] : hcL('pra-A1', 'pre-A1'));
const mqLvNama = lv => { const k = Math.max(0, ['pra-A1', 'A1', 'A2', 'B1'].indexOf(lv)); return hcL(MQ_LVN[k][0], MQ_LVN[k][1]); };
/* 12 jebakan (blueprint §6): nama + cara menghindarinya. Hanzi selalu dengan pinyin. */
const MQ_JB = {
  kata: ['Kata kunci', 'Key word', 'Pengecoh hanya mengganti satu kata, mis. 貓 māo (kucing) / 狗 gǒu (anjing). Dengarkan kata bendanya sampai habis.', 'Distractors swap one word, e.g. 貓 māo (cat) / 狗 gǒu (dog). Catch the exact noun.'],
  angka: ['Angka & waktu', 'Numbers & time', 'Catat setiap angka. 十六 shíliù (16) dan 六十 liùshí (60) sering ditukar; jam film berbeda dengan jam bertemu.', 'Note every number: 十六 shíliù (16) vs 六十 liùshí (60); the film time is not the meeting time.'],
  siapa: ['Siapa yang …', 'Who did it', 'Isi pilihannya benar, tetapi milik orang lain. Tandai siapa yang bicara: 男的 nánde (pria) atau 女的 nǚde (wanita).', 'The content is right but belongs to the other speaker. Track 男的 nánde (man) / 女的 nǚde (woman).'],
  batal: ['Rencana berubah', 'Changed plans', 'Usul pertama sering dibatalkan sesudah 可是 kěshì / 不過 búguò (tetapi) atau 賣完了 mài wán le (habis terjual). Jawabannya ada sesudah kata itu.', 'The first idea is often dropped after 可是 kěshì / 不過 búguò (but) or 賣完了 mài wán le (sold out). The answer comes after.'],
  urutan: ['Urutan', 'Order', 'Semua pilihan memang terjadi; yang ditanya urutannya. Perhatikan 先 xiān (dulu) … 再 zài (baru) … dan 然後 ránhòu (lalu).', 'Every option happens; the question is the order. Watch 先 xiān … 再 zài … and 然後 ránhòu.'],
  negasi: ['Cari yang salah', 'Find the false one', 'Pertanyaan 哪一個是錯的 nǎ yí ge shì cuò de (mana yang salah): tiga pilihan benar. Cek satu per satu ke teks.', '哪一個是錯的 nǎ yí ge shì cuò de (which is false): three options are true. Check each against the text.'],
  mutlak: ['Kata mutlak', 'Absolute words', 'Pilihan dengan 都 dōu / 所有 suǒyǒu / 完全 wánquán / 每 měi (semua, selalu) salah bila ada satu contoh yang membantahnya.', 'Options with 都 dōu / 所有 suǒyǒu / 完全 wánquán / 每 měi fail if one example contradicts them.'],
  gema: ['Kata gema', 'Echo words', 'Kata yang terdengar dipakai lagi dengan makna lain. Jangan memilih hanya karena katanya sama dengan audio atau teks.', 'Words from the audio or text return with another meaning. Do not pick an option just because it repeats them.'],
  ide: ['Ide pokok', 'Main idea', 'Pilihan yang salah sering berupa detail yang benar. Tanyakan: ini inti seluruh teks, atau hanya satu bagiannya?', 'Wrong options are often true details. Ask: is this the point of the whole text or one part?'],
  tersirat: ['Maksud tersirat', 'Implied meaning', 'Sikap dan maksud tidak disebut langsung. Simpulkan dari alasan, nada, dan kalimat sesudah 可是 kěshì (tetapi).', 'Attitude is never stated outright. Infer it from reasons, tone, and what follows 可是 kěshì.'],
  parafrase: ['Parafrase', 'Paraphrase', 'Jawaban benar memakai kata lain dengan arti sama, mis. 打工 dǎgōng → 工作 gōngzuò (bekerja).', 'The right option uses other words with the same meaning, e.g. 打工 dǎgōng → 工作 gōngzuò (work).'],
  pola: ['Pola kalimat', 'Grammar pattern', 'Pasangan tata bahasa menentukan arti: 雖然 suīrán … 可是 kěshì (walaupun … tetapi), 還沒 hái méi … 就 jiù (belum … sudah).', 'Paired patterns decide the meaning: 雖然 suīrán … 可是 kěshì, 還沒 hái méi … 就 jiù.']
};
const mqJbNama = jb => (MQ_JB[jb] ? hcL(MQ_JB[jb][0], MQ_JB[jb][1]) : jb);
const mqJbTip = jb => (MQ_JB[jb] ? hcL(MQ_JB[jb][2], MQ_JB[jb][3]) : '');

/* ---------- data: klState().mt ---------- */
function mqS() {
  const k = klState(); const m = k.mt && typeof k.mt === 'object' ? k.mt : (k.mt = {});
  if (!Array.isArray(m.log)) m.log = []; if (!Array.isArray(m.hasil)) m.hasil = [];
  if (!m.dilihat || typeof m.dilihat !== 'object') m.dilihat = {}; if (m.jalan === undefined) m.jalan = null;
  if (!m.cfg || typeof m.cfg !== 'object') m.cfg = { sec: 'full', twice: 0 };
  if (!m.lat || typeof m.lat !== 'object') m.lat = { L: [0, 0], R: [0, 0] };
  return m;
}
/* log: [id, pilihan asli (−1 = kosong), benar 1/0, ms, ganti, hari, 't' tes | 'l' latihan] — maks. 600 */
function mqCatat1(q, mode) {
  const m = mqS(); m.log.push([q.id, q.user === null ? -1 : q.perm ? q.perm[q.user] : q.user, q.user === q.a ? 1 : 0, Math.round(q.ms || 0), q.ganti || 0, todayKey(), mode]);
  if (m.log.length > 600) m.log.splice(0, m.log.length - 600); m.dilihat[q.id] = (m.dilihat[q.id] || 0) + 1;
}

/* ---------- memuat bank + mesin (sekali, setelah tocfl.js untuk ikon) ---------- */
const MQL = { st: 0, wait: [] };
let MQ_ID = null;
const mqAda = () => !!(window.TF_MOCK && window.XBA && TFD);
function mqLoad(cb) {
  if (cb) MQL.wait.push(cb); HV.load();
  const go = () => { mqIndex(); MQL.st = 2; const w = MQL.wait; MQL.wait = []; w.forEach(f => { try { f(); } catch (e) { console.error('mqLoad', e); } }); };
  if (mqAda()) return go(); if (MQL.st === 1) return; MQL.st = 1;
  const tf = n => (TFD ? tfOk() : TF_BUSY && n < 80 ? setTimeout(() => tf(n + 1), 150) : loadTF(tfOk));
  const tfOk = () => {
    const need = [['TF_MOCK', 'mocktest.js'], ['XBA', 'adaptif.js']].filter(([g]) => !window[g]); let left = need.length, bad = 0;
    if (!left) return go();
    need.forEach(([, f]) => { const s = document.createElement('script'); s.src = f + '?v=k170'; s.async = true;
      s.onload = () => { if (--left === 0 && !bad) go(); };
      s.onerror = () => { bad = 1; MQL.st = 0; MQL.wait = []; s.remove(); toast(hcL('Soal mocktest belum bisa dimuat. Cek koneksi, lalu coba lagi.', 'Mock test questions could not load. Check your connection and try again.')); };
      document.head.appendChild(s); });
  };
  tf(0);
}
/* indeks id → soal siap pakai (bentuk XBA.susun), dipakai untuk log, latihan, dan pola jangka panjang */
function mqIndex() {
  if (MQ_ID) return MQ_ID; MQ_ID = {};
  Object.keys(TF_MOCK.modul).forEach(kode => XBA.susun(TF_MOCK, kode, 0).forEach(q => { MQ_ID[q.id] = { q, kode, sec: kode[0], b: q.b, n: q.opts.length, jb: q.jb, lv: q.lv, topik: q.topik }; }));
  return MQ_ID;
}
const mqTahap = sec => TF_MOCK.sesi[sec].tahap;                                   // [10, 8, 7]
const mqTot = sec => mqTahap(sec).reduce((a, b) => a + b, 0);
const mqBatas = sec => mqTahap(sec).reduce((a, b) => a.concat((a[a.length - 1] || 0) + b), []);   // [10, 18, 25]
const mqTahapKe = (sec, i) => { const B = mqBatas(sec); return i < B[0] ? 1 : i < B[1] ? 2 : 3; };
const mqIntroAll = () => { const o = {}; ['L', 'R'].forEach(s => TF_PARTS[s].forEach(P => { o[s + P.p] = 1; })); return o; };
const mqTebak = q => q.user !== null && q.ms != null && q.ms < 2000;            // < 2 detik = tebakan
function mqJwb(qs, tanpaTebak) { return qs.filter(q => q.seen && !(tanpaTebak && mqTebak(q))).map(q => ({ b: q.b, n: q.opts.length, ok: q.user === q.a, jb: q.jb })); }
function mqLogJwb(sec, tanpaTebak) {
  const I = MQ_ID || {}; return mqS().log.filter(e => I[e[0]] && I[e[0]].sec === sec && !(tanpaTebak && e[1] >= 0 && e[3] < 2000)).map(e => { const x = I[e[0]]; return { b: x.b, n: x.n, ok: !!e[2], jb: x.jb }; });
}
/* pilihan diacak sekali per soal, urutannya disimpan supaya tes yang dilanjutkan tampil sama persis */
function mqAcak(q, perm) {
  const n = q.opts.length; let p = perm[q.id]; if (!Array.isArray(p) || p.length !== n) p = perm[q.id] = shuffle([...Array(n).keys()]);
  const src = q.type === 'Rcomp' ? q.q : q.src; const o0 = q.opts, a0 = q.a;
  q.opts = p.map(k => o0[k]); q.a = p.indexOf(a0); q.perm = p; if (src.optsPy) q.optsPy = p.map(k => src.optsPy[k]);
}
function mqTambah(kode) {
  const ses = TF.mt.ses[TF.sec]; const items = XBA.susun(TF_MOCK, kode, TF.qs.length);
  items.forEach(q => mqAcak(q, ses.perm)); ses.tahap.push(kode); TF.qs.push(...items); return items;
}
function mqTeks(qs) {
  const out = []; qs.forEach(q => { out.push('第' + numZh(q.n) + '題。'); if (q.type === 'L1') q.opts.forEach(o => out.push(o.zh)); else if (q.dlg) { q.dlg.forEach(l => out.push(l.zh)); out.push('問：' + q.q.zh); } });
  return out;
}

/* ---------- membuka tes ---------- */
function mqBaru(cfg, mode) {
  const sec = mode === 'practice' ? cfg.sec : cfg.sec === 'R' ? 'R' : 'L';
  TF = { mt: { cfg, ses: {}, sisa: null, lewat: 0, fase: null }, cfg: Object.assign({}, cfg), form: 'MT', sec, mode: mode || 'exam', qs: [], i: 0, phase: 'cover', t0: 0, deadline: 0, results: [], twice: !!cfg.twice, introDone: mqIntroAll() };
  TF.mt.ses[sec] = { tahap: [], perm: {} };
}
function mqLayar() {
  hushAll(); closeModal(); tfStop();
  let el = $('#tf'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'tf'; el.className = 'tf mq'; el.innerHTML = tfShell(); document.body.appendChild(el); document.body.classList.add('in-session');
  el.addEventListener('click', mqClick);
}
function mqOpen(cfg, jalan) {
  mqLoad(() => {
    if (jalan && jalan.v !== TF_MOCK.versi) { mqS().jalan = null; save(true); toast(hcL('Bank soal sudah diperbarui, jadi tes lama tidak bisa dilanjutkan. Mulai tes baru, ya.', 'The question bank was updated, so the old test cannot resume. Please start a new one.')); return render(); }
    mqBaru(jalan ? jalan.cfg : cfg);
    if (jalan) mqPulih(jalan); else mqTambah(TF.sec + '1');
    mqLayar();
    if (TF.mt.fase === 'break') return mqJeda();
    tfCover();
  });
}
function mqPulih(j) {
  const M = TF.mt; TF.twice = !!j.cfg.twice;
  const bangun = sec => { const x = j.ses[sec]; TF.sec = sec; TF.qs = []; M.ses[sec] = { tahap: [], perm: (x && x.perm) || {} }; (x && x.tahap.length ? x.tahap : [sec + '1']).forEach(k => mqTambah(k));
    TF.qs.forEach(q => { const a = j.ans[q.id]; if (a) { q.user = a[0]; q.ms = a[1]; q.ganti = a[2]; q.seen = !!a[3]; } }); };
  if (j.ses.L && (j.sec === 'R' || j.fase === 'break')) { bangun('L'); TF.results.push({ res: (j.hasil && j.hasil[0]) || mqNilai('L', TF.qs), qs: TF.qs.filter(q => q.seen), sec: 'L' }); }
  if (j.fase !== 'break') { bangun(j.sec); TF.i = clamp(j.i | 0, 0, TF.qs.length - 1); }
  M.sisa = j.sisa; M.lewat = j.lewat || 0; M.fase = j.fase;
}
/* posisi tes disimpan setiap soal tampil dan setiap jawaban, jadi app boleh ditutup kapan saja */
function mqSimpan(now) {
  if (!TF || !TF.mt || TF.mode !== 'exam' || TF.phase === 'result' || TF.phase === 'end') return; const m = mqS(), M = TF.mt;
  const ses = {}; Object.keys(M.ses).forEach(k => { ses[k] = { tahap: M.ses[k].tahap.slice(), perm: M.ses[k].perm }; });
  const ans = {}; const put = q => { if (q.seen || q.user !== null) ans[q.id] = [q.user, q.ms || 0, q.ganti || 0, q.seen ? 1 : 0]; };
  TF.results.forEach(x => x.qs.forEach(put)); TF.qs.forEach(put);
  m.jalan = { v: TF_MOCK.versi, d: todayKey(), ts: Date.now(), cfg: M.cfg, sec: TF.sec, i: TF.i, fase: TF.phase === 'break' ? 'break' : TF.phase === 'stage' ? 'stage' : 'q', ses, ans, hasil: TF.results.map(x => x.res),
    sisa: TF.sec === 'R' && TF.deadline ? Math.max(0, TF.deadline - Date.now()) : M.sisa, lewat: TF.t0 ? Date.now() - TF.t0 : M.lewat || 0 };
  save(now);
}

/* ---------- suara: urutan audio memakai klip Hacimi ---------- */
/* L1: narator tidak menyebut "A/B/C" (huruf Latin tidak punya klip); tombol hurufnya menyala saat pilihannya dibacakan */
function mqSeq(q, twice) {
  const one = [], lat = TF.mode === 'practice';
  if (q.type === 'L1') q.opts.forEach((o, k) => one.push({ pause: 450, hl: k }, { who: k % 2 ? 'F' : 'M', zh: o.zh, gap: 700 }));
  else {
    const prev = TF.qs[TF.qs.indexOf(q) - 1], lanjut = !lat && q.src.grup && prev && prev.src.grup === q.src.grup;   // soal ke-2 dari rekaman yang sama
    if (!lanjut) q.dlg.forEach(l => one.push({ who: l.sp === 'M' ? 'M' : 'F', zh: l.zh, gap: 380 }));
    one.push({ pause: 250 }, { who: 'N', zh: '問：' + q.q.zh, gap: 500 });
  }
  const head = lat ? [{ beep: 'q' }] : [{ beep: 'q' }, { who: 'N', zh: '第' + numZh(q.n) + '題。', gap: 350 }];
  return twice ? head.concat(one, [{ pause: 1300 }], one) : head.concat(one);
}
function mqSeqDengar(q) {
  if (q.type === 'L1') return q.opts.map((o, k) => ({ who: k % 2 ? 'F' : 'M', zh: o.zh, gap: 600 }));
  return q.dlg.map(l => ({ who: l.sp === 'M' ? 'M' : 'F', zh: l.zh, gap: 380 })).concat([{ pause: 250 }, { who: 'N', zh: '問：' + q.q.zh }]);
}
function mqSorot(k) { document.querySelectorAll('#tfbody .tf-q .tf-opts.letters .tf-opt').forEach((b, j) => b.classList.toggle('mq-say', j === k)); }
function mqInfoSuara() {
  if (MQV.st) return mqSuaraTeks('t');
  if (HV.has()) return `${ICON('check')} ${hcL('Suara Hacimi: rekaman yang sama dengan Guru Hacimi, pria dan wanita.', 'Hacimi voice: the same recordings as Teacher Hacimi, male and female.')}`;
  if (HV.st === 1) return hcL('Memuat suara Hacimi…', 'Loading the Hacimi voice…');
  return esc(tfVoiceInfo());
}
function mqTesSuara() {
  const lt = (TF_MOCK.modul.L1 || []).find(x => x.type === 'Ltxt' && x.dlg && x.dlg.some(l => l.sp === 'M') && x.dlg.some(l => l.sp === 'F'));
  const M = lt ? lt.dlg.find(l => l.sp === 'M').zh : '請問，捷運站在哪裡？', F = lt ? lt.dlg.find(l => l.sp === 'F').zh : '在那家便利商店的旁邊。';
  HV.unlock(); tfPlay([{ beep: 'q' }, { who: 'N', zh: '第一題。' }, { who: 'M', zh: M }, { who: 'F', zh: F }]);
  const v = $('#tfvoice'); if (v) v.innerHTML = mqInfoSuara();
}
function mqDengar(id) { if (!TF) return; const q = TF.qs.concat(...TF.results.map(x => x.qs)).find(x => x.id === id); if (!q || !q.dlg && q.type !== 'L1') return; tfStop(); HV.unlock(); tfPlay(mqSeqDengar(q)); }

/* ---------- suara mocktest disimpan di HP ----------
   Semua klip listening ada di SATU paket (suara/mt-*.bin, dibuat oleh tools/suara/mocktest-paket.mjs). Paket diunduh sekali,
   disimpan di Cache Storage 'xb-suara' (sama dengan paket Hacimi lain, tidak dihapus saat app diperbarui), lalu dipegang di
   memori selama mocktest. Sebelumnya klipnya tersebar di 18 paket, padahal HV hanya menahan 14 paket di memori: paket yang harus
   diunduh ulang di tengah tes (batas 3,5 detik) atau batas waktu tfPlay yang dihitung dari jumlah huruf memotong suara. */
const MQ_PK = -7;                                                                   // nomor paket semu: HV.pack(MQ_PK) = paket mocktest
const MQV = { st: 0, map: null, buf: null, f: '', mb: 2.3, pct: 0, wait: [] };      // st 0 belum · 1 menyiapkan · 2 siap · 3 gagal
const mqSuaraIndeks = () => window.XB_SUARA_MT ? Promise.resolve(window.XB_SUARA_MT) : new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'mocktest-suara.js?v=k170'; s.async = true;
  s.onload = () => window.XB_SUARA_MT ? ok(window.XB_SUARA_MT) : no(new Error('indeks kosong'));
  s.onerror = () => { s.remove(); no(new Error('indeks tidak termuat')); }; document.head.appendChild(s);
});
function mqSuara(cb) {
  if (cb) MQV.wait.push(cb); if (MQV.st === 2) return mqSuaraKabar(); if (MQV.st === 1) return;
  MQV.st = 1; MQV.pct = 0; mqSuaraUI();
  mqSuaraIndeks().then(async X => {
    const m = new Map(); let o = 0; X.l.split(' ').forEach(x => { const [h, d, n] = x.split('.'); const b = parseInt(n, 36); m.set(h, [MQ_PK, o, b, parseInt(d, 36) / 10]); o += b; });
    MQV.f = X.f; MQV.mb = X.mb; const url = 'suara/' + X.f + '.bin'; let buf = null, c = null;
    try { c = await caches.open('xb-suara'); const r = await c.match(url); if (r) { buf = await r.arrayBuffer(); if (buf.byteLength !== o) { buf = null; await c.delete(url); } } } catch (e) { buf = null; }
    if (!buf) buf = await mqUnduh(url, o, c);
    MQV.map = m; MQV.buf = buf; MQV.st = 2; MQV.pct = 100; mqSuaraKabar();
    if (c) c.keys().then(ks => ks.forEach(k => { if (/\/suara\/mt-[0-9a-f]+\.bin$/.test(k.url) && !k.url.endsWith('/' + url)) c.delete(k); })).catch(() => {});   // paket mocktest versi lama
  }).catch(e => { console.warn('suara mocktest', e); MQV.st = 3; mqSuaraKabar(); });
}
async function mqUnduh(url, total, c) {
  let err = null;
  for (let k = 0; k < 3; k++) {
    if (k) await new Promise(ok => setTimeout(ok, 1000 * k));
    try {
      const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); let buf;
      if (r.body && r.body.getReader) {
        const rd = r.body.getReader(), u = new Uint8Array(total); let n = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; if (n + value.length > total) throw new Error('ukuran'); u.set(value, n); n += value.length; const p = Math.min(99, Math.floor(n / total * 100)); if (p !== MQV.pct) { MQV.pct = p; mqSuaraUI(); } }
        if (n !== total) throw new Error('ukuran ' + n); buf = u.buffer;
      } else { buf = await r.arrayBuffer(); if (buf.byteLength !== total) throw new Error('ukuran ' + buf.byteLength); }
      if (c && !(navigator.serviceWorker && navigator.serviceWorker.controller)) c.put(url, new Response(buf.slice(0))).catch(() => {});   // dengan service worker, sw.js yang menyimpan
      return buf;
    } catch (e) { err = e; }
  }
  throw err;
}
function mqSuaraKabar() { const w = MQV.wait; MQV.wait = []; w.forEach(f => { try { f(); } catch (e) { console.error('mqSuara', e); } }); mqSuaraUI(); }
const mqMB = () => Number(MQV.mb).toLocaleString(LOCALE[S.settings.ui] || 'id-ID') + ' MB';
/* ctx 't' = layar tes (data-t, mqClick), 'a' = hub (data-a, ACT) */
function mqSuaraTeks(ctx) {
  const btn = (l, cls) => `<button class="btn sec small ${cls || ''}" ${ctx === 'a' ? 'data-a' : 'data-t'}="mqsuara">${l}</button>`;
  if (MQV.st === 2) return `${ICON('check')} <span>${hcL(`Suara Hacimi tersimpan di HP (${mqMB()}), jadi suara listening tidak butuh internet.`, `Hacimi voice is saved on this device (${mqMB()}), so listening audio needs no internet.`)}</span>`;
  if (MQV.st === 1) return `<span class="mq-vbar"><i style="width:${MQV.pct}%"></i></span><span>${hcL('Menyimpan suara Hacimi ke HP…', 'Saving the Hacimi voice to this device…')} ${MQV.pct}%</span>`;
  if (MQV.st === 3) return `${ICON('info')} <span>${hcL('Suara belum tersimpan di HP; tes tetap bisa jalan, tapi suara diambil dari internet.', 'Audio is not saved yet; the test still works but streams audio.')}</span> ${btn(hcL('Coba lagi', 'Try again'))}`;
  return `${ICON('download')} <span>${hcL(`Suara Hacimi (${mqMB()}) disimpan di HP sebelum listening dimulai.`, `The Hacimi voice (${mqMB()}) is saved on this device before listening starts.`)}</span> ${ctx === 'a' ? btn(hcL('Simpan sekarang', 'Save now')) : ''}`;
}
function mqSuaraUI() {
  document.querySelectorAll('.mq-vstat').forEach(e => { e.innerHTML = mqSuaraTeks(e.dataset.ctx); e.dataset.st = MQV.st; });
  const b = document.querySelector('#tf.mq .tf-start'); if (b && TF && TF.mt && TF.sec === 'L') b.disabled = MQV.st === 1;
}
/* klip mocktest dicari di paket mocktest dulu (hanya selama mocktest); paket lain tetap seperti biasa */
const mqOne0 = HV.one; HV.one = function (k, who) { if (k && MQV.map && TF && TF.mt) { const c = MQV.map.get(this.hash((who === 'M' ? 'M' : 'F') + k)); if (c) return c; } return mqOne0.call(this, k, who); };
const mqPack0 = HV.pack; HV.pack = function (i) { return i === MQ_PK ? (MQV.buf ? Promise.resolve(MQV.buf) : Promise.reject(new Error('paket mocktest belum ada'))) : mqPack0.call(this, i); };

/* ---------- alur tes ---------- */
function mqStart() {
  HV.unlock();
  tfCountdown(() => {
    if (!TF) return; const M = TF.mt; TF.t0 = Date.now() - (M.lewat || 0);
    TF.deadline = TF.sec === 'R' && TF.mode === 'exam' ? Date.now() + (M.sisa != null ? M.sisa : TF_MOCK.sesi.R.menit * 60000) : 0; M.sisa = null; M.lewat = 0;
    clearInterval(TF.tick); TF.tick = setInterval(tfClock, 500); tfClock();
    if (M.fase === 'stage') { M.fase = null; return mqAntara(M.ses[TF.sec].tahap.length); }
    M.fase = null; tfShow(TF.i);
  });
}
function mqAntara(n) {
  TF.phase = 'stage'; tfSetHead(); tfStop(); const L = TF.sec === 'L', cnt = mqTahap(TF.sec)[n - 1];
  $('#tfbody').innerHTML = `<div class="tf-part tf-in mq-stage"><div class="mq-steps">${[1, 2, 3].map(k => `<i class="${k < n ? 'done' : k === n ? 'on' : ''}">${k < n ? '✓' : k}</i>`).join('<b></b>')}</div>
    <h2>${hcL('Tahap', 'Stage')} ${n} / 3</h2><div class="tf-psub">${cnt} ${t('soal')} · ${L ? '聽力' : '閱讀'}</div>
    <p>${hcL('Soal tahap ini dipilih dari jawabanmu sebelumnya. Kalau terasa lebih sulit, itu tanda jawabanmu bagus.', 'This stage was chosen from your answers so far. If it feels harder, you are doing well.')}</p>
    ${L ? `<div class="tf-auto"><i></i></div><small class="muted">${t('Mulai otomatis…')}</small>` : `<button class="btn pri" data-t="mqgo">${hcL('Mulai tahap', 'Start stage')} ${n} ${ICON('chevron')}</button>`}</div>`;
  $('#tffoot').innerHTML = '';
  clearTimeout(TF.pt); if (L) TF.pt = setTimeout(() => { if (TF && TF.phase === 'stage') mqLanjutTahap(); }, 6500);
  HV.warm(mqTeks(TF.qs.slice(TF.i + 1, TF.i + 9)));
}
function mqLanjutTahap() { if (!TF || TF.phase !== 'stage') return; clearTimeout(TF.pt); tfShow(TF.i + 1); }
function mqMaju() {
  const q = TF.qs[TF.i]; if (!q) return;
  if (q.user === null && !q.lewat) { q.lewat = 1; toast(hcL('Belum dijawab. Ketuk sekali lagi untuk melewati soal ini.', 'Not answered yet. Tap again to skip this question.')); return; }
  if (TF.i < TF.qs.length - 1) tfShow(TF.i + 1); else tfSubmit(false);
}
function mqTahapSelesai(auto) {
  if (!TF || TF.phase === 'end' || TF.phase === 'result' || TF.phase === 'stage') return; const ses = TF.mt.ses[TF.sec];
  if (auto && TF.sec === 'R' && TF.deadline && Date.now() >= TF.deadline) return mqSesiSelesai(true);           // waktu habis
  if (!auto && TF.sec === 'R') { const q = TF.qs[TF.i]; if (q && q.user === null && !q.lewat) { q.lewat = 1; toast(hcL('Belum dijawab. Ketuk sekali lagi untuk lanjut.', 'Not answered yet. Tap again to continue.')); return; } }
  tfStop(); clearInterval(TF.ai); clearTimeout(TF.pt); closeModal();
  const k = ses.tahap.length;
  if (k < 3) { mqTambah(TF.sec + (k + 1) + XBA.rute(mqJwb(TF.qs))); mqAntara(k + 1); mqSimpan(true); return; }
  mqSesiSelesai(false);
}
function mqNilai(sec, qs) {
  const lihat = qs.filter(q => q.seen), L = XBA.level(mqJwb(lihat)), B = mqBatas(sec), tc = [0, 0, 0], tn = [0, 0, 0], r3 = x => Math.round(x * 1000) / 1000;
  qs.forEach((q, i) => { if (!q.seen) return; const s = i < B[0] ? 0 : i < B[1] ? 1 : 2; tn[s]++; if (q.user === q.a) tc[s]++; });
  return { sec, c: lihat.filter(q => q.user === q.a).length, n: lihat.length, lv: L.lv, k: L.k, yakin: r3(L.yakin), pasti: L.pasti, antara: L.antara, p: L.p.map(r3), th: r3(L.th), se: r3(L.se),
    rute: (TF.mt.ses[sec] || { tahap: [] }).tahap.slice(), tc, tn, tebak: lihat.filter(mqTebak).length };
}
function mqSesiSelesai(habis) {
  const M = TF.mt, sec = TF.sec; closeModal(); tfStop(); clearInterval(TF.tick); clearInterval(TF.ai); clearTimeout(TF.pt);
  TF.phase = 'end'; tfSetHead(); tfBeep('end');
  const res = mqNilai(sec, TF.qs); res.habis = !!habis; res.ms = Date.now() - TF.t0;
  const qs = TF.qs.filter(q => q.seen); TF.results.push({ res, qs, sec }); qs.forEach(q => mqCatat1(q, 't'));
  const ms = Math.min(res.ms, 3.6e6); addCat(sec === 'L' ? 'hafal' : 'paham', ms); dayRec().ms += ms; TF.xp = (TF.xp || 0) + res.c * 4;
  if (M.cfg.sec === 'full' && sec === 'L') return mqJeda();
  const m = mqS(), o = { d: todayKey(), ts: Date.now(), v: TF_MOCK.versi, sec: M.cfg.sec }; TF.results.forEach(x => { o[x.sec] = x.res; });
  m.hasil.push(o); if (m.hasil.length > 40) m.hasil.splice(0, m.hasil.length - 40); m.jalan = null; save(true);
  tfResult();
}
function mqJeda() {
  const r = TF.results[0].res; TF.phase = 'break'; tfSetHead(); $('#tffoot').innerHTML = '';
  $('#tfbody').innerHTML = `<div class="tf-cover tf-in"><div class="tf-seal">${ICON('check')}</div><div class="tf-kicker">${hcL('Sesi 1 selesai', 'Session 1 done')}</div><h1>${hcL('Istirahat sejenak', 'Take a short break')}</h1>
    <p>聽力 Listening: <b class="mq-lv l${r.k}">${mqLvTxt(r.k)}</b> · ${r.c}/${r.n} ${t('benar')}</p>
    <p class="small muted">${hcL('Berikutnya Sesi 2 閱讀 Reading: 25 soal, 30 menit, hanya maju. Minum dulu, lalu lanjut saat siap. Kamu juga boleh menutup app; tes akan menunggu di sini.', 'Next is Session 2 閱讀 Reading: 25 questions, 30 minutes, forward only. Have a drink and continue when ready. You may close the app; the test waits here.')}</p>
    <button class="btn pri big tf-start" data-t="toR">${hcL('Lanjut ke Reading', 'Go to Reading')} ${ICON('chevron')}</button></div>`;
  mqSimpan(true);
}
function mqKeBaca() {
  const M = TF.mt; TF.sec = 'R'; TF.qs = []; TF.i = 0; M.ses.R = { tahap: [], perm: {} }; mqTambah('R1');
  TF.introDone = mqIntroAll(); TF.deadline = 0; TF.t0 = 0; M.sisa = null; M.lewat = 0; M.fase = null;
  $('#tf').innerHTML = tfShell(); tfCover(); mqSimpan(true);
}

/* ---------- layar: sampul, kepala, soal, kaki ---------- */
function mqSampul() {
  TF.phase = 'cover'; tfSetHead(); const L = TF.sec === 'L', M = TF.mt, lanjut = TF.qs.some(q => q.seen);
  const menit = L ? (TF.twice ? '±15' : '±10') : String(TF_MOCK.sesi.R.menit);
  const rules = L ? [
    hcL(`Setiap soal diawali bunyi "ding" dan nomor soal, lalu audio diputar ${TF.twice ? 'dua kali' : 'satu kali'} dengan suara Hacimi.`, `Each question starts with a "ding" and its number, then the audio plays ${TF.twice ? 'twice' : 'once'} in the Hacimi voice.`),
    hcL('Listening berjalan otomatis dan tidak bisa mundur. Pilih jawaban sebelum lingkaran waktu penuh.', 'Listening runs by itself and cannot go back. Answer before the timer ring fills.'),
    hcL('Tahap 2 dan 3 dipilih dari jawabanmu. Jawaban di bawah 2 detik dianggap tebakan.', 'Stages 2 and 3 adapt to your answers. Answers under 2 seconds count as guesses.'),
    hcL('Boleh ditutup kapan saja; tes dilanjutkan di soal yang sama.', 'You can close it any time; the test resumes at the same question.')
  ] : [
    hcL(`${TF_MOCK.sesi.R.menit} menit untuk 25 soal di tiga tahap. Waktu tetap berjalan di antara tahap.`, `${TF_MOCK.sesi.R.menit} minutes for 25 questions in three stages. The clock keeps running between stages.`),
    hcL('Hanya maju: soal yang sudah dilewati tidak bisa dibuka lagi.', 'Forward only: questions you pass cannot be reopened.'),
    hcL('Tahap 2 dan 3 dipilih dari jawabanmu. Bila waktu habis, hanya soal yang sudah tampil yang dinilai.', 'Stages 2 and 3 adapt to your answers. If time runs out, only questions already shown are scored.')
  ];
  $('#tfbody').innerHTML = `<div class="tf-cover tf-in mq-cover"><div class="tf-seal">${ICON(L ? 'headphone' : 'book')}</div>
    <div class="tf-kicker">Mocktest · ${hcL('Sesi', 'Session')} ${L ? 1 : 2} · ${L ? 'Listening' : 'Reading'}</div><h1>${L ? '聽力測驗' : '閱讀測驗'}</h1><p class="mq-sub">${esc(mqSub())}</p>
    <div class="tf-facts"><div><b>25</b><span>${t('soal')}</span></div><div><b>3</b><span>${hcL('tahap', 'stages')}</span></div><div><b>${menit}</b><span>${t('menit')}</span></div><div><b>A1–B1</b><span>${hcL('perkiraan level', 'level estimate')}</span></div></div>
    <ol class="tf-rules">${rules.map(x => `<li>${x}</li>`).join('')}</ol>
    ${L ? `<div class="tf-sound"><button class="btn sec" data-t="soundtest">${ICON('speaker')} ${t('Tes suara')}</button><span class="small muted mq-vstat" data-ctx="t" data-st="${MQV.st}" id="tfvoice">${mqInfoSuara()}</span></div>` : ''}
    ${lanjut ? `<div class="gtip">${ICON('refresh')}<span>${hcL('Melanjutkan dari soal', 'Resuming at question')} ${TF.i + 1} / 25${!L && M.sisa != null ? ' · ' + hcL('sisa waktu', 'time left') + ' ' + fmtClock(M.sisa) : ''}</span></div>` : ''}
    <button class="btn pri big tf-start" data-t="start" ${L && MQV.st === 1 ? 'disabled' : ''}>${lanjut ? hcL('Lanjutkan', 'Resume') : t('Mulai')} ${ICON('chevron')}</button></div>`;
  $('#tffoot').innerHTML = '';
  HV.load(() => { if (L) mqSuara(); else { const v = $('#tfvoice'); if (v) v.innerHTML = mqInfoSuara(); } });
}
function mqHias(q) {
  const qh = $('#tfbody .tf-qh'); if (!qh) return; const f = qh.querySelector('.tf-flag'); if (f) f.remove();
  qh.insertAdjacentHTML('beforeend', TF.mode === 'practice' ? `<span class="mq-pill">${esc(q.lv)}</span>` : `<span class="mq-pill">${hcL('Tahap', 'Stage')} ${mqTahapKe(TF.sec, TF.i)}</span>`);
  const prev = TF.qs[TF.i - 1];
  if (TF.mode === 'exam' && q.src.grup && prev && prev.src.grup === q.src.grup) { const st = $('#tfbody .tf-stem'); if (st) st.insertAdjacentHTML('beforeend', `<div class="mq-note">${ICON('info')} ${hcL('Pertanyaan ini masih tentang rekaman sebelumnya.', 'This question is about the same recording.')}</div>`); }
}
function mqKaki() {
  const q = TF.qs[TF.i], L = TF.sec === 'L', f = $('#tffoot'); if (!f || !q) return;
  if (TF.mode === 'practice') {
    const s = TF.mt.stat; f.innerHTML = `${L ? `<button class="btn sec" data-t="replay">${ICON('refresh')}<span class="tf-lbl"> ${t('Putar ulang')}</span></button>` : ''}<span class="grow"></span><span class="small muted mq-stat">${s.ok}/${s.n} ${t('benar')}</span><button class="btn pri" data-t="mqnext" ${q.done ? '' : 'disabled'}>${t('Soal berikutnya')} ${ICON('chevron')}</button>`; return;
  }
  if (L) return mqFoot0();
  const last = TF.i === TF.qs.length - 1, k = TF.mt.ses.R.tahap.length;
  f.innerHTML = `<span class="small muted mq-fwd">${hcL('Hanya maju', 'Forward only')}</span><span class="grow"></span>${last ? `<button class="btn pri tf-submit" data-t="submit">${k < 3 ? hcL('Lanjut ke tahap', 'Go to stage') + ' ' + (k + 1) + ' ›' : '交卷 · ' + t('Kumpulkan')}</button>` : `<button class="btn pri tf-nav" data-t="mqmaju">${t('Berikutnya')} ›</button>`}`;
}

/* ---------- pembahasan: hanzi + pinyin + arti, jebakan, putar ulang ---------- */
function mqBahas(q, ok) {
  const s = q.src, Q = q.type === 'Rcomp' ? q.q : s, L = q.sec === 'L', ln = (zh, py) => klLine(zh, py || '', { nolv: 1 });
  let tx = '';
  if (L) tx = tfTranscript(q);
  else if (q.type === 'Rpic') tx = `<div class="tf-tl">${ln(s.zh, s.py)}</div>`;
  else if (q.type === 'Rfill') tx = `<div class="tf-tl"><b>${LETTERS[q.a]}</b>${ln(q.opts[q.a], q.optsPy && q.optsPy[q.a])}</div>`;
  else if (q.type === 'Rcomp') tx = (s.kind === 'cloze' ? '' : `<div class="tf-tl N"><b>問</b>${ln(Q.zh, Q.py)}</div>`) + `<div class="tf-tl"><b>${LETTERS[q.a]}</b>${ln(q.opts[q.a], q.optsPy && q.optsPy[q.a])}</div>`;
  const pyAll = q.type === 'Ltxt' ? q.opts.map((o, k) => `<div class="tf-tl"><b>${LETTERS[k]}</b>${ln(o.zh, o.py)}</div>`).join('')
    : q.optsPy && (q.type === 'Rcomp' || q.type === 'Rfill') ? q.opts.map((o, k) => `<div class="tf-tl"><b>${LETTERS[k]}</b>${ln(o, q.optsPy[k])}</div>`).join('') : '';
  const tr = s.tr ? kx(s.tr) : '', panjang = q.type === 'Rcomp';
  return `<div class="tf-exp ${ok ? 'ok' : 'bad'} tf-in"><div class="tf-exph mq-exph"><span class="mq-ek"><b>${ok ? '✓ ' + t('Benar') : '✗ ' + t('Salah')}</b> · ${t('Jawaban')}: <b>${LETTERS[q.a]}</b></span>${L ? `<button class="btn ghost small" data-t="mqdengar" data-v="${esc(q.id)}" aria-label="${t('Putar ulang')}">${ICON('speaker')}</button>` : ''}<span class="grow"></span><span class="mq-tag">${esc(mqJbNama(q.jb))}</span><span class="mq-tag lv">${esc(q.lv)}</span>${mqTebak(q) ? `<span class="mq-tag tb">${hcL('tebakan', 'guess')}</span>` : ''}</div>
    ${tx}${pyAll ? `<details class="mq-py"><summary>${hcL('Pinyin semua pilihan', 'Pinyin of all options')}</summary>${pyAll}</details>` : ''}
    ${tr ? panjang ? `<details class="mq-py"><summary>${hcL('Arti bacaan', 'Passage meaning')}</summary><div class="small tf-tr">${esc(tr)}</div></details>` : `<div class="small tf-tr">${esc(tr)}</div>` : ''}
    ${Q.exp ? `<div class="gtip">${ICON('lightbulb')}<span>${esc(kx(Q.exp))}</span></div>` : ''}
    ${!ok && MQ_JB[q.jb] ? `<div class="gtip mq-jtip">${ICON('target')}<span><b>${esc(mqJbNama(q.jb))}:</b> ${esc(mqJbTip(q.jb))}</span></div>` : ''}</div>`;
}

/* ---------- hasil ---------- */
function mqKartu(x) {
  const r = x.res, pct = v => Math.round(v * 100), mx = Math.max(...r.p);
  const dist = r.p.map((v, i) => `<div class="mq-dc ${v === mx ? 'top' : ''}"><small>${pct(v)}%</small><i class="l${i}" style="height:${Math.max(3, v * 56)}px"></i><span>${i ? MQ_LVN[i][0] : 'pra'}</span></div>`).join('');
  const rute = r.rute.map((k, s) => `<div class="mq-node"><small>${hcL('Tahap', 'Stage')} ${s + 1}</small><b>${s ? esc(k.slice(2)) : hcL('campur', 'mixed')}</b><span>${r.tc[s]}/${r.tn[s]}</span></div>`).join('<i class="mq-arr">›</i>');
  return `<div class="tf-sc mq-sc ${x.sec}"><div class="tf-sch">${x.sec === 'L' ? '聽力 Listening' : '閱讀 Reading'}</div>
    <div class="mq-big l${r.k}">${mqLvTxt(r.k)}</div>
    <div class="mq-conf">${r.pasti ? hcL('Keyakinan', 'Confidence') + ' ' + pct(r.yakin) + '%' : hcL('Di antara', 'Between') + ' ' + r.antara.map(mqLvNama).join(hcL(' dan ', ' and '))}</div>
    <div class="mq-dist" aria-label="${hcL('Peluang tiap level', 'Chance of each level')}">${dist}</div>
    <div class="mq-route">${rute}</div>
    <div class="small muted">${r.c}/${r.n} ${t('benar')} · ${hcL('Peluang sudah B1', 'Chance already B1')}: <b>${pct(r.p[3])}%</b>${r.habis ? ' · ' + hcL('waktu habis', 'time ran out') : ''}${r.tebak ? ' · ' + r.tebak + ' ' + hcL('tebakan', 'guesses') : ''}</div>
    <button class="btn sec small" data-t="review" data-v="${x.sec}">${ICON('search')} ${t('Lihat pembahasan')}</button></div>`;
}
function mqJebakan(R) {
  let worst = null;
  const cols = R.map(x => {
    const a = mqJwb(x.qs, true); if (!a.length) return ''; const rows = XBA.pola(a);
    rows.forEach(r => { if (r.n >= 2 && r.benar < r.n && (!worst || r.z < worst.z)) worst = r; });   // tips hanya dari jebakan yang muncul ≥ 2 kali
    return `<div class="mq-jcol"><b>${x.sec === 'L' ? '聽力' : '閱讀'}</b>${rows.map(r => `<div class="mq-jr ${r.n >= 3 && r.z <= -1.3 ? 'bad' : r.z <= -0.7 ? 'mid' : 'ok'}"><i></i><span>${esc(mqJbNama(r.jb))}</span><b>${r.benar}/${r.n}</b></div>`).join('')}</div>`;
  }).join('');
  if (!cols) return '';
  return `<div class="mq-jeb"><h3>${ICON('target')} ${hcL('Benar per jebakan', 'Correct per trap')} <small>${hcL('dugaan dari 1 tes', 'estimate from one test')}</small></h3><div class="mq-jcols">${cols}</div>
    ${worst ? `<div class="gtip">${ICON('lightbulb')}<span><b>${esc(mqJbNama(worst.jb))}:</b> ${esc(mqJbTip(worst.jb))}</span></div>` : ''}</div>`;
}
function mqHasil() {
  TF.phase = 'result'; tfSetHead(); $('#tffoot').innerHTML = ''; const R = TF.results;
  const lemah = R.length ? R.slice().sort((a, b) => a.res.th - b.res.th)[0].sec : 'L';
  $('#tfbody').innerHTML = `<div class="tf-result tf-in mq-res"><div class="tf-cert"><div class="tf-cert-h"><span class="tf-logo mq-mark">小步</span><div><b>${hcL('Hasil Mocktest', 'Mock test result')}</b><small>${new Date().toLocaleDateString(LOCALE[S.settings.ui] || 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} · ${hcL('paket', 'set')} ${TF_MOCK.paket}</small></div></div>
      <div class="tf-scs">${R.map(mqKartu).join('')}</div>${mqJebakan(R)}
      <p class="small muted" style="margin:10px 0 0">${hcL('Perkiraan level dari bank soal orisinal Xiǎobù yang dikalibrasi lewat simulasi. Ini bukan hasil atau nilai TOCFL resmi. Xiǎobù tidak berafiliasi dengan SC-TOP.', 'A level estimate from Xiǎobù’s original question bank, calibrated by simulation. It is not an official TOCFL result or score. Xiǎobù is not affiliated with SC-TOP.')}</p></div>
    <div class="row wrap" style="gap:8px;justify-content:center;margin-top:14px"><button class="btn sec" data-t="quit">${t('Selesai')}</button><button class="btn sec" data-t="mqlatih" data-v="${lemah}">${ICON('target')} ${hcL('Latihan', 'Practice')} ${lemah === 'L' ? '聽力' : '閱讀'}</button><button class="btn pri" data-t="again">${ICON('refresh')} ${hcL('Tes lagi', 'Test again')}</button></div></div>`;
  $('#tfbody').scrollTop = 0;
  if (R.length && R.every(x => x.res.k >= 3) && !TF.mt.cf) { TF.mt.cf = 1; setTimeout(() => confetti(), 400); }
}

/* ---------- mode latihan: satu per satu, level tidak berubah ---------- */
let MQ_UNIT = {};
function mqUnit(sec) { return MQ_UNIT[sec] || (MQ_UNIT[sec] = Object.values(mqIndex()).filter(x => x.sec === sec).map(x => ({ id: x.q.id, b: x.b, n: x.n, jb: x.jb, topik: x.topik }))); }
function mqLatih(sec) {
  mqLoad(() => {
    mqBaru({ sec }, 'practice'); TF.mt.latih = 1; TF.mt.stat = { n: 0, ok: 0 }; TF.mt.topik = []; TF.mt.perm = {}; TF.phase = 'q'; TF.t0 = Date.now();
    mqLayar(); clearInterval(TF.tick); TF.tick = setInterval(tfClock, 500); tfClock();
    if (sec !== 'L' || MQV.st === 2) return mqLatihBerikut();
    $('#tfbody').innerHTML = `<div class="tf-part tf-in mq-siap">${ICON('headphone')}<h2>${hcL('Menyiapkan suara', 'Preparing audio')}</h2><p class="small muted mq-vstat" data-ctx="t">${mqSuaraTeks('t')}</p></div>`; $('#tffoot').innerHTML = '';
    HV.load(() => mqSuara(() => { if (TF && TF.mt && TF.mt.latih && !TF.qs.length) mqLatihBerikut(); }));
  });
}
function mqLatihBerikut() {
  if (!TF || !TF.mt || !TF.mt.latih) return; const M = TF.mt, dil = Object.assign({}, mqS().dilihat);
  TF.qs.forEach(q => { dil[q.id] = (dil[q.id] || 0) + 3; });                     // yang sudah keluar di latihan ini hampir tidak diulang
  const u = XBA.pilih(mqUnit(TF.sec), mqLogJwb(TF.sec, true), { dilihat: dil, topik: M.topik.slice(-3) }); const x = MQ_ID[u.id];
  const q = Object.assign({}, x.q, { n: TF.qs.length + 1, user: null, flag: false, done: false }); mqAcak(q, M.perm);
  TF.qs.push(q); M.topik.push(x.topik); tfShow(TF.qs.length - 1);
}
function mqLatihJawab(q) {
  const M = TF.mt, ok = q.user === q.a; M.stat.n++; if (ok) M.stat.ok++; const L = mqS().lat[TF.sec]; L[0]++; if (ok) L[1]++;
  recAnswer(TF.sec === 'L' ? 'lmean' : 'rd', ok, q.ms || 0); mqCatat1(q, 'l'); TF.xp = (TF.xp || 0) + (ok ? 2 : 0);
  if (!ok) { const w = mqKataLemah(q); if (w.length) { const fb = $('#tffb .tf-exp'); if (fb) fb.insertAdjacentHTML('beforeend', `<div class="mq-fsrs">${ICON('layers')} ${hcL('Masuk kartu ulangan', 'Added to review cards')}: <b class="hz">${w.map(i => esc(W[i].w || W[i].s)).join(' · ')}</b></div>`); } }
  save(); mqKaki(); tfSetHead();
}
/* kata yang salah masuk FSRS: maks. 2 kata, level tertinggi dulu (Novice 1 sampai B2; l: 0 N1 · 1 N2 · 2 A1 · 3 A2 · 4 B1 · 5 B2), yang belum kuat saja */
function mqKataLemah(q) {
  if (typeof vcSegment !== 'function') return []; const s = q.src, key = q.opts[q.a], parts = [];
  if (key && typeof key === 'object' && key.zh) parts.push(key.zh); else if (typeof key === 'string') parts.push(key);
  if (q.type === 'Rpic') parts.push(s.zh); if (s.dlg) s.dlg.forEach(l => parts.push(l.zh)); if (q.type === 'Rcomp') parts.push(q.q.zh);
  const ids = [...new Set(vcSegment(parts.join('。')))].filter(i => W[i] && W[i].l <= 5 && (!S.cards[i] || (S.cards[i].iv || 0) < 21));
  ids.sort((a, b) => W[b].l - W[a].l || String(W[b].w || '').length - String(W[a].w || '').length);
  const two = ids.slice(0, 2).filter((i, k) => !k || W[i].l >= 1); two.forEach(i => grade(i, false)); return two;
}

/* ---------- bungkus fungsi 063 (pola: simpan yang lama, ganti bila TF.mt) ---------- */
const mqSubmit0 = tfSubmit; tfSubmit = function (auto) { return TF && TF.mt ? (TF.mode === 'practice' ? mqLatihBerikut() : mqTahapSelesai(auto)) : mqSubmit0(auto); };
const mqHead0 = tfSetHead;
tfSetHead = function () {
  if (!TF || !TF.mt) return mqHead0(); const c = $('#tfcnt'), b = $('#tfbar');
  if (TF.mode === 'practice') { const s = TF.mt.stat || { n: 0, ok: 0 }; if (c) c.textContent = `${hcL('Latihan', 'Practice')} · ${s.n ? Math.round(s.ok / s.n * 100) + '%' : TF.i + 1}`; if (b) b.style.width = '0%'; return; }
  const tot = mqTot(TF.sec); if (c) c.textContent = TF.phase === 'q' ? `${t('Soal')} ${TF.i + 1} / ${tot}` : '';
  if (b) b.style.width = (TF.phase === 'end' || TF.phase === 'result' || TF.phase === 'break' ? 100 : TF.phase === 'q' || TF.phase === 'stage' ? (TF.i + (TF.phase === 'stage' ? 1 : 0)) / tot * 100 : 0) + '%';
};
const mqShell0 = tfShell;
tfShell = function () {
  if (!TF || !TF.mt) return mqShell0(); const L = TF.sec === 'L', lat = TF.mode === 'practice';
  return `<div class="tf-top"><div class="tf-brand"><span class="tf-logo mq-mark">小步</span><div><b>${lat ? hcL('Latihan', 'Practice') : 'Mocktest'} · ${L ? '聽力測驗' : '閱讀測驗'}</b><small>${esc(lat ? hcL('Pembahasan langsung · level tidak berubah', 'Instant feedback · level unchanged') : mqSub())}</small></div></div>
    <div class="tf-meta"><span class="tf-cnt" id="tfcnt"></span><span class="tf-timer" id="tftime">--:--</span><button class="tf-x" data-t="quit" aria-label="${t('Keluar')}">✕</button></div></div>
    <div class="tf-prog"><i id="tfbar"></i></div><div class="tf-body" id="tfbody"></div><div class="tf-foot" id="tffoot"></div>`;
};
const mqCover0 = tfCover; tfCover = function () { return TF && TF.mt ? mqSampul() : mqCover0(); };
const mqStart0 = tfStart; tfStart = function () { return TF && TF.mt ? mqStart() : mqStart0(); };
const mqClock0 = tfClock;
tfClock = function () { if (TF && TF.mt && TF.mode === 'practice') { const el = $('#tftime'); if (el) el.textContent = fmtClock(Date.now() - TF.t0); return; } return mqClock0(); };
const mqSeq0 = tfSeq; tfSeq = function (q, twice) { return TF && TF.mt ? mqSeq(q, twice) : mqSeq0(q, twice); };
const mqPlay0 = tfPlay;
tfPlay = function (seq, onDone, onStep) {
  if (!TF || !TF.mt) return mqPlay0(seq, onDone, onStep);
  return mqPutar(seq, () => { mqSorot(-1); if (onDone) onDone(); }, (s, j) => { if (s.hl !== undefined) mqSorot(s.hl); if (onStep) onStep(s, j); });
};
/* Pemutar listening mocktest. Urutannya sama dengan tfPlay (063), bedanya:
   1) klip Hacimi diputar langsung lewat HV dari paket di memori, tidak lewat speechSynthesis;
   2) batas waktu tiap kalimat = lama klip sebenarnya + 5 detik. tfPlay memakai 2,5 dtk + 0,42 dtk per huruf; untuk kalimat
      pendek itu hanya beberapa detik lebih lama dari klipnya, jadi unduhan yang tersendat langsung memotong suara. */
function mqPutar(seq, onDone, onStep) {
  const run = ++TFA.run; TFA.playing = true; const V = tfVoices(); let j = 0;
  HV.halt(); try { speechSynthesis.cancel(); } catch (e) {}
  const next = () => {
    if (run !== TFA.run) return;
    if (j >= seq.length) { TFA.playing = false; if (onDone) onDone(); return; }
    const s = seq[j++]; if (onStep) onStep(s, j - 1);
    if (s.pause) return setTimeout(next, s.pause);
    if (s.beep) { tfBeep(s.beep); return setTimeout(next, 650); }
    const txt = String(s.zh).replace(/[()（）＿]/g, '').replace(/\n/g, '，'), rate = s.who === 'N' ? 0.92 : (S.settings.tfRate || 0.88);
    let done = false, dog = 0; const fin = () => { if (done) return; done = true; clearTimeout(dog); if (run === TFA.run) setTimeout(next, s.gap || 420); };
    const r = HV.on(s.who) && HV.find(txt, s.who);
    if (!r) return mqUcapHP(s, txt, rate, V, fin);
    const u = { text: txt, rate, _hv: s.who };
    dog = setTimeout(() => { if (HV.cur === u) HV.halt(); fin(); }, r.reduce((x, c) => x + c[3], 0) * 1000 / HV.pr(rate) + r.length * 300 + 5000);
    HV.halt(); HV.cur = u;
    HV.play(u, r).then(() => { if (HV.cur !== u) return; HV.cur = null; fin(); },
      e => { if (HV.cur !== u) return; HV.cur = null; HV.busy = 0; clearTimeout(dog); console.warn('klip mocktest', e); if (run === TFA.run) mqUcapHP(s, txt, rate, V, fin); });
  };
  next();
}
/* cadangan: suara perangkat (_hvNo supaya 134 tidak membelokkannya lagi ke klip yang baru saja gagal) */
function mqUcapHP(s, txt, rate, V, fin) {
  if (!TTS.ok) return setTimeout(fin, 900);
  const u = new SpeechSynthesisUtterance(txt), v = V[s.who] || V.nar; u.lang = v ? v.lang : 'zh-TW'; try { if (v) u.voice = v; } catch (e) {}
  u.rate = rate; u.pitch = V.sameMF ? (s.who === 'M' ? 0.72 : s.who === 'F' ? 1.22 : 1) : 1; u._hv = s.who; u._hvNo = 1;
  u.onend = u.onerror = fin; TFA.u = u; setTimeout(fin, 2500 + txt.length * 420);
  try { if (speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) { fin(); }
}
const mqStop0 = tfStop; tfStop = function () { if (TF && TF.mt) HV.halt(); return mqStop0(); };
const mqShow0 = tfShow;
tfShow = function (i) {
  if (!TF || !TF.mt) return mqShow0(i); const q = TF.qs[i]; if (!q) return;
  if (TF.mode === 'exam' && TF.sec === 'R' && i < TF.i && TF.phase !== 'result') return;           // reading hanya maju
  if (TF.mode === 'practice' && i !== TF.qs.length - 1) return;
  const r = mqShow0(i); q.seen = 1; q.t0 = Date.now(); mqHias(q); mqSimpan(); return r;
};
const mqFoot0 = tfFoot; tfFoot = function () { return TF && TF.mt ? mqKaki() : mqFoot0(); };
const mqPick0 = tfPick;
tfPick = function (k) {
  if (!TF || !TF.mt) return mqPick0(k); const q = TF.qs[TF.i]; if (!q || TF.phase !== 'q' || TF.mode === 'practice' && q.done) return;
  if (q.user !== null && q.user !== k) q.ganti = (q.ganti || 0) + 1; q.ms = Date.now() - (q.t0 || Date.now());
  const r = mqPick0(k); if (TF.mode === 'practice') mqLatihJawab(q); else mqSimpan(); return r;
};
const mqStem0 = tfStem;
tfStem = function (q) {
  if (!TF || !TF.mt) return mqStem0(q); const s = q.src;
  if (q.type === 'Rpic' && s.ruby) return `<div class="tf-stem"><div class="tf-sent mq-ruby">${hcRuby(s.zh, s.py)}</div></div>`;
  if (q.type === 'Rcomp') {
    const cloze = s.kind === 'cloze', g = cloze ? +((String(q.q.zh).match(/\d+/) || [0])[0]) : 0; let body = esc(s.zh).replace(/\n/g, '<br>');
    if (cloze) body = body.replace(/（(\d+)）/g, (x, d) => `<span class="tf-gap ${+d === g ? 'cur' : ''}">${d}</span>`);
    return `<div class="tf-stem tf-split"><div class="tf-doc ${esc(s.kind)}"><div class="tf-doc-h">${esc(s.title || '')}</div><div class="tf-doc-b hz">${body}</div></div><div class="tf-qline ${cloze ? '' : 'hz'}">${cloze ? t('Bagian kosong ({n}) diisi dengan…', { n: g }) : (q.qi + 1) + '. ' + esc(q.q.zh)}</div></div>`;
  }
  return mqStem0(q);
};
const mqExp0 = tfExplain; tfExplain = function (q, ok) { return TF && TF.mt ? mqBahas(q, ok) : mqExp0(q, ok); };
const mqBreak0 = tfBreak; tfBreak = function () { return TF && TF.mt ? mqJeda() : mqBreak0(); };
const mqToR0 = tfToReading; tfToReading = function () { return TF && TF.mt ? mqKeBaca() : mqToR0(); };
const mqRes0 = tfResult; tfResult = function () { return TF && TF.mt ? mqHasil() : mqRes0(); };
const mqClose0 = tfClose;
tfClose = function () {
  if (TF && TF.mt) {
    clearTimeout(TF.pt); const M = TF.mt;
    if (M.latih) { const s = M.stat; if (s.n) { const ms = Math.min(Date.now() - TF.t0, 3.6e6); addCat(TF.sec === 'L' ? 'hafal' : 'paham', ms); dayRec().ms += ms; toast(`${hcL('Latihan selesai', 'Practice done')}: ${s.ok}/${s.n} ${t('benar')} (${Math.round(s.ok / s.n * 100)}%)`); } save(true); }
    else if (TF.phase !== 'result' && TF.phase !== 'cover') { mqSimpan(true); if (mqS().jalan) toast(hcL('Tes disimpan. Lanjutkan kapan saja dari menu Mocktest.', 'Test saved. Resume any time from the Mock Test menu.')); }
  }
  return mqClose0();
};
/* XTS (server suara) dilewati selama mocktest supaya klip Hacimi yang dipakai; HV dipaksa menyala */
const mqHvAll0 = HV.all; HV.all = function () { return !!(TF && TF.mt && HV.has()) || mqHvAll0.call(HV); };
if (typeof XTS === 'object' && XTS && typeof XTS.active === 'function') { const mqXa0 = XTS.active; XTS.active = function () { return TF && TF.mt && HV.has() ? false : mqXa0.apply(this, arguments); }; }

function mqClick(e) {
  const b = e.target.closest('[data-t]'); if (!b || !TF || !TF.mt) return tfClick(e); const a = b.dataset.t;
  if (a === 'quit') return tfClose();
  if (a === 'soundtest') return mqTesSuara();
  if (a === 'start') { if (TF.sec === 'L' && MQV.st === 1) return toast(hcL('Tunggu sebentar, suara sedang disimpan ke HP.', 'One moment, the audio is being saved.')); HV.unlock(); return tfStart(); }
  if (a === 'mqsuara') { if (MQV.st === 3) MQV.st = 0; return mqSuara(); }
  if (a === 'mqmaju') return mqMaju();
  if (a === 'mqgo') return mqLanjutTahap();
  if (a === 'mqnext') return mqLatihBerikut();
  if (a === 'mqdengar') return mqDengar(b.dataset.v);
  if (a === 'mqlatih') { const s = b.dataset.v; tfClose(); return mqLatih(s); }
  if (a === 'again') { const cfg = Object.assign({}, TF.mt.cfg); tfClose(); return mqOpen(cfg); }
  if (a === 'next' && TF.mode === 'exam' && TF.sec === 'R') return mqMaju();
  if (a === 'replay') HV.unlock();
  return tfClick(e);
}

/* ---------- menu: hub Mocktest, kartu di Kelas, tautan di Simulasi TOCFL ---------- */
function mqHistSVG(H) {
  const pts = H.filter(h => h.L || h.R).slice(-10); if (pts.length < 2) return `<p class="small muted">${hcL('Kerjakan 2 tes untuk melihat grafik.', 'Take 2 tests to see the chart.')}</p>`;
  const w = 300, h = 120, x = k => 30 + k * (w - 44) / (pts.length - 1), y = th => h - 12 - (clamp(th, -4, 4) + 4) / 8 * (h - 24);
  const cut = XBA.CUT.map((c, i) => `<line x1="26" x2="${w - 6}" y1="${y(c)}" y2="${y(c)}" class="cut"/><text x="2" y="${y(c) + 4}">${MQ_LVN[i + 1][0]}</text>`).join('');
  const line = s => { const p = pts.map((r, k) => r[s] ? [x(k), y(r[s].th)] : null).filter(Boolean); return p.length ? `<polyline points="${p.map(v => v.join(',')).join(' ')}" class="ln ${s}"/>${p.map(v => `<circle cx="${v[0]}" cy="${v[1]}" r="3.5" class="pt ${s}"/>`).join('')}` : ''; };
  return `<svg class="mq-hist" viewBox="0 0 ${w} ${h}" role="img" aria-label="${hcL('Riwayat kemampuan', 'Ability history')}">${cut}${line('L')}${line('R')}</svg><div class="mq-leg"><span class="L">聽力 Listening</span><span class="R">閱讀 Reading</span></div>`;
}
function mqPolaHTML(sec) {
  if (!MQ_ID) return ''; const a = mqLogJwb(sec, true);
  if (a.length < 10) return `<div class="mq-pcol"><b>${sec === 'L' ? '聽力 Listening' : '閱讀 Reading'}</b><p class="small muted">${hcL('Belum cukup jawaban. Kerjakan tes atau latihan dulu.', 'Not enough answers yet. Take a test or practise first.')}</p></div>`;
  const rows = XBA.pola(a).filter(r => r.n >= 3).slice(0, 5), pola = a.length >= 200;
  return `<div class="mq-pcol"><b>${sec === 'L' ? '聽力 Listening' : '閱讀 Reading'}</b><small class="muted">${pola ? hcL('Pola', 'Pattern') : hcL('Dugaan', 'Estimate')} · ${a.length} ${hcL('jawaban', 'answers')}</small>
    ${rows.map(r => `<div class="mq-jr ${r.lemah ? 'bad' : r.z <= -0.7 ? 'mid' : 'ok'}"><i></i><span>${esc(mqJbNama(r.jb))}</span><b>${r.benar}/${r.n}</b><small>${hcL('perkiraan', 'expected')} ${Math.round(r.harap)}</small></div>`).join('')}
    ${rows[0] && rows[0].z <= -0.7 ? `<div class="gtip">${ICON('lightbulb')}<span>${esc(mqJbTip(rows[0].jb))}</span></div>` : ''}</div>`;
}
function vMq() {
  if (!MQV.st && navigator.onLine !== false && !(navigator.connection && navigator.connection.saveData)) setTimeout(() => { if (!MQV.st && ROUTE === 'kelas' && VK.view === 'mq') HV.load(() => mqSuara()); }, 800);
  const m = mqS(), c = m.cfg, j = m.jalan, H = m.hasil, last = [...H].reverse().find(h => h.L || h.R), ada = mqAda();
  if (!ada && MQL.st !== 1) setTimeout(() => mqLoad(() => { if (VK.view === 'mq') render(); }), 0);
  const seg = (k, arr) => `<div class="seg">${arr.map(([v, l]) => `<button class="${String(c[k]) === String(v) ? 'on' : ''}" data-a="mqset" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const now = s => { const r = last && last[s]; return r ? `<div class="mq-nowc"><small>${s === 'L' ? '聽力 Listening' : '閱讀 Reading'}</small><b class="mq-lv l${r.k}">${mqLvTxt(r.k)}</b><span>${r.pasti ? hcL('yakin', 'sure') + ' ' + Math.round(r.yakin * 100) + '%' : hcL('antara', 'between') + ' ' + r.antara.join('–')}</span><span>${hcL('Peluang B1', 'Chance of B1')} <b>${Math.round(r.p[3] * 100)}%</b></span></div>` : ''; };
  const jsec = j ? (j.fase === 'break' ? hcL('istirahat sebelum Reading', 'break before Reading') : (j.sec === 'L' ? '聽力' : '閱讀') + ' · ' + t('Soal') + ' ' + ((j.i | 0) + 1) + ' / 25') : '';
  const lat = s => { const v = m.lat[s] || [0, 0]; return v[0] ? `${v[1]}/${v[0]} ${t('benar')} (${Math.round(v[1] / v[0] * 100)}%)` : hcL('belum ada', 'none yet'); };
  return `<section class="card glass mq-hero"><button class="btn ghost small" data-a="klback">‹ ${t('Kelas')}</button>
      <div class="mq-hero-t"><span class="tf-logo big mq-mark">小步</span><div><h1>Mocktest Terverifikasi</h1><p class="mq-sub">${esc(mqSub())}</p></div></div>
      <p class="muted small">聽力 Listening + 閱讀 Reading · A1 · A2 · B1 · ${hcL('adaptif 3 tahap (10 + 8 + 7 soal per sesi)', 'adaptive, 3 stages (10 + 8 + 7 questions per session)')}</p>
      ${last ? `<div class="mq-now">${now('L')}${now('R')}</div>` : `<div class="mq-now empty">${ICON('target')} ${hcL('Belum ada hasil. Kerjakan satu tes untuk melihat perkiraan levelmu.', 'No result yet. Take one test to see your estimated level.')}</div>`}</section>
    ${j ? `<section class="card glass mq-resume"><div class="row" style="gap:12px;align-items:center">${TILE('clock', 'tint c3')}<div class="grow" style="min-width:0"><b>${hcL('Tes belum selesai', 'Unfinished test')}</b><div class="small muted">${esc(jsec)} · ${esc(j.d)}</div></div></div>
      <div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn pri" data-a="mqlanjut">${ICON('play')} ${hcL('Lanjutkan', 'Resume')}</button><button class="btn ghost small" data-a="mqbuang">${hcL('Hapus tes ini', 'Discard this test')}</button></div></section>` : ''}
    <section class="card glass"><h2>${hcL('Pilih mode', 'Choose a mode')}</h2><div class="mq-modes">
      <div class="mq-mode"><div class="mq-mh">${TILE('award', 'tint c5')}<div><b>${hcL('Mode Tes', 'Test mode')}</b><span>${hcL('50 soal · ±40 menit · level di akhir', '50 questions · ±40 min · level at the end')}</span></div></div>
        <ul class="mq-ul"><li>${hcL('Tahap 2 dan 3 menyesuaikan jawabanmu', 'Stages 2 and 3 adapt to your answers')}</li><li>${hcL('Listening otomatis; Reading 30 menit dan hanya maju', 'Listening runs by itself; Reading has 30 minutes, forward only')}</li><li>${hcL('Bisa ditutup, lalu dilanjutkan di soal yang sama', 'Close any time and resume at the same question')}</li></ul>
        <div class="tf-set"><label>${t('Bagian')}</label>${seg('sec', [['full', hcL('Lengkap', 'Full')], ['L', '聽力'], ['R', '閱讀']])}</div>
        <div class="tf-set"><label>${t('Audio')}</label>${seg('twice', [[0, hcL('Diputar 1×', 'Played once')], [1, hcL('Diputar 2×', 'Played twice')]])}</div>
        <p class="small muted mq-vstat" data-ctx="a" data-st="${MQV.st}">${mqSuaraTeks('a')}</p>
        <button class="btn pri big" data-a="mqgo">${ICON('play')} ${hcL('Mulai tes', 'Start test')}</button></div>
      <div class="mq-mode"><div class="mq-mh">${TILE('target', 'tint c2')}<div><b>${hcL('Mode Latihan', 'Practice mode')}</b><span>${hcL('Satu per satu · pembahasan langsung · level tidak berubah', 'One at a time · instant feedback · level unchanged')}</span></div></div>
        <ul class="mq-ul"><li>${hcL('Soal dipilih supaya peluang benarmu sekitar 70%', 'Questions are picked so you get about 70% right')}</li><li>${hcL('Jebakan yang sering menjebakmu muncul lebih sering', 'Traps that often catch you come up more')}</li><li>${hcL('Kata dari soal yang salah masuk kartu ulangan', 'Words from missed questions go to your review cards')}</li></ul>
        <div class="mq-latst small muted"><span>聽力: ${lat('L')}</span><span>閱讀: ${lat('R')}</span></div>
        <div class="row wrap" style="gap:8px"><button class="btn sec" data-a="mqlatih" data-v="L">${ICON('headphone')} ${hcL('Latihan', 'Practice')} 聽力</button><button class="btn sec" data-a="mqlatih" data-v="R">${ICON('book')} ${hcL('Latihan', 'Practice')} 閱讀</button></div></div>
    </div></section>
    ${H.length ? `<section class="card glass"><h2>${hcL('Riwayat level', 'Level history')}</h2>${ada ? mqHistSVG(H) : ''}<div class="mq-hl">${[...H].reverse().slice(0, 8).map(h => `<div><span>${esc(h.d)}</span>${['L', 'R'].map(s => h[s] ? `<span class="mq-lv l${h[s].k}">${s === 'L' ? '聽' : '讀'} ${mqLvTxt(h[s].k)}</span>` : '<span></span>').join('')}<small>${['L', 'R'].filter(s => h[s]).map(s => h[s].c + '/' + h[s].n).join(' · ')}</small></div>`).join('')}</div></section>` : ''}
    <section class="card glass"><h2>${hcL('Pola jebakan', 'Trap patterns')}</h2><p class="small muted" style="margin-top:0">${hcL('Dari semua jawaban tes dan latihan, tanpa tebakan di bawah 2 detik. Sebelum 200 jawaban, hasilnya masih dugaan.', 'From all test and practice answers, without guesses under 2 seconds. Before 200 answers it is only an estimate.')}</p>
      ${ada ? `<div class="mq-pcols">${mqPolaHTML('L')}${mqPolaHTML('R')}</div>` : `<p class="small muted">${hcL('Memuat…', 'Loading…')}</p>`}</section>
    <details class="card glass mq-how"><summary>${TILE('info', 'tint c6')}<b class="grow">${hcL('Cara kerja dan apa yang dicek', 'How it works and what is checked')}</b>${ICON('chevron')}</summary>
      <p>${hcL('Tahap 1 berisi soal campuran A1, A2, dan B1. Dari jawabanmu, app memperkirakan kemampuan, lalu memilih modul A1, A2, atau B1 untuk tahap 2, begitu pula tahap 3. Level akhir dihitung dari semua jawaban sesi itu; bila keyakinannya di bawah 70%, hasil ditulis "di antara dua level".', 'Stage 1 mixes A1, A2 and B1 questions. From your answers the app estimates your ability and picks the A1, A2 or B1 module for stage 2, and again for stage 3. The final level uses every answer in the session; below 70% confidence it shows "between two levels".')}</p>
      <ul class="mq-ul">${[
        hcL('Tepat satu jawaban benar, dan pembahasannya menunjuk buktinya', 'Exactly one correct answer, with the evidence in the explanation'),
        hcL('Kosakata sesuai level: ≥ 90% kata setara A1 / A2 / B1', 'Vocabulary fits the level: ≥ 90% of words at A1 / A2 / B1'),
        hcL('Posisi jawaban benar tersebar, dan jawaban benar jarang menjadi pilihan terpanjang', 'Answer positions are spread, and the right option is rarely the longest'),
        hcL('Pinyin cocok dengan hanzi, memakai bacaan Taiwan (星期 xīng qí, 垃圾 lè sè)', 'Pinyin matches every hanzi, with Taiwan readings (星期 xīng qí, 垃圾 lè sè)'),
        hcL('Gambar dari ikon app sendiri; tidak ada soal, gambar, atau audio TOCFL yang disalin', 'Pictures use the app’s own icons; no TOCFL questions, pictures or audio are copied'),
        hcL('Setiap klip suara Hacimi didengar ulang oleh pengenal suara sebelum dipakai', 'Every Hacimi audio clip is checked by speech recognition before use')
      ].map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="small muted">${hcL('Hasil mocktest adalah perkiraan level dari soal orisinal, bukan skor atau sertifikat TOCFL.', 'Mock test results are level estimates from original questions, not TOCFL scores or certificates.')} ${mqLepas()}</p></details>`;
}
const mqBanner0 = tfBanner;
tfBanner = function () {
  let h = mqBanner0(); try { const j = mqS().jalan;
    h += `<section class="tf-banner mq-banner" data-a="mqopen" role="button"><span class="tf-logo mq-mark">小步</span><div class="grow" style="min-width:0"><b>Mocktest Terverifikasi</b><span>${esc(mqSub())}${j ? ' · ' + hcL('ada tes yang belum selesai', 'unfinished test waiting') : ''}</span></div><span class="btn small">${hcL('Buka', 'Open')}</span></section>`;
  } catch (e) { console.error('mqBanner', e); } return h;
};
if (typeof U2_KL === 'object' && U2_KL) U2_KL.mqopen = ['target', 'c5'];
const mqTocfl0 = vTocfl;
vTocfl = function () {
  const h = mqTocfl0(), k = h.indexOf('</section>');
  const link = `<section class="card glass mq-link" data-a="mqopen" role="button">${TILE('target', 'tint c5')}<div class="grow" style="min-width:0"><b>Mocktest Terverifikasi · A1–B1</b><span class="small muted">${esc(mqSub())}. ${hcL('Adaptif 3 tahap, dengan suara Hacimi.', 'Adaptive in 3 stages, with the Hacimi voice.')}</span></div>${ICON('chevron')}</section>`;
  return k < 0 ? h + link : h.slice(0, k + 10) + link + h.slice(k + 10);
};
const mqKelas0 = XVIEWS.kelas;
XVIEWS.kelas = function () { if (VK.view === 'mq') { try { return vMq(); } catch (e) { console.error('vMq', e); VK.view = 'map'; } } return mqKelas0(); };
Object.assign(ACT, {
  mqopen: () => { VK.view = 'mq'; render(); window.scrollTo(0, 0); mqLoad(() => { if (VK.view === 'mq') render(); }); },
  mqset: b => { const c = mqS().cfg, k = b.dataset.k; c[k] = k === 'twice' ? +b.dataset.v : b.dataset.v; save(); render(); },
  mqgo: () => {
    FX.ensure(); TTS.unlock && TTS.unlock(); HV.unlock(); const m = mqS();
    if (m.jalan) return openModal(`<h2>${hcL('Ada tes yang belum selesai', 'You have an unfinished test')}</h2><p>${hcL('Mulai tes baru akan menghapus tes itu. Jawaban yang sudah dikumpulkan tetap tersimpan di pola jebakan.', 'Starting a new test discards it. Answers already submitted stay in your trap patterns.')}</p><div class="row wrap" style="gap:8px"><button class="btn sec" data-a="mqlanjut">${hcL('Lanjutkan yang lama', 'Resume the old one')}</button><button class="btn pri" data-a="mqbaruok">${hcL('Mulai baru', 'Start new')}</button></div>`);
    mqOpen(Object.assign({}, m.cfg));
  },
  mqbaruok: () => { closeModal(); const m = mqS(); m.jalan = null; save(true); mqOpen(Object.assign({}, m.cfg)); },
  mqlanjut: () => { closeModal(); FX.ensure(); TTS.unlock && TTS.unlock(); HV.unlock(); const j = mqS().jalan; if (!j) return render(); mqOpen(j.cfg, j); },
  mqbuang: () => openModal(`<h2>${hcL('Hapus tes ini?', 'Discard this test?')}</h2><p>${hcL('Posisi tes yang belum selesai akan dihapus.', 'The unfinished test position will be removed.')}</p><div class="row wrap" style="gap:8px"><button class="btn sec" data-a="close">${t('Batal')}</button><button class="btn pri" data-a="mqbuangok">${hcL('Hapus', 'Discard')}</button></div>`),
  mqbuangok: () => { closeModal(); mqS().jalan = null; save(true); render(); },
  mqsuara: () => { if (MQV.st === 3) MQV.st = 0; HV.load(() => mqSuara()); },
  mqlatih: b => { FX.ensure(); TTS.unlock && TTS.unlock(); HV.unlock(); mqLatih(b.dataset.v === 'R' ? 'R' : 'L'); }
});
['mqgo', 'mqbaruok', 'mqlanjut', 'mqlatih'].forEach(a => START_ACTS.add(a));
