/* ========== V2.0 PAKET HARIAN — belajar kata sehari-hari sampai A2 lewat adegan ==========
   Satu paket = satu adegan nyata di Taiwan (dialog + bacaan + soal), dirancang untuk 9–12 kata target
   yang belum pernah muncul di bagian lain app. Alur: Kata → Dengar → Adegan → Latihan → Baca → Selesai.
   + Klip & Scene: video YouTube (potong mulai–selesai) atau video dari HP + transkrip → paket otomatis.
   Data paket: paket.js (dirakit dari src/paket/*.json oleh build.mjs). Suara: MP3 neural pra-render
   (audio/pk/, lihat tools/tts-render.mjs) bila ada; kalau tidak, suara perangkat / adaptor cloud.
   Semua nama global berawalan pb / PB_ supaya tidak bentrok dengan ±1.400 fungsi lain. */
const PB_KLIP = 'xiaobu.paket.klip';
const PB = { view: 'hub', cur: null, step: 0, topic: '', run: 0, au: null, playing: -1, ex: null, yt: null, ytOk: false, timer: 0, act: -1, video: null, blob: {}, loopK: -1, shEnd: -1, klip: null, gist: null, rq: null, t0: 0 };
const PB_STEPS = [['Kata', 'cards'], ['Dengar', 'headphone'], ['Adegan', 'chat'], ['Latihan', 'puzzle'], ['Baca', 'book'], ['Selesai', 'award']];
const PB_SUP = [['A', 'Hanzi + pinyin + arti'], ['B', 'Hanzi + pinyin'], ['C', 'Hanzi saja'], ['D', 'Suara saja']];
const PB_VOICE = { F: ['zh-TW-HsiaoChenNeural', 'zh-TW-HsiaoYuNeural'], M: ['zh-TW-YunJheNeural', 'zh-TW-YunJheNeural'], N: 'zh-TW-HsiaoYuNeural' };

/* ---------- data paket (dimuat saat menu dibuka) ---------- */
let PBD = null, PB_BUSY = false, PB_ERR = false, PB_WAIT = [];
function pbLoad(cb) {
  if (!PBD && window.XB_PAKET) PBD = window.XB_PAKET;
  if (PBD) { if (cb) cb(); return; }
  if (cb) PB_WAIT.push(cb);
  if (PB_BUSY) return; PB_BUSY = true; PB_ERR = false;
  const s = document.createElement('script'); s.src = 'paket.js?v=k170'; s.async = true;
  s.onload = () => { PB_BUSY = false; PBD = window.XB_PAKET || []; const w = PB_WAIT; PB_WAIT = []; w.forEach(f => { try { f(); } catch (e) { console.error('paket cb', e); } }); };
  s.onerror = () => { PB_BUSY = false; PB_ERR = true; PB_WAIT = []; s.remove(); if (ROUTE === 'paket' && !SES) render(); };
  document.head.appendChild(s);
}
const pbPack = id => (PBD || []).find(p => p.id === id);
function pbS() {
  const x = S.paket || (S.paket = { v: 1, done: {}, step: {}, sup: 'A', rpy: 0, min: {} });
  if (!x.done) x.done = {}; if (!x.step) x.step = {}; if (!x.min) x.min = {};
  return x;
}
/* menit input (dengar/tonton/baca) hari ini — dicatat per hari, disimpan ringkas */
function pbTick(sec) {
  const m = pbS().min; const k = todayKey(); m[k] = Math.round(((m[k] || 0) + sec) * 10) / 10;
  const ks = Object.keys(m).sort(); if (ks.length > 40) ks.slice(0, ks.length - 40).forEach(x => delete m[x]);
}
const pbMinToday = () => Math.round((pbS().min[todayKey()] || 0) / 60);

/* ---------- kata: indeks bentuk → W, pemenggal, status ---------- */
const pbWi = f => { const m = vcIndex(); return m.has(f) ? m.get(f) : -1; };
function pbSeg(zh) {
  const m = vcIndex(); const out = []; const s = [...String(zh || '')];
  for (let i = 0; i < s.length;) {
    if (!isHan(s[i])) { let j = i; while (j < s.length && !isHan(s[j])) j++; out.push({ t: s.slice(i, j).join(''), wi: -1, han: 0 }); i = j; continue; }
    let L = Math.min(6, s.length - i), wi = -1;
    for (; L > 1; L--) { const f = s.slice(i, i + L).join(''); if (m.has(f)) { wi = m.get(f); break; } }
    if (L === 1) wi = m.has(s[i]) ? m.get(s[i]) : -1;
    out.push({ t: s.slice(i, i + L).join(''), wi, han: 1 }); i += L;
  }
  return out;
}
const pbKnown = wi => { const c = wi >= 0 && S.cards[wi]; return !!c && mastery(c) >= 2; };
/* perkiraan cakupan kata yang sudah dikenal (ala LingQ): dasar untuk rekomendasi i+1 */
/* hasilnya disimpan sebentar: hub memanggilnya 2× per kartu × 100+ paket di setiap render.
   Kunci cache = jumlah kartu + menit sekarang, jadi kata yang baru dikuasai tetap terhitung dalam ≤1 menit. */
let PB_COV = { k: '', m: {} };
function pbCover(p) {
  const key = Object.keys(S.cards).length + ':' + Math.floor(Date.now() / 60000);
  if (PB_COV.k !== key) PB_COV = { k: key, m: {} };
  if (PB_COV.m[p.id] != null) return PB_COV.m[p.id];
  return (PB_COV.m[p.id] = pbCoverRaw(p));
}
function pbCoverRaw(p) {
  let n = 0, k = 0; const txt = p.lines.map(l => l.zh).join('') + p.read.zh;
  pbSeg(txt).forEach(x => { if (!x.han) return; n++; if (x.wi < 0 || pbKnown(x.wi) || (W[x.wi] && W[x.wi].l <= 0)) k++; });
  return n ? k / n : 1;
}
const pbTargets = p => p.targets.map(f => ({ f, wi: pbWi(f) })).filter(x => x.wi >= 0);

/* paket yang disarankan berikutnya:
   1) paket yang sudah dimulai tapi belum selesai (langkah terjauh dulu) — selesaikan yang sudah jalan;
   2) selain itu, paket dengan cakupan kata dikenal tertinggi (paling "i+1"), dengan topik paket terakhir
      yang diselesaikan dikurangi nilainya supaya topik bergiliran;
   3) paket dengan cakupan < 85% hanya dipilih kalau tidak ada yang lebih mudah. */
function pbNextPack(packs, st) {
  const open = packs.filter(p => !st.done[p.id]);
  if (!open.length) return null;
  const started = open.filter(p => (st.step[p.id] || 0) > 0).sort((a, b) => st.step[b.id] - st.step[a.id]);
  if (started.length) return started[0];
  const last = st.last && packs.find(p => p.id === st.last);
  const score = p => { const c = pbCover(p); return (c >= 0.85 ? 1 : 0) + c - (last && p.topic === last.topic ? 0.08 : 0); };
  let best = open[0], bv = -1;
  open.forEach(p => { const v = score(p); if (v > bv + 0.005) { bv = v; best = p; } });   // seri → urutan file (dari mudah ke sulit)
  return best;
}

/* ---------- suara: MP3 neural pra-render → suara perangkat/cloud ---------- */
function pbHash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }
function pbVoiceOf(p, sp) {
  if (!sp) return PB_VOICE.N;
  const c = p && p.cast && p.cast[sp]; const g = c && c.g === 'M' ? 'M' : 'F';
  const same = Object.keys((p && p.cast) || {}).filter(k => (p.cast[k].g === 'M' ? 'M' : 'F') === g);
  return PB_VOICE[g][Math.max(0, same.indexOf(sp)) % 2];
}
const pbClean = zh => String(zh || '').replace(/[^\u3400-\u9fff\uf900-\ufaff，。？！、；：,.?!\s]/g, '').trim();
function pbStop() {
  PB.run++; PB.playing = -1;
  if (PB.au) { try { PB.au.pause(); } catch (e) {} PB.au = null; }
  try { TTS.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {}
  document.querySelectorAll('.pb-ln.on,.pb-rs.on').forEach(e => e.classList.remove('on'));
}
/* ucapkan satu teks; onend dipanggil tepat sekali (ada pengaman waktu untuk iOS) */
function pbSay(text, o = {}) {
  const run = PB.run; const txt = pbClean(text); let fin = false;
  const t0 = Date.now();
  const done = ok => { if (fin) return; fin = true; clearTimeout(wd); pbTick(Math.min(60, (Date.now() - t0) / 1000)); if (run === PB.run && o.onend) o.onend(ok !== false); };
  const wd = setTimeout(() => done(true), 3000 + txt.length * 480 / (o.rate || 1));
  const voice = o.voice || PB_VOICE.N; const h = pbHash(voice + '|' + txt);
  const fallback = () => b1Speak(txt, { pitch: o.pitch || 1, rate: (S.settings.rate || 0.85) * (o.rate || 1), onend: () => done(true) });
  if (window.XB_PAKET_AU && XB_PAKET_AU[h]) {
    try {
      const a = new Audio('audio/pk/' + h + '.mp3'); PB.au = a; a.playbackRate = o.rate || 1;
      a.onended = () => done(true); a.onerror = () => { if (PB.au === a) { PB.au = null; fallback(); } };
      const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (PB.au === a) { PB.au = null; fallback(); } });
      return;
    } catch (e) { /* lanjut ke suara perangkat */ }
  }
  fallback();
}
const pbHasNeural = () => !!(window.XB_PAKET_AU && Object.keys(XB_PAKET_AU).length);
function pbSayLine(p, k, o = {}) {
  const l = p.lines[k]; if (!l) return;
  pbSay(l.zh, Object.assign({ voice: pbVoiceOf(p, l.sp), pitch: B1_PITCH[l.sp] || 1 }, o));
}
/* putar baris berurutan; onLine(k) untuk sorotan, gap = jeda antar-baris (ms) */
function pbPlaySeq(p, from, opts = {}) {
  pbStop(); const run = PB.run; let k = from || 0;
  const step = () => {
    if (run !== PB.run) return;
    if (k >= p.lines.length || (opts.to != null && k > opts.to)) { PB.playing = -1; if (opts.onEnd) opts.onEnd(); return; }
    PB.playing = k; if (opts.onLine) opts.onLine(k);
    pbSayLine(p, k, { rate: opts.rate || 1, onend: () => { const j = k; k++; const gap = opts.shadow ? 1200 + [...p.lines[j].zh].length * 330 : (opts.gap || 380); setTimeout(step, gap); } });
  };
  FX.ensure(); try { TTS.unlock(); } catch (e) {}
  step();
}

/* ---------- tampilan: ruby hanzi + pinyin dengan kata yang bisa diketuk ---------- */
/* mode pinyin: 'all' semua, 'new' hanya kata yang belum dikenal & kata target, 'off' tanpa pinyin */
function pbRuby(zh, py, o = {}) {
  const ys = String(py || '').split(/\s+/).filter(Boolean).map(y => y.replace(/[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ]/g, '')).filter(Boolean);
  const hanN = [...String(zh)].filter(isHan).length; const al = ys.length === hanN; let k = 0;
  const tg = o.targets || new Set(); const mode = o.py || 'all';
  return pbSeg(zh).map(x => {
    if (!x.han) return `<span class="pb-pn">${esc(x.t)}</span>`;
    const chars = [...x.t]; const syl = chars.map(() => (al ? ys[k++] : ''));
    const isT = tg.has(x.t); const known = pbKnown(x.wi);
    const show = al && (mode === 'all' || (mode === 'new' && (isT || !known)));
    const inner = chars.map((c, j) => (show ? `<ruby>${esc(c)}<rt class="py t${toneOfPy(syl[j])}">${esc(syl[j])}</rt></ruby>` : esc(c))).join('');
    const cls = 'pb-w' + (isT ? ' tg' : '') + (x.wi >= 0 && !known && !isT ? ' nw' : '');
    return x.wi >= 0 ? `<span class="${cls}" data-a="pbword" data-v="${x.wi}">${inner}</span>` : `<span class="pb-w">${inner}</span>`;
  }).join('');
}
const pbTr = s => (s && (meanLang() === 'id' || !s.en) ? s.id : (s && s.en) || '');
const pbTitle = p => `<span class="hz">${esc(p.title.zh)}</span>`;
const pbTopicName = c => (CTX[c] ? t(CTX[c][0]) : c);
function pbStat() {
  let a2 = 0; for (const k in S.cards) { const w = W[k]; if (w && w.l < 4 && mastery(S.cards[k]) >= 2) a2++; }
  const st = pbS(); const done = Object.keys(st.done).filter(id => pbPack(id)).length;
  return { a2, done, n: (PBD || []).length, min: pbMinToday() };
}

/* ---------- HUB ---------- */
function vPaket() {
  if (PB.view === 'klip') return pbKlipView();
  if (PB.view === 'pack' && PBD && pbPack(PB.cur)) return pbPackView();
  PB.view = 'hub';
  if (PB_ERR) return `<section class="card glass pb-load">${TILE('warn', 'lg tint c3')}<h2>${t('Paket belum bisa dimuat')}</h2><p class="muted small">${t('Menu ini perlu internet sekali untuk mengunduh paket. Setelah itu bisa dipakai offline.')}</p><button class="btn" data-a="pbretry">${ICON('refresh')} ${t('Coba lagi')}</button></section>`;
  if (!PBD) { pbLoad(() => { if (ROUTE === 'paket' && !SES) render(); }); return `<section class="card glass pb-load"><div class="pb-spin"></div><h2>${t('Paket Harian')}</h2><p class="muted">${t('Menyiapkan paket dialog…')}</p></section>`; }
  const st = pbS(), s = pbStat(), nx = pbNextPack(PBD, st);
  const topics = [...new Set(PBD.map(p => p.topic))];
  const list = PBD.filter(p => !PB.topic || p.topic === PB.topic);
  const kl = pbKlips();
  return `<section class="card glass pb-hero">
    <div class="pb-hero-top">${TILE('layers', 'lg tint c3')}<div><div class="u2-eyebrow">${t('Mode imersi')}</div><h1 style="margin:2px 0 4px">${t('Paket Harian')}</h1>
    <p class="muted small" style="margin:0">${t('Kata sehari-hari sampai A2 lewat adegan nyata: dengar suara fasih, tonton, baca hanzi, lalu langsung latihan isi kata & susun kalimat.')}</p></div></div>
    <div class="pb-stats"><div><b>${s.a2.toLocaleString('id-ID')}</b><span>${t('kata A2 dikenal')}</span><i>/ ${A2.length.toLocaleString('id-ID')}</i></div>
    <div><b>${s.done}</b><span>${t('paket selesai')}</span><i>/ ${s.n}</i></div><div><b>${s.min}</b><span>${t('menit input hari ini')}</span></div></div>
    ${nx ? `<button class="pb-next" data-a="pbopen" data-v="${esc(nx.id)}">${TILE(nx.icon || 'chat', 'tint c' + (1 + (PBD.indexOf(nx) % 8)))}<span class="grow"><span class="tiny muted">${st.step[nx.id] ? t('Lanjutkan') : t('Disarankan berikutnya')} · ${Math.round(pbCover(nx) * 100)}% ${t('kata sudah dikenal')}</span><br>${pbTitle(nx)} <span class="small">${esc(nx.title.id)}</span></span>${ICON('chevron')}</button>` : `<p class="notice">${t('Semua paket selesai! Ulangi paket favorit atau tambah klip sendiri di bawah.')}</p>`}
    ${pbHasNeural() ? '' : `<p class="tiny muted pb-vnote">${ICON('speaker')} ${t('Suara: suara Mandarin di perangkatmu. Untuk suara paling fasih pakai Edge (suara HsiaoChen Natural) atau aktifkan suara neural di Saya → Suara.')}</p>`}
  </section>
  <section class="card glass"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h2 class="pb-h" style="margin:0">${ICON('play')} ${t('Klip & Scene')}</h2><button class="btn small" data-a="pbkadd">${ICON('plus')} ${t('Tambah klip')}</button></div>
    <p class="small muted">${t('Potongan video Taiwan dari YouTube (atur detik mulai–selesai) atau video dari HP-mu + transkripnya. App membuat paket belajarnya otomatis: pinyin, arti per kata, isi kata, susun kalimat.')}</p>
    ${kl.length ? `<div class="pb-klist">${kl.map(c => `<button class="pb-kitem" data-a="pbkopen" data-v="${esc(c.id)}">${TILE(c.yt ? 'play' : c.file ? 'eye' : 'book', 'tint c5')}<span class="grow"><b>${esc(c.title)}</b><br><span class="tiny muted">${c.lines.length} ${t('baris')} · ${c.yt ? 'YouTube' + (c.s != null ? ` ${pbFmt(c.s)}–${pbFmt(c.e)}` : '') : c.file ? t('video dari HP') : t('teks')}</span></span>${ICON('chevron')}</button>`).join('')}</div>` : `<p class="tiny muted">${t('Belum ada klip. Contoh cepat: buka video YouTube → ⋯ → Tampilkan transkrip → salin semua → tempel di "Tambah klip".')}</p>`}
  </section>
  <section class="card glass"><h2 class="pb-h" style="margin:0 0 8px">${ICON('grid')} ${t('Semua paket')}</h2>
    <div class="pb-chips"><button class="chip ${PB.topic ? '' : 'on'}" data-a="pbtopic" data-v="">${t('Semua')}</button>${topics.map(c => `<button class="chip ${PB.topic === c ? 'on' : ''}" data-a="pbtopic" data-v="${esc(c)}">${esc(pbTopicName(c))}</button>`).join('')}</div>
    <div class="pb-grid">${list.map((p, i) => { const d = st.done[p.id]; const sp = st.step[p.id] || 0; const cov = Math.round(pbCover(p) * 100);
      return `<button class="pb-card${d ? ' done' : ''}" data-a="pbopen" data-v="${esc(p.id)}">${TILE(p.icon || 'chat', 'tint c' + (1 + (PBD.indexOf(p) % 8)))}
      <span class="pb-ct">${pbTitle(p)}<span class="small">${esc(p.title.id)}</span></span>
      <span class="pb-cm tiny muted">${esc(p.place.id)} · ${p.targets.length} ${t('kata baru')} ${lvBadge(p.lv)}</span>
      <span class="pb-bar"><i style="width:${d ? 100 : Math.round(sp / 5 * 100)}%"></i></span>
      <span class="tiny ${cov >= 94 ? 'pb-good' : 'muted'}">${d ? ICON('check') + ' ' + t('Selesai') + (d.acc != null ? ` · ${Math.round(d.acc * 100)}%` : '') : cov + '% ' + t('dikenal')}</span></button>`; }).join('')}</div>
  </section>`;
}

/* ---------- PAKET: langkah demi langkah ---------- */
function pbPackView() {
  const p = pbPack(PB.cur); const st = pbS();
  const stepper = `<div class="pb-steps">${PB_STEPS.map(([n, ic], i) => `<button class="pb-st${i === PB.step ? ' on' : ''}${i < (st.step[p.id] || 0) || st.done[p.id] ? ' ok' : ''}" data-a="pbstep" data-v="${i}" aria-label="${esc(t(n))}">${ICON(ic)}<span>${esc(t(n))}</span></button>`).join('')}</div>`;
  const head = `<section class="card glass pb-phead"><div class="row" style="gap:10px;align-items:center"><button class="ibtn" data-a="pbhub" aria-label="${esc(t('Kembali'))}">${ICON('undo')}</button>
    <div class="grow"><div class="u2-eyebrow">${esc(pbTopicName(p.topic))} · ${esc(p.place.id)}</div><h2 style="margin:0">${pbTitle(p)} <span class="small muted">${esc(p.title.id)}</span></h2></div>${lvBadge(p.lv, 'sm')}</div>${stepper}</section>`;
  const body = [pbStepKata, pbStepDengar, pbStepAdegan, pbStepLatihan, pbStepBaca, pbStepSelesai][PB.step](p);
  return head + body;
}
function pbGo(step) {
  pbStop(); const p = pbPack(PB.cur); if (!p) return;
  const st = pbS(); st.step[p.id] = Math.max(st.step[p.id] || 0, Math.min(step, 5)); save();
  PB.step = step; render(); try { window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {}
}
const pbNextBtn = (label, step) => `<div class="pb-foot"><button class="btn pri big wide" data-a="pbgo" data-v="${step}">${esc(t(label))} ${ICON('chevron')}</button></div>`;

/* 1. Kata — kenalan dengan kata target */
function pbStepKata(p) {
  const T = pbTargets(p);
  return `<section class="card glass"><h2 style="margin-top:0">${t('Kata baru di adegan ini')}</h2>
  <p class="small muted">${t('Ketuk kartu untuk mendengar. Setelah ini, kata-kata ini akan kamu temui lagi di dialog, bacaan, dan soal — pengulangan inilah yang membuatnya menempel.')}</p>
  <div class="pb-wcards">${T.map(({ f, wi }) => { const w = W[wi]; const c = S.cards[wi];
    return `<button class="pb-wc" data-a="pbsayw" data-v="${wi}"><span class="hz pb-wch">${esc(f)}</span><span class="py">${esc(w.p)}</span><span class="pb-wm">${esc(wMean(w))}</span><span class="pb-wl">${lvBadge(w.l)}${c ? `<span class="tiny muted">${esc(t(MASTERY_NAME[mastery(c)]))}</span>` : `<span class="tiny pb-new">${t('baru')}</span>`}</span></button>`; }).join('')}</div>
  </section>${pbNextBtn('Masukkan ke kartu hafalan & lanjut', 1)}`;
}
/* 2. Dengar — tanpa teks dulu, lalu tebak gambaran besarnya */
function pbStepDengar(p) {
  if (!PB.gist || PB.gist.id !== p.id) {
    const others = shuffle(PBD.filter(x => x.id !== p.id && x.place.id !== p.place.id)).slice(0, 2).map(x => x.place.id);
    PB.gist = { id: p.id, opts: shuffle([p.place.id].concat(others)), ans: -1 };
  }
  const g = PB.gist; const cast = Object.entries(p.cast);
  return `<section class="card glass pb-listen"><h2 style="margin-top:0">${t('Dengar dulu, tanpa teks')}</h2>
  <p class="small muted">${t('Fokus ke suara dan nada. Tidak apa-apa kalau belum paham semua — tangkap gambaran besarnya.')}</p>
  <div class="pb-cast">${cast.map(([k, c]) => `<div class="pb-av" id="pbav${k}"><span class="pb-avi ${c.g === 'M' ? 'm' : 'f'}">${esc([...c.name][0])}</span><span class="hz small">${esc(c.name)}</span></div>`).join('')}</div>
  <div class="row" style="gap:8px;justify-content:center;margin:12px 0"><button class="btn pri big" data-a="pblisten" data-v="1">${ICON('play')} ${t('Putar')}</button><button class="btn sec" data-a="pblisten" data-v="0.75">${ICON('slow')} 0.75×</button></div>
  <div class="pb-q"><div class="q-kind">${ICON('target')} ${t('Pertanyaan')}</div><p><b>${t('Percakapan ini terjadi di mana?')}</b></p>
  <div class="opts">${g.opts.map((o, i) => `<button class="opt${g.ans >= 0 ? (o === p.place.id ? ' ok' : i === g.ans ? ' bad' : ' dim') : ''}" data-a="pbgist" data-v="${i}">${esc(o)}</button>`).join('')}</div>
  ${g.ans >= 0 ? `<p class="fb ${g.opts[g.ans] === p.place.id ? 'ok' : 'bad'}">${g.opts[g.ans] === p.place.id ? t('Tepat!') : t('Belum tepat.')} <span class="hz">${esc(p.place.zh)}</span> = ${esc(p.place.id)}</p>` : ''}</div>
  </section>${pbNextBtn('Lihat adegannya', 2)}`;
}
/* 3. Adegan — dialog bersuara dengan tangga bantuan: A hanzi+pinyin+arti → D suara saja */
function pbStepAdegan(p) {
  const st = pbS(); const sup = st.sup || 'A'; const tg = new Set(p.targets);
  const gl = {}; (p.grammar || []).forEach((g, j) => { (gl[g.line] = gl[g.line] || []).push(j); });
  const lines = p.lines.map((l, k) => { const c = p.cast[l.sp] || { name: l.sp, g: 'F' }; const me = l.sp === 'A';
    return `<div class="pb-ln${me ? ' me' : ''}" id="pbl${k}"><span class="pb-avi ${c.g === 'M' ? 'm' : 'f'}" title="${esc(c.name)}">${esc([...c.name][0])}</span>
      <div class="pb-bub" data-a="pbpeek"><div class="pb-who tiny">${esc(c.name)}</div>
      <div class="pb-zh hz">${pbRuby(l.zh, l.py, { targets: tg, py: sup === 'A' || sup === 'B' ? 'all' : 'off' })}</div>
      <div class="pb-tr small">${esc(l.id)}</div>
      ${(gl[k] || []).map(j => `<button class="pb-gtag tiny" data-a="pbgram" data-v="${j}">${ICON('grammar')} ${esc(p.grammar[j].form)}</button>`).join('')}
      <div class="pb-lb"><button class="ibtn sm" data-a="pbline" data-v="${k}" aria-label="${esc(t('Putar baris ini'))}">${ICON('speaker')}</button><button class="ibtn sm" data-a="pbline" data-v="${k}" data-r="0.7" aria-label="${esc(t('Pelan'))}">${ICON('slow')}</button></div></div></div>`; }).join('');
  return `<section class="card glass"><div class="row wrap" style="justify-content:space-between;gap:8px;align-items:center"><h2 style="margin:0">${t('Adegan')}</h2>
    <div class="seg pb-sup" role="group" aria-label="${esc(t('Bantuan'))}">${PB_SUP.map(([k, n]) => `<button class="${sup === k ? 'on' : ''}" data-a="pbsup" data-v="${k}" title="${esc(t(n))}">${k}</button>`).join('')}</div></div>
    <p class="tiny muted" style="margin:6px 0 0">${t('Bantuan')} ${sup}: ${esc(t(PB_SUP.find(x => x[0] === sup)[1]))}. ${sup === 'C' || sup === 'D' ? t('Ketuk kalimat untuk mengintip pinyin & arti.') : t('Naikkan ke B → C → D setelah lancar.')}</p>
    <div class="row wrap" style="gap:8px;margin:12px 0"><button class="btn pri" data-a="pbplay" data-v="all">${ICON('play')} ${t('Putar semua')}</button><button class="btn sec" data-a="pbplay" data-v="shadow">${ICON('mic')} ${t('Shadowing')}</button><button class="btn sec" data-a="pbplay" data-v="slow">${ICON('slow')} 0.75×</button><button class="btn ghost" data-a="pbstop">${ICON('pause')} ${t('Berhenti')}</button></div>
    <div class="pb-dlg sup-${sup}" id="pb-dlg">${lines}</div>
    ${p.note ? `<div class="pb-note">${ICON('lightbulb')} <b class="hz">${esc(p.note.zh)}</b> — ${esc(p.note.id)}</div>` : ''}
  </section>
  <section class="card glass"><h2 class="pb-h" style="margin-top:0">${ICON('grammar')} ${t('Tata bahasa di adegan ini')}</h2>${(p.grammar || []).map((g, j) => `<div class="pb-gram"><div class="pb-gform hz">${esc(g.form)}</div><p class="small">${esc(g.id)}</p><div class="pb-gex" data-a="pbline" data-v="${g.line}">${ICON('speaker')} <span class="hz">${esc(p.lines[g.line].zh)}</span></div>${g.k && typeof gOf === 'function' && gOf(g.k) ? `<button class="btn ghost small" data-a="pbgramfull" data-v="${esc(g.k)}">${t('Pelajari pola lengkap')} ${ICON('chevron')}</button>` : ''}</div>`).join('')}</section>
  ${pbNextBtn('Latihan', 3)}`;
}

/* 4. Latihan — kartu kata (isi yang hilang), susun kalimat, pilih balasan, dengar & pilih */
function pbBuildEx(p) {
  const items = []; const T = pbTargets(p); const allT = new Set(p.targets);
  const pool = PBD.filter(x => x.id !== p.id);
  // a) isi kata yang hilang — satu per kata target (maks 6), pengecoh: kata target lain + kata A2 sejenis panjangnya
  shuffle(T).slice(0, 6).forEach(({ f, wi }) => {
    const k = p.lines.findIndex(l => l.zh.includes(f)); if (k < 0) return;
    const pos = (W[wi].o || '').split('/')[0];
    const near = p.targets.filter(x => x !== f && !p.lines[k].zh.includes(x));
    const same = shuffle(A2.filter(w => w.w !== f && (w.o || '').split('/')[0] === pos && [...w.w.replace(/[()（）]/g, '')].length === [...f].length).map(w => w.w.replace(/[(（][^)）]*[)）]/g, ''))).slice(0, 6);
    const ds = [...new Set(shuffle(near).slice(0, 2).concat(same))].filter(x => x && x !== f).slice(0, 3);
    if (ds.length < 2) return;
    items.push({ kind: 'cloze', k, f, wi, opts: shuffle([f].concat(ds)) });
  });
  // b) susun kalimat — 2 baris yang mengandung kata target, 4–7 potongan
  const cand = shuffle(p.lines.map((l, k) => ({ l, k })).filter(({ l }) => { const n = pbChunks(l.zh).length; return n >= 4 && n <= 8 && p.targets.some(f => l.zh.includes(f)); }));
  cand.slice(0, 2).forEach(({ l, k }) => items.push({ kind: 'build', k, ch: pbChunks(l.zh) }));
  // c) pilih balasan yang tepat (kartu kalimat)
  const rk = shuffle(p.lines.map((l, k) => k).filter(k => k + 1 < p.lines.length && p.lines[k + 1].sp !== p.lines[k].sp)).slice(0, 2);
  rk.forEach(k => {
    const right = p.lines[k + 1].zh;
    const wrong = shuffle(pool.flatMap(x => x.lines.map(l => l.zh)).filter(z => z !== right && [...z].length <= [...right].length + 8)).slice(0, 2);
    if (wrong.length === 2) items.push({ kind: 'reply', k, opts: shuffle([right].concat(wrong)), a: right });
  });
  // d) dengar & pilih kalimat
  const lk = shuffle(p.lines.map((l, k) => k)).find(k => [...p.lines[k].zh].length >= 6);
  if (lk != null) {
    const right = p.lines[lk].zh; const wrong = shuffle(p.lines.filter((l, k) => k !== lk).map(l => l.zh)).slice(0, 2);
    items.push({ kind: 'hear', k: lk, opts: shuffle([right].concat(wrong)), a: right });
  }
  // urutan: kartu kata dulu (pengenalan), lalu dengar, balasan, terakhir susun (produksi)
  const ord = { cloze: 0, hear: 1, reply: 2, build: 3 };
  return items.sort((a, b) => ord[a.kind] - ord[b.kind]).map(x => Object.assign(x, { done: 0, ok: null }));
}
/* potongan kata untuk susun kalimat: pemenggal app, partikel menempel, maks 7 potongan */
function pbChunks(zh) {
  let ch = lgSeg(zh).filter(Boolean);
  while (ch.length > 7) { let bi = 0, bl = 1e9; for (let j = 0; j < ch.length - 1; j++) { const l = ch[j].length + ch[j + 1].length; if (l < bl) { bl = l; bi = j; } } ch.splice(bi, 2, ch[bi] + ch[bi + 1]); }
  return ch;
}
function pbStepLatihan(p) {
  if (!PB.ex || PB.ex.id !== p.id) PB.ex = { id: p.id, items: pbBuildEx(p), i: 0, ok: 0, bad: 0, xp: 0, b: null };
  const E = PB.ex; const it = E.items[E.i];
  if (!it) return `<section class="card glass pb-exdone">${mascot('happy', 96)}<h2>${t('Latihan selesai!')}</h2><p>${t('Benar {a} dari {n}', { a: E.ok, n: E.ok + E.bad })} · +${E.xp} XP</p><button class="btn sec" data-a="pbexagain">${ICON('refresh')} ${t('Ulangi latihan')}</button></section>${pbNextBtn('Lanjut ke bacaan', 4)}`;
  const prog = `<div class="pb-exprog"><span>${E.i + 1} / ${E.items.length}</span><span class="pb-bar"><i style="width:${Math.round(E.i / E.items.length * 100)}%"></i></span></div>`;
  return `<section class="card glass pb-ex">${prog}${pbExHTML(p, it)}</section>`;
}
function pbExHTML(p, it) {
  const l = p.lines[it.k]; const c = p.cast[l.sp] || { name: l.sp };
  const fb = it.done ? `<div class="fb ${it.ok ? 'ok' : 'bad'}">${it.ok ? ICON('check') + ' ' + t('Benar!') : ICON('close') + ' ' + t('Jawaban benar:')} ${it.ok ? '' : `<span class="hz">${esc(it.kind === 'cloze' ? it.f : it.kind === 'build' ? l.zh : it.a)}</span>`}<div class="small">${esc(l.id)}</div></div><div class="pb-foot"><button class="btn pri big wide" data-a="pbexnext">${t('Lanjut')} ${ICON('chevron')}</button></div>` : '';
  if (it.kind === 'cloze') {
    const blank = l.zh.split(it.f).map(esc).join(`<span class="pb-blank${it.done ? (it.ok ? ' ok' : ' bad') : ''}">${it.done ? esc(it.f) : '＿＿'}</span>`);
    return `<div class="q-kind">${ICON('puzzle')} ${t('Pilih kartu kata yang hilang')}</div><div class="pb-exline"><span class="tiny muted">${esc(c.name)}:</span><div class="hz pb-exzh">${blank}</div><div class="small muted">${esc(l.id)}</div></div>
      <div class="pb-cards4">${it.opts.map(o => { const wi = pbWi(o); return `<button class="pb-kc${it.done ? (o === it.f ? ' ok' : ' dim') : ''}" data-a="pbans" data-v="${esc(o)}" ${it.done ? 'disabled' : ''}><span class="hz">${esc(o)}</span>${it.done && wi >= 0 ? `<span class="tiny">${esc(W[wi].p)} · ${esc((wMean(W[wi]) || '').split(/[;,]/)[0])}</span>` : ''}</button>`; }).join('')}</div>${fb}`;
  }
  if (it.kind === 'build') {
    const B = PB.ex.b || (PB.ex.b = { pick: [], pool: shuffle(it.ch.map((x, j) => ({ x, j }))) });
    return `<div class="q-kind">${ICON('blocks')} ${t('Susun kalimatnya')}</div><p class="small">${esc(l.id)} <button class="ibtn sm" data-a="pbline" data-v="${it.k}">${ICON('speaker')}</button></p>
      <div class="pb-bline${it.done ? (it.ok ? ' ok' : ' bad') : ''}">${B.pick.length ? B.pick.map((o, j) => `<button class="chunk set${B.bad === j ? ' bad' : ''}" data-a="pbbun" data-v="${j}" ${it.done ? 'disabled' : ''}><span class="hz">${esc(o.x)}</span></button>`).join('') : `<span class="tiny muted">${t('Ketuk potongan di bawah sesuai urutan')}</span>`}</div>
      <div class="pb-bpool">${B.pool.map((o, j) => `<button class="chunk${o.used ? ' used' : ''}" data-a="pbbpick" data-v="${j}" ${o.used || it.done ? 'disabled' : ''}><span class="hz">${esc(o.x)}</span></button>`).join('')}</div>
      ${it.done ? fb : `<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost" data-a="pbbundo">${ICON('undo')} ${t('Hapus')}</button><button class="btn pri grow" data-a="pbbcheck" ${B.pick.length === it.ch.length ? '' : 'disabled'}>${ICON('check')} ${t('Periksa')}</button></div>`}`;
  }
  if (it.kind === 'reply') {
    return `<div class="q-kind">${ICON('chat')} ${t('Pilih kartu kalimat balasan yang tepat')}</div><div class="pb-exline"><span class="tiny muted">${esc(c.name)}:</span><div class="hz pb-exzh">${pbRuby(l.zh, l.py, { py: 'new', targets: new Set(p.targets) })}</div><div class="small muted">${esc(l.id)}</div></div>
      <div class="pb-scards">${it.opts.map(o => `<button class="pb-sc${it.done ? (o === it.a ? ' ok' : ' dim') : ''}" data-a="pbans" data-v="${esc(o)}" ${it.done ? 'disabled' : ''}><span class="hz">${esc(o)}</span></button>`).join('')}</div>${it.done ? fb.replace(esc(l.id), esc(p.lines[it.k + 1].id)) : ''}`;
  }
  return `<div class="q-kind">${ICON('ear')} ${t('Dengar, lalu pilih kartu kalimatnya')}</div>
    <div class="row" style="gap:8px;justify-content:center;margin:8px 0 14px"><button class="btn pri big" data-a="pbline" data-v="${it.k}">${ICON('speaker')} ${t('Dengar')}</button><button class="btn sec" data-a="pbline" data-v="${it.k}" data-r="0.7">${ICON('slow')}</button></div>
    <div class="pb-scards">${it.opts.map(o => `<button class="pb-sc${it.done ? (o === it.a ? ' ok' : ' dim') : ''}" data-a="pbans" data-v="${esc(o)}" ${it.done ? 'disabled' : ''}><span class="hz">${esc(o)}</span></button>`).join('')}</div>${fb}`;
}
/* nilai satu soal: FSRS untuk kata yang diuji, statistik jenis soal, XP, misi harian */
function pbScore(p, it, ok) {
  it.done = 1; it.ok = ok; const E = PB.ex; const ms = Date.now() - (PB.t0 || Date.now());
  if (ok) E.ok++; else E.bad++;
  const type = it.kind === 'build' ? 'build' : it.kind === 'hear' ? 'listen' : 'cloze';
  try { recAnswer(type, ok, ms); } catch (e) {}
  const day = dayRec(); day[ok ? 'ok' : 'bad']++;
  if (it.kind === 'build' || it.kind === 'reply' || it.kind === 'cloze') day.sent = (day.sent || 0) + 1;
  if (it.kind === 'hear') day.listen = (day.listen || 0) + 1;
  if (it.kind === 'cloze' && it.wi >= 0) grade(it.wi, ok, ms > 9000 ? 'slow' : 'fast');
  if (ok) { const x = it.kind === 'build' ? 6 : 4; E.xp += x; addXP(x); FX.play('ok'); } else FX.play('bad');
  checkQuests(); save();
  if (!ok && !it.again) E.items.push(Object.assign({}, it, { done: 0, ok: null, again: 1, opts: it.opts ? shuffle(it.opts) : it.opts }));   // soal salah muncul lagi di akhir
}

/* 5. Baca — bacaan dengan pinyin hanya untuk kata baru, arti per kalimat, lalu soal pemahaman */
function pbStepBaca(p) {
  const st = pbS(); const mode = ['new', 'all', 'off'][st.rpy == null ? 0 : st.rpy] || 'new'; const tg = new Set(p.targets);
  const zs = pbSents(p.read.zh); const ys = pbSplitPy(p.read.py, zs); const is = pbSentsId(p.read.id, zs.length);
  if (!PB.rq || PB.rq.id !== p.id) PB.rq = { id: p.id, a: {} };
  const R = PB.rq;
  return `<section class="card glass"><div class="row wrap" style="justify-content:space-between;gap:8px;align-items:center"><h2 class="pb-h" style="margin:0">${ICON('book')} ${t('Bacaan')}</h2>
    <div class="seg" role="group">${[['new', 'Pinyin kata baru'], ['all', 'Semua pinyin'], ['off', 'Tanpa pinyin']].map(([k, n], j) => `<button class="${mode === k ? 'on' : ''}" data-a="pbrpy" data-v="${j}">${esc(t(n))}</button>`).join('')}</div></div>
    <p class="tiny muted pb-inl" style="margin:6px 0 10px">${t('Kata bergaris = kata target. Ketuk kata untuk arti, ketuk')} ${ICON('speaker')} ${t('untuk mendengar kalimat, ketuk')} ${ICON('eye')} ${t('untuk arti kalimat.')}</p>
    <div class="pb-read">${zs.map((z, j) => `<div class="pb-rs" id="pbr${j}"><div class="hz pb-rzh">${pbRuby(z, ys[j], { targets: tg, py: mode })}</div>
      <div class="pb-rb"><button class="ibtn sm" data-a="pbrsay" data-v="${j}">${ICON('speaker')}</button><button class="ibtn sm" data-a="pbrtr" data-v="${j}">${ICON('eye')}</button></div><div class="pb-rtr small" hidden>${esc(is[j] || '')}</div></div>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" data-a="pbrall">${ICON('play')} ${t('Dengarkan bacaan')}</button><button class="btn ghost" data-a="pbrtrall">${ICON('eye')} ${t('Arti semua')}</button></div>
  </section>
  <section class="card glass"><h2 class="pb-h" style="margin-top:0">${ICON('target')} ${t('Cek pemahaman')}</h2>${p.q.map((q, j) => { const a = R.a[j];
    return `<div class="pb-q"><p><b class="hz">${esc(q.q)}</b><br><span class="small muted">${esc(q.id)}</span></p><div class="pb-scards">${q.opts.map((o, i) => `<button class="pb-sc${a != null ? (i === q.a ? ' ok' : i === a ? ' bad' : ' dim') : ''}" data-a="pbrq" data-v="${j}:${i}" ${a != null ? 'disabled' : ''}><span class="hz">${esc(o)}</span></button>`).join('')}</div></div>`; }).join('')}</section>
  ${pbNextBtn('Selesaikan paket', 5)}`;
}
function pbSents(zh) { return (String(zh).match(/[^。！？!?]+[。！？!?」』]*/g) || [zh]).map(s => s.trim()).filter(Boolean); }
function pbSplitPy(py, zs) {        // bagi pinyin bacaan per kalimat menurut jumlah hanzi
  const ys = String(py || '').split(/\s+/).filter(Boolean); let k = 0;
  return zs.map(z => { const n = [...z].filter(isHan).length; const out = ys.slice(k, k + n).join(' '); k += n; return out; });
}
function pbSentsId(id, n) { const a = (String(id).match(/[^.!?]+[.!?]*/g) || [id]).map(s => s.trim()).filter(Boolean); return a.length === n ? a : Array.from({ length: n }, (_, j) => (j === 0 ? id : '')); }

/* 6. Selesai */
function pbStepSelesai(p) {
  const st = pbS(); const E = PB.ex && PB.ex.id === p.id ? PB.ex : null; const R = PB.rq && PB.rq.id === p.id ? PB.rq : null;
  let ok = E ? E.ok : 0, n = E ? E.ok + E.bad : 0;
  if (R) p.q.forEach((q, j) => { if (R.a[j] != null) { n++; if (R.a[j] === q.a) ok++; } });
  const acc = n ? ok / n : null;
  if (!st.done[p.id] || (acc != null && (st.done[p.id].acc == null || acc >= st.done[p.id].acc))) { st.done[p.id] = { d: todayKey(), acc: acc == null ? null : Math.round(acc * 100) / 100 }; save(); }
  if (st.last !== p.id) { st.last = p.id; save(); }   // untuk rotasi topik di pbNextPack
  const T = pbTargets(p); const nx = pbNextPack(PBD, st);
  return `<section class="card glass pb-fin">${mascot(acc == null || acc >= 0.8 ? 'party' : 'happy', 110)}<h2>${t('Paket selesai!')}</h2>
    <p class="muted">${acc != null ? t('Ketepatan {p}%', { p: Math.round(acc * 100) }) + ' · ' : ''}${t('{n} kata baru masuk kartu hafalan', { n: T.length })}</p>
    <div class="pb-wmini">${T.map(({ f, wi }) => `<span class="chip" data-a="pbsayw" data-v="${wi}"><span class="hz">${esc(f)}</span> ${esc((wMean(W[wi]) || '').split(/[;,]/)[0])}</span>`).join('')}</div>
    <p class="small muted">${t('Kata-kata ini akan muncul lagi di Ulangan sesuai jadwal ingatanmu. Besok, coba ulangi adegan ini dengan bantuan C (hanzi saja).')}</p>
    <div class="row wrap" style="gap:8px;justify-content:center">${nx ? `<button class="btn pri" data-a="pbopen" data-v="${esc(nx.id)}">${t('Paket berikutnya')} ${ICON('chevron')}</button>` : ''}<button class="btn sec" data-a="pbhub">${ICON('grid')} ${t('Semua paket')}</button></div></section>`;
}

/* ---------- KLIP & SCENE: YouTube (mulai–selesai) / video dari HP / teks + transkrip ---------- */
function pbKlips() { try { const a = JSON.parse(localStorage.getItem(PB_KLIP) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function pbKlipSave(a) { try { localStorage.setItem(PB_KLIP, JSON.stringify(a)); return true; } catch (e) { toast(t('Memori HP untuk app penuh. Hapus beberapa klip dulu.'), 3600); return false; } }
const pbKlip = id => pbKlips().find(c => c.id === id);
const pbFmt = s => (s == null || isNaN(s) ? '' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'));
const pbSec = v => { v = String(v || '').trim(); if (!v) return null; const a = v.split(':').map(Number); if (a.some(isNaN)) return null; return a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a.length === 2 ? a[0] * 60 + a[1] : a[0]; };
/* transkrip YouTube ("Tampilkan transkrip" → salin): baris waktu "0:05" / "1:02:03" lalu teks, atau "0:05 teks" */
function pbParseYT(txt) {
  const L = String(txt || '').replace(/\r\n?/g, '\n').split('\n').map(s => s.trim()).filter(Boolean);
  const re = /^(\d{1,2}:)?\d{1,2}:\d{2}$/; const re2 = /^((?:\d{1,2}:)?\d{1,2}:\d{2})\s+(.+)$/;
  const cues = []; let n = 0;
  for (let i = 0; i < L.length; i++) {
    if (re.test(L[i])) { n++; const s = pbSec(L[i]); const body = []; while (i + 1 < L.length && !re.test(L[i + 1]) && !re2.test(L[i + 1])) body.push(L[++i]); if (body.length) cues.push({ s, raw: body.join(' ') }); }
    else { const m = L[i].match(re2); if (m) { n++; cues.push({ s: pbSec(m[1]), raw: m[2] }); } }
  }
  if (n < 2 || cues.length < 2) return null;
  cues.forEach((c, k) => (c.e = cues[k + 1] ? cues[k + 1].s : c.s + 5));
  return cues;
}
function pbKlipLines(zhTxt, trTxt) {
  const yt = pbParseYT(zhTxt);
  if (yt) {
    const lines = yt.map(c => ({ s: c.s, e: c.e, zh: c.raw.split(/\s+/).filter(x => NT_HAN.test(x)).join(' ').trim(), tr: c.raw.split(/\s+/).filter(x => !NT_HAN.test(x)).join(' ').trim() })).filter(l => l.zh);
    if (MD && lines.length && ntIsSimp(lines.map(l => l.zh).join(''))) lines.forEach(l => (l.zh = ntToTrad(l.zh)));
    if (trTxt && trTxt.trim()) { const T = pbParseYT(trTxt) || ntParse(trTxt).cues; lines.forEach(l => { let best = null, bo = 0; T.forEach(c => { if (c.s == null) return; const o = Math.min(l.e, c.e || c.s + 5) - Math.max(l.s, c.s); if (o > bo) { bo = o; best = c; } }); if (best) l.tr = best.raw.replace(/\n/g, ' '); }); }
    return { lines, kind: 'YouTube' };
  }
  return ntBuildLines(zhTxt, trTxt);
}
function pbKlipForm() {
  openModal(`<div class="q-kind">${ICON('plus')} ${t('Klip & Scene')}</div><h2 style="margin:6px 0 10px">${t('Tambah klip')}</h2>
    <label class="nt-f"><span>${t('Judul')}</span><input id="pbkT" class="inp" maxlength="80" placeholder="${t('mis. Adegan di toserba')}"></label>
    <div class="seg pb-ksrc" role="group"><button class="on" data-a="pbksrc" data-v="yt">YouTube</button><button data-a="pbksrc" data-v="file">${t('Video dari HP')}</button><button data-a="pbksrc" data-v="txt">${t('Teks saja')}</button></div>
    <div id="pbk-yt"><label class="nt-f"><span>${t('Link YouTube')}</span><input id="pbkU" class="inp" inputmode="url" placeholder="https://youtu.be/…"></label>
      <div class="row" style="gap:8px"><label class="nt-f grow"><span>${t('Mulai')} (m:ss)</span><input id="pbkS" class="inp" placeholder="1:05"></label><label class="nt-f grow"><span>${t('Sampai')} (m:ss)</span><input id="pbkE" class="inp" placeholder="1:40"></label></div></div>
    <div id="pbk-file" hidden><label class="nt-f"><span>${t('Pilih video (tetap di HP, tidak diunggah)')}</span><input type="file" id="pbkV" accept="video/*,.mp4,.mov,.m4v,.webm" class="nt-file"></label></div>
    <label class="nt-f"><span>${t('Transkrip Mandarin: tempel dari "Tampilkan transkrip" YouTube, atau .srt / .vtt / teks biasa')}</span><textarea id="pbkZ" class="inp" rows="6" placeholder="0:05&#10;你今天要去哪裡？&#10;0:08&#10;我要去便利商店。"></textarea>
      <input type="file" id="pbkZF" accept=".srt,.vtt,.lrc,.txt,text/plain" class="nt-file"></label>
    <label class="nt-f"><span>${t('Terjemahan (opsional)')}</span><textarea id="pbkR" class="inp" rows="2"></textarea></label>
    <p class="tiny muted">${t('Hanya untuk video yang memang bisa diakses publik; videonya tetap diputar dari YouTube/HP-mu, teks disimpan di HP ini saja.')}</p>
    <div id="pbkP" class="small muted" style="min-height:18px;margin:4px 0 8px"></div>
    <div class="row" style="gap:8px;justify-content:flex-end"><button class="btn sec" data-a="close">${t('Batal')}</button><button class="btn" data-a="pbksave">${ICON('check')} ${t('Simpan')}</button></div>`);
  PB.ksrc = 'yt';
  const rd = (id, to) => { const f = document.getElementById(id); if (f) f.addEventListener('change', () => { const x = f.files && f.files[0]; if (!x) return; if (x.size > 3e6) { toast(t('File terlalu besar.')); return; } const r = new FileReader(); r.onload = () => { const z = document.getElementById(to); if (z) z.value = String(r.result || ''); }; r.readAsText(x); }); };
  rd('pbkZF', 'pbkZ');
  const v = document.getElementById('pbkV'); if (v) v.addEventListener('change', () => { const x = v.files && v.files[0]; if (!x) return; PB.pendingFile = x; const tt = document.getElementById('pbkT'); if (tt && !tt.value) tt.value = x.name.replace(/\.[^.]+$/, '').slice(0, 80); });
  ntDict();   // kamus (pinyin, arti, hanzi sederhana → tradisional) disiapkan sambil mengisi
}
function pbKlipView() {
  const c = pbKlip(PB.klip); if (!c) { PB.view = 'hub'; return vPaket(); }
  if (!MD) { ntDict(() => { if (ROUTE === 'paket' && PB.view === 'klip' && !SES) render(); }); return `<section class="card glass pb-load"><div class="pb-spin"></div><h2>${esc(c.title)}</h2><p class="muted">${t('Menyiapkan kamus…')} ${t('Hanya sekali, setelah itu langsung terbuka.')}</p></section>`; }
  setTimeout(pbKMount, 0);
  const sup = pbS().sup || 'A';
  const blob = c.file && PB.blob[c.id];
  const media = c.yt ? `<div class="nt-vid pb-vid"><div id="pb-yt"></div></div><p class="tiny muted pb-ytn">${t('Video diputar langsung dari YouTube. Subtitle belajar ada di bawah video.')}</p>`
    : c.file ? (blob ? `<div class="pb-vid"><video id="pb-v" playsinline controls preload="metadata" src="${blob}"></video></div>` : `<div class="notice">${ICON('eye')} ${t('Video dari HP tidak disimpan di app. Pilih lagi file')} <b>${esc(c.file.name)}</b>: <input type="file" id="pbkRe" accept="video/*,.mp4,.mov,.m4v,.webm"></div>`) : '';
  return `<section class="card glass pb-phead"><div class="row" style="gap:10px;align-items:center"><button class="ibtn" data-a="pbhub" aria-label="${esc(t('Kembali'))}">${ICON('undo')}</button><div class="grow"><div class="u2-eyebrow">${t('Klip & Scene')}</div><h2 style="margin:0">${esc(c.title)}</h2></div><button class="ibtn" data-a="pbkdel" data-v="${esc(c.id)}" aria-label="${esc(t('Hapus'))}">${ICON('trash')}</button></div></section>
  <section class="card glass">${media}
    <div class="pb-now" id="pb-now">${pbKNow(c, PB.act)}</div>
    <div class="row wrap" style="gap:6px;margin:10px 0"><button class="btn sec small" data-a="pbkrep">${ICON('refresh')} ${t('Ulang baris')}</button><button class="btn sec small ${PB.kopt && PB.kopt.sh ? 'on' : ''}" data-a="pbksh">${ICON('mic')} ${t('Jeda tiap baris')}</button><button class="btn sec small" data-a="pbkrate">${ICON('slow')} <span id="pbkrv">${(PB.krate || 1)}×</span></button>
      <div class="seg pb-sup">${PB_SUP.slice(0, 3).map(([k]) => `<button class="${sup === k ? 'on' : ''}" data-a="pbsup" data-v="${k}">${k}</button>`).join('')}</div></div>
    <div class="pb-tlist sup-${sup}" id="pb-tl">${c.lines.map((l, k) => `<div class="pb-tl" id="pbt${k}" data-a="pbkseek" data-v="${k}"><span class="pb-tt tiny">${pbFmt(l.s)}</span><span class="hz">${esc(l.zh)}</span></div>`).join('')}</div>
  </section>
  <section class="card glass"><h2 class="pb-h" style="margin-top:0">${ICON('puzzle')} ${t('Latihan dari klip ini')}</h2><div class="pb-kexbox">${pbKlipExHTML(c)}</div></section>`;
}
/* baris yang sedang tampil: hanzi + pinyin + arti per kata (tangga bantuan) + terjemahan */
function pbKNow(c, k) {
  const l = c.lines[k] || c.lines[0]; if (!l) return '';
  const sup = pbS().sup || 'A';
  const tk = ntTokens(l.zh);
  return `<div class="pb-nowzh hz">${tk.map((x, j) => x.han ? `<span class="pb-tok${x.wi >= 0 && W[x.wi].l <= 3 ? ' a2' : ''}" data-a="pbtok" data-v="${j}"><span class="pb-tpy">${sup === 'C' ? '' : esc(x.py.join(' '))}</span><span class="pb-thz">${esc(x.w)}</span><span class="pb-tm">${sup === 'A' ? esc(ntMeanShort(x).m) : ''}</span></span>` : `<span class="pb-pn">${esc(x.w)}</span>`).join('')}</div>
    ${l.tr && sup === 'A' ? `<div class="small pb-nowtr">${esc(l.tr)}</div>` : ''}`;
}
function pbKMount() {
  if (ROUTE !== 'paket' || PB.view !== 'klip') return;
  const c = pbKlip(PB.klip); if (!c) return;
  const re = document.getElementById('pbkRe'); if (re && !re.dataset.on) { re.dataset.on = 1; re.addEventListener('change', () => { const x = re.files && re.files[0]; if (!x) return; PB.blob[c.id] = URL.createObjectURL(x.type ? x : new Blob([x], { type: 'video/mp4' })); pbKStop(); render(); }); }
  const v = document.getElementById('pb-v'); if (v && !v.dataset.on) { v.dataset.on = 1; PB.video = v; v.playbackRate = PB.krate || 1; pbKTick(); }
  const host = document.getElementById('pb-yt'); if (!c.yt || !host || PB.yt) return;
  ntYT(() => {
    if (!document.getElementById('pb-yt') || PB.yt) return;
    PB.ytOk = false;
    const pv = { playsinline: 1, rel: 0, modestbranding: 1, cc_load_policy: 0, iv_load_policy: 3 };
    if (c.s != null) pv.start = Math.floor(c.s); if (c.e != null) pv.end = Math.ceil(c.e);
    PB.yt = new YT.Player('pb-yt', { videoId: c.yt, width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', playerVars: pv,
      events: { onReady: () => { PB.ytOk = true; try { PB.yt.setPlaybackRate(PB.krate || 1); } catch (e) {} pbKTick(); },
        onError: ev => { const n = document.querySelector('.pb-ytn'); if (n) n.textContent = (ev && (ev.data === 101 || ev.data === 150)) ? t('Pemilik video ini tidak mengizinkan diputar di app lain. Teks & latihannya tetap bisa dipakai dengan suara app.') : t('Video tidak bisa diputar. Cek link-nya.'); },
        onStateChange: ev => { if (ev.data === 1) pbKTick(); } } });
  });
}
const pbKTime = () => { try { if (PB.yt && PB.ytOk) return PB.yt.getCurrentTime() || 0; if (PB.video) return PB.video.currentTime || 0; } catch (e) {} return 0; };
const pbKPlaying = () => { try { if (PB.yt && PB.ytOk) return PB.yt.getPlayerState() === 1; if (PB.video) return !PB.video.paused; } catch (e) {} return false; };
function pbKSeek(s) { try { if (PB.yt && PB.ytOk) { PB.yt.seekTo(Math.max(0, s), true); PB.yt.playVideo(); } else if (PB.video) { PB.video.currentTime = Math.max(0, s); PB.video.play(); } } catch (e) {} }
function pbKPause() { try { if (PB.yt && PB.ytOk) PB.yt.pauseVideo(); else if (PB.video) PB.video.pause(); } catch (e) {} }
function pbKTick() {
  if (PB.timer) return; let last = Date.now();
  PB.timer = setInterval(() => {
    if (ROUTE !== 'paket' || PB.view !== 'klip' || (!PB.yt && !PB.video)) { clearInterval(PB.timer); PB.timer = 0; return; }
    const c = pbKlip(PB.klip); if (!c) return; const tm = pbKTime(); const L = c.lines;
    if (pbKPlaying()) pbTick((Date.now() - last) / 1000); last = Date.now();
    if (PB.loopK >= 0 && L[PB.loopK] && L[PB.loopK].s != null && (tm >= L[PB.loopK].e - 0.05 || tm < L[PB.loopK].s - 1.5)) { pbKSeek(L[PB.loopK].s); return; }
    let k = -1; for (let i = 0; i < L.length; i++) { if (L[i].s != null && L[i].s <= tm + 0.05) k = i; else if (L[i].s != null) break; }
    if (PB.kopt && PB.kopt.sh && PB.shEnd >= 0 && L[PB.shEnd] && tm >= L[PB.shEnd].e - 0.08) { if (pbKPlaying()) { pbKPause(); toast(t('Giliranmu: ucapkan baris ini, lalu tekan ▶'), 1800, 'pbsh'); } PB.shEnd = -1; }
    if (k !== PB.act && k >= 0) { PB.act = k; if (PB.kopt && PB.kopt.sh) PB.shEnd = k; pbKHi(c, k); }
  }, 120);
}
function pbKHi(c, k) {
  const n = document.getElementById('pb-now'); if (n) n.innerHTML = pbKNow(c, k);
  document.querySelectorAll('.pb-tl.on').forEach(e => e.classList.remove('on'));
  const el = document.getElementById('pbt' + k); if (el) { el.classList.add('on'); try { const box = document.getElementById('pb-tl'); if (box) box.scrollTop = el.offsetTop - box.offsetTop - 40; } catch (e) {} }
}
function pbKStop() {
  clearInterval(PB.timer); PB.timer = 0;
  if (PB.yt) { try { PB.yt.destroy(); } catch (e) {} PB.yt = null; PB.ytOk = false; }
  if (PB.video) { try { PB.video.pause(); } catch (e) {} PB.video = null; }
  PB.loopK = -1; PB.shEnd = -1;
}
/* latihan otomatis dari transkrip: isi kata A2 + susun kalimat pendek */
function pbKlipEx(c) {
  const items = [];
  c.lines.forEach((l, k) => {
    const tk = ntTokens(l.zh).filter(x => x.han && x.wi >= 0 && W[x.wi].l <= 3 && [...x.w].length >= 2);
    if (tk.length) { const x = tk.sort((a, b) => (pbKnown(a.wi) - pbKnown(b.wi)) || (W[b.wi].l - W[a.wi].l))[0]; items.push({ kind: 'cloze', k, f: x.w, wi: x.wi }); }
  });
  const cl = shuffle(items).slice(0, 6).map(it => {
    const pos = (W[it.wi].o || '').split('/')[0];
    const ds = shuffle(A2.filter(w => (w.o || '').split('/')[0] === pos && [...w.w].length === [...it.f].length && w.w !== it.f && !/[()（）]/.test(w.w)).map(w => w.w)).slice(0, 3);
    return Object.assign(it, { opts: shuffle([it.f].concat(ds)) });
  }).filter(it => it.opts.length >= 3);
  const bl = shuffle(c.lines.map((l, k) => ({ l, k })).filter(({ l }) => { const n = pbChunks(l.zh).length; return n >= 3 && n <= 7; })).slice(0, 3).map(({ l, k }) => ({ kind: 'build', k, ch: pbChunks(l.zh) }));
  return cl.concat(bl).map(x => Object.assign(x, { done: 0, ok: null }));
}
function pbKlipExHTML(c) {
  if (!PB.kex || PB.kex.id !== c.id) PB.kex = { id: c.id, items: pbKlipEx(c), i: 0, ok: 0, bad: 0, b: null };
  const E = PB.kex; const it = E.items[E.i];
  if (!E.items.length) return `<p class="small muted">${t('Belum ada kata A2 yang dikenali di transkrip ini.')}</p>`;
  if (!it) return `<p>${t('Benar {a} dari {n}', { a: E.ok, n: E.ok + E.bad })}</p><button class="btn sec" data-a="pbkexagain">${ICON('refresh')} ${t('Latihan baru')}</button>`;
  const l = c.lines[it.k]; const tr = l.tr ? `<div class="small muted">${esc(l.tr)}</div>` : '';
  const head = `<div class="pb-exprog"><span>${E.i + 1} / ${E.items.length}</span><span class="pb-bar"><i style="width:${Math.round(E.i / E.items.length * 100)}%"></i></span></div>`;
  const fb = it.done ? `<div class="fb ${it.ok ? 'ok' : 'bad'}">${it.ok ? t('Benar!') : t('Jawaban benar:') + ` <span class="hz">${esc(it.kind === 'cloze' ? it.f : l.zh)}</span>`}</div><button class="btn pri wide" data-a="pbkexnext">${t('Lanjut')} ${ICON('chevron')}</button>` : '';
  if (it.kind === 'cloze') return `${head}<div class="q-kind">${ICON('puzzle')} ${t('Pilih kartu kata yang hilang')}</div><div class="hz pb-exzh">${l.zh.split(it.f).map(esc).join(`<span class="pb-blank">${it.done ? esc(it.f) : '＿＿'}</span>`)}</div>${tr}
    <div class="pb-cards4">${it.opts.map(o => `<button class="pb-kc${it.done ? (o === it.f ? ' ok' : ' dim') : ''}" data-a="pbkans" data-v="${esc(o)}" ${it.done ? 'disabled' : ''}><span class="hz">${esc(o)}</span></button>`).join('')}</div>${fb}`;
  const B = E.b || (E.b = { pick: [], pool: shuffle(it.ch.map((x, j) => ({ x, j }))) });
  return `${head}<div class="q-kind">${ICON('blocks')} ${t('Susun kalimatnya')}</div>${tr}<button class="btn ghost small" data-a="pbkseek" data-v="${it.k}">${ICON('play')} ${t('Putar baris ini')}</button>
    <div class="pb-bline">${B.pick.map((o, j) => `<button class="chunk set" data-a="pbkbun" data-v="${j}" ${it.done ? 'disabled' : ''}><span class="hz">${esc(o.x)}</span></button>`).join('') || `<span class="tiny muted">${t('Ketuk potongan di bawah sesuai urutan')}</span>`}</div>
    <div class="pb-bpool">${B.pool.map((o, j) => `<button class="chunk${o.used ? ' used' : ''}" data-a="pbkbpick" data-v="${j}" ${o.used || it.done ? 'disabled' : ''}><span class="hz">${esc(o.x)}</span></button>`).join('')}</div>
    ${it.done ? fb : `<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost" data-a="pbkbundo">${ICON('undo')}</button><button class="btn pri grow" data-a="pbkbcheck" ${B.pick.length === it.ch.length ? '' : 'disabled'}>${ICON('check')} ${t('Periksa')}</button></div>`}`;
}
/* kotak latihan klip diperbarui tanpa membangun ulang halaman (video tetap jalan) */
function pbKexRefresh() { const c = pbKlip(PB.klip); const box = document.querySelector('.pb-kexbox'); if (c && box) box.innerHTML = pbKlipExHTML(c); }

/* ---------- jendela kata ---------- */
function pbWordPop(wi) {
  const w = W[wi]; if (!w) return; const c = S.cards[wi];
  const ex = []; (PBD || []).forEach(p => p.lines.forEach(l => { if (ex.length < 2 && l.zh.includes(w.w.replace(/[(（][^)）]*[)）]/g, '')) && p.id !== PB.cur) ex.push(l); }));
  openModal(`<div class="q-kind">${ICON('book')} ${t('Kata')}</div>
    <div class="nt-pop"><div class="hz nt-big">${esc(w.w)}</div><div class="nt-bigpy">${esc(w.p)}</div>
    <div class="nt-m"><b>${esc(wMean(w))}</b> ${lvBadge(w.l, 'sm')} <span class="tiny muted">${esc(posLabel(w.o))}</span></div>
    ${ex.map(l => `<div class="pb-popex"><span class="hz">${esc(l.zh)}</span><br><span class="tiny muted">${esc(l.id)}</span></div>`).join('')}</div>
    <div class="row wrap" style="gap:8px;margin-top:14px"><button class="btn sec" data-a="pbsayw" data-v="${wi}">${ICON('speaker')} ${t('Dengar')}</button>
    ${c ? `<span class="chip on">${ICON('check')} ${esc(t(MASTERY_NAME[mastery(c)]))}</span>` : `<button class="btn" data-a="pbcard" data-v="${wi}">${ICON('plus')} ${t('Simpan ke kartu hafalan')}</button>`}
    <button class="btn sec" data-a="close">${t('Tutup')}</button></div>`);
}

/* ---------- aksi ---------- */
Object.assign(ACT, {
  paket: () => go('paket'),
  pbretry: () => { PB_ERR = false; render(); },
  pbhub: () => { pbStop(); pbKStop(); PB.view = 'hub'; render(); },
  pbtopic: b => { PB.topic = b.dataset.v; render(); },
  pbopen: b => { pbStop(); pbKStop(); const p = pbPack(b.dataset.v); if (!p) return; PB.view = 'pack'; PB.cur = p.id; PB.ex = null; PB.rq = null; PB.gist = null; const st = pbS(); PB.step = st.done[p.id] ? 0 : Math.min(st.step[p.id] || 0, 4); render(); try { window.scrollTo(0, 0); } catch (e) {} },
  pbstep: b => pbGo(+b.dataset.v),
  pbgo: b => {
    const to = +b.dataset.v; const p = pbPack(PB.cur);
    if (p && to === 1) { pbTargets(p).forEach(({ wi }) => { if (!S.cards[wi]) { introduce(wi); dayRec().new++; } }); checkQuests(); save(); toast(t('{n} kata masuk kartu hafalan', { n: p.targets.length })); }
    pbGo(to);
  },
  pbsayw: b => { const w = W[+b.dataset.v]; if (w) { FX.ensure(); pbStop(); pbSay(w.w.replace(/[(（][^)）]*[)）]/g, '')); } },
  pblisten: b => {
    const p = pbPack(PB.cur); if (!p) return; const r = +b.dataset.v || 1;
    pbPlaySeq(p, 0, { rate: r, onLine: k => { document.querySelectorAll('.pb-av.on').forEach(e => e.classList.remove('on')); const a = document.getElementById('pbav' + p.lines[k].sp); if (a) a.classList.add('on'); }, onEnd: () => document.querySelectorAll('.pb-av.on').forEach(e => e.classList.remove('on')) });
  },
  pbgist: b => { const g = PB.gist; const p = pbPack(PB.cur); if (!g || !p || g.ans >= 0) return; g.ans = +b.dataset.v; const ok = g.opts[g.ans] === p.place.id; FX.play(ok ? 'ok' : 'bad'); try { recAnswer('lmean', ok, 0); } catch (e) {} render(); },
  pbplay: b => {
    const p = pbPack(PB.cur); if (!p) return; const m = b.dataset.v;
    const hi = k => { document.querySelectorAll('.pb-ln.on').forEach(e => e.classList.remove('on')); const el = document.getElementById('pbl' + k); if (el) { el.classList.add('on'); try { el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {} } };
    pbPlaySeq(p, 0, { rate: m === 'slow' ? 0.75 : 1, shadow: m === 'shadow', onLine: hi, onEnd: () => document.querySelectorAll('.pb-ln.on').forEach(e => e.classList.remove('on')) });
    if (m === 'shadow') toast(t('Setelah tiap baris ada jeda: tirukan dengan suara keras.'), 2600);
  },
  pbstop: () => pbStop(),
  pbline: b => { const p = pbPack(PB.cur); if (!p) return; const k = +b.dataset.v; pbStop(); const el = document.getElementById('pbl' + k); if (el) el.classList.add('on'); FX.ensure(); pbSayLine(p, k, { rate: +b.dataset.r || 1, onend: () => { if (el) el.classList.remove('on'); } }); },
  pbsup: b => { pbS().sup = b.dataset.v; save(); if (PB.view === 'klip') { const c = pbKlip(PB.klip); const n = document.getElementById('pb-now'); if (c && n) n.innerHTML = pbKNow(c, PB.act); document.querySelectorAll('.pb-sup button').forEach(x => x.classList.toggle('on', x.dataset.v === b.dataset.v)); return; } pbStop(); render(); },
  pbpeek: b => { const ln = b.closest('.pb-ln'); if (ln) ln.classList.toggle('peek'); },
  pbgram: b => { const p = pbPack(PB.cur); const g = p && p.grammar[+b.dataset.v]; if (!g) return; openModal(`<div class="q-kind">${ICON('grammar')} ${t('Tata bahasa')}</div><h2 class="hz" style="margin:6px 0">${esc(g.form)}</h2><p>${esc(g.id)}</p><div class="pb-gex"><span class="hz">${esc(p.lines[g.line].zh)}</span><br><span class="small muted">${esc(p.lines[g.line].id)}</span></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn sec" data-a="close">${t('Tutup')}</button></div>`); },
  pbgramfull: b => { pbStop(); try { if (typeof GVS !== 'undefined') { GVS.open = b.dataset.v; GVS.tag = ''; } } catch (e) {} go('grammar'); },
  pbword: (b, ev) => { if (ev) ev.stopPropagation(); pbWordPop(+b.dataset.v); },
  pbcard: b => { const i = +b.dataset.v; if (!W[i]) return; introduce(i); save(); toast(t('Masuk kartu hafalan ✓ Akan muncul di review.')); closeModal(); },
  pbans: b => {
    const p = pbPack(PB.cur); const E = PB.ex; const it = E && E.items[E.i]; if (!p || !it || it.done) return;
    const v = b.dataset.v; pbScore(p, it, it.kind === 'cloze' ? v === it.f : v === it.a); render();
    if (it.kind === 'reply' && it.ok) setTimeout(() => pbSayLine(p, it.k + 1), 200);
  },
  pbexnext: () => { const E = PB.ex; if (!E) return; E.i++; E.b = null; PB.t0 = Date.now(); render(); const p = pbPack(PB.cur); const it = E.items[E.i]; if (p && it && it.kind === 'hear') setTimeout(() => pbSayLine(p, it.k), 350); },
  pbexagain: () => { PB.ex = null; PB.t0 = Date.now(); render(); },
  pbbpick: b => { const B = PB.ex && PB.ex.b; if (!B) return; const o = B.pool[+b.dataset.v]; if (!o || o.used) return; o.used = 1; B.pick.push(o); B.bad = -1; render(); },
  pbbun: b => { const B = PB.ex && PB.ex.b; if (!B) return; const o = B.pick.splice(+b.dataset.v, 1)[0]; if (o) o.used = 0; render(); },
  pbbundo: () => { const B = PB.ex && PB.ex.b; if (!B || !B.pick.length) return; B.pick.pop().used = 0; render(); },
  pbbcheck: () => {
    const p = pbPack(PB.cur); const E = PB.ex; const it = E && E.items[E.i]; const B = E && E.b; if (!p || !it || !B) return;
    const got = B.pick.map(o => o.x).join(''); const ok = got === it.ch.join('');
    if (!ok && !B.tried) {   // satu kesempatan lagi: tandai potongan pertama yang salah tempat
      B.tried = 1; let j = 0; while (j < B.pick.length && B.pick[j].x === it.ch[j]) j++; B.bad = j; FX.play('bad'); toast(t('Hampir! Potongan bertanda merah belum di tempatnya.'), 2200); render(); return;
    }
    pbScore(p, it, ok); render(); if (ok) pbSayLine(p, it.k);
  },
  pbrpy: b => { pbS().rpy = +b.dataset.v; save(); render(); },
  pbrsay: b => { const p = pbPack(PB.cur); if (!p) return; const j = +b.dataset.v; const z = pbSents(p.read.zh)[j]; pbStop(); const el = document.getElementById('pbr' + j); if (el) el.classList.add('on'); pbSay(z, { onend: () => el && el.classList.remove('on') }); },
  pbrtr: b => { const el = document.getElementById('pbr' + b.dataset.v); const tr = el && el.querySelector('.pb-rtr'); if (tr) tr.hidden = !tr.hidden; },
  pbrtrall: () => { const a = [...document.querySelectorAll('.pb-rtr')]; const show = a.some(x => x.hidden); a.forEach(x => (x.hidden = !show)); },
  pbrall: () => {
    const p = pbPack(PB.cur); if (!p) return; const zs = pbSents(p.read.zh); pbStop(); const run = PB.run; let j = 0;
    const nx = () => { if (run !== PB.run) return; document.querySelectorAll('.pb-rs.on').forEach(e => e.classList.remove('on')); if (j >= zs.length) return; const el = document.getElementById('pbr' + j); if (el) el.classList.add('on'); const z = zs[j++]; pbSay(z, { onend: () => setTimeout(nx, 300) }); };
    FX.ensure(); nx();
  },
  pbrq: b => {
    const p = pbPack(PB.cur); if (!p) return; const [j, i] = b.dataset.v.split(':').map(Number); const R = PB.rq; if (!R || R.a[j] != null) return;
    R.a[j] = i; const ok = i === p.q[j].a; FX.play(ok ? 'ok' : 'bad'); try { recAnswer('lq', ok, 0); } catch (e) {} const d = dayRec(); d[ok ? 'ok' : 'bad']++; d.story = (d.story || 0) + (Object.keys(R.a).length === p.q.length ? 1 : 0); if (ok) addXP(3); checkQuests(); save(); render();
  },
  /* klip */
  pbkadd: () => pbKlipForm(),
  pbksrc: b => { PB.ksrc = b.dataset.v; document.querySelectorAll('.pb-ksrc button').forEach(x => x.classList.toggle('on', x.dataset.v === PB.ksrc)); const a = document.getElementById('pbk-yt'), f = document.getElementById('pbk-file'); if (a) a.hidden = PB.ksrc !== 'yt'; if (f) f.hidden = PB.ksrc !== 'file'; },
  pbksave: () => {
    const g = id => (document.getElementById(id) || {}).value || ''; const out = document.getElementById('pbkP');
    const fail = m => { if (out) out.innerHTML = `<span class="pb-err">${esc(m)}</span>`; };
    const go2 = () => {
      const R = pbKlipLines(g('pbkZ'), g('pbkR')); const lines = R.lines.slice(0, 600);
      if (!lines.length) return fail(t('Belum ada baris Mandarin yang terbaca.'));
      const c = { id: 'k' + Date.now().toString(36), title: (g('pbkT').trim() || lines[0].zh).slice(0, 80), lines, at: Date.now() };
      if (PB.ksrc === 'yt') {
        const id = ntYtId(g('pbkU')); if (!id) return fail(t('Link YouTube tidak dikenali. Contoh: https://youtu.be/xxxxxxxxxxx'));
        c.yt = id; const s = pbSec(g('pbkS')), e = pbSec(g('pbkE'));
        if (s != null) c.s = s; if (e != null) c.e = e;
        if (c.s != null && c.e != null && c.e <= c.s) return fail(t('Detik selesai harus sesudah detik mulai.'));
        if (c.s != null || c.e != null) { const lo = c.s || 0, hi = c.e == null ? 1e9 : c.e; const inn = c.lines.filter(l => l.s == null || (l.e > lo && l.s < hi)); if (inn.length) c.lines = inn; }
      } else if (PB.ksrc === 'file') {
        const f = PB.pendingFile; if (!f) return fail(t('Pilih file videonya dulu.'));
        c.file = { name: f.name, size: f.size }; PB.blob[c.id] = URL.createObjectURL(f.type ? f : new Blob([f], { type: 'video/mp4' })); PB.pendingFile = null;
      }
      if (c.lines.some(l => l.s == null) && (c.yt || c.file)) { c.lines.forEach((l, k) => { if (l.s == null) { l.s = (c.s || 0) + k * 4; l.e = l.s + 4; } }); toast(t('Transkrip tanpa waktu: baris dibagi rata tiap 4 detik. Untuk waktu tepat, tempel transkrip YouTube atau .srt.'), 4200); }
      const a = pbKlips(); a.unshift(c); if (!pbKlipSave(a.slice(0, 60))) return;
      closeModal(); PB.view = 'klip'; PB.klip = c.id; PB.act = 0; PB.kex = null; render();
    };
    if (!MD) { if (out) out.textContent = t('Menyiapkan kamus…'); ntDict(go2); } else go2();
  },
  pbkopen: b => { pbStop(); pbKStop(); PB.view = 'klip'; PB.klip = b.dataset.v; PB.act = 0; PB.kex = null; render(); try { window.scrollTo(0, 0); } catch (e) {} },
  pbkdel: b => { openModal(`<h2 style="margin-top:0">${t('Hapus klip ini?')}</h2><p class="small muted">${t('Transkrip dan latihannya akan hilang dari HP ini.')}</p><div class="row" style="gap:8px;justify-content:flex-end"><button class="btn sec" data-a="close">${t('Batal')}</button><button class="btn" data-a="pbkdelok" data-v="${esc(b.dataset.v)}">${t('Hapus')}</button></div>`); },
  pbkdelok: b => { pbKlipSave(pbKlips().filter(c => c.id !== b.dataset.v)); closeModal(); pbKStop(); PB.view = 'hub'; render(); },
  pbkseek: b => { const c = pbKlip(PB.klip); const k = +b.dataset.v; const l = c && c.lines[k]; if (!l) return; PB.act = k; pbKHi(c, k); if ((PB.yt && PB.ytOk) || PB.video) { if (PB.kopt && PB.kopt.sh) PB.shEnd = k; pbKSeek(l.s); } else { pbStop(); pbSay(l.zh); } },
  pbkrep: () => { const c = pbKlip(PB.klip); if (!c) return; PB.loopK = PB.loopK >= 0 ? -1 : Math.max(0, PB.act); toast(PB.loopK >= 0 ? t('Baris ini diulang terus. Ketuk lagi untuk berhenti.') : t('Ulang baris mati.'), 2000); },
  pbksh: b => { PB.kopt = PB.kopt || {}; PB.kopt.sh = !PB.kopt.sh; b.classList.toggle('on', PB.kopt.sh); if (PB.kopt.sh) toast(t('Video berhenti di akhir setiap baris supaya kamu bisa menirukan.'), 2400); },
  pbkrate: () => { const R = [1, 0.75, 0.5]; PB.krate = R[(R.indexOf(PB.krate || 1) + 1) % R.length]; try { if (PB.yt && PB.ytOk) PB.yt.setPlaybackRate(PB.krate); if (PB.video) PB.video.playbackRate = PB.krate; } catch (e) {} const v = document.getElementById('pbkrv'); if (v) v.textContent = PB.krate + '×'; },
  pbtok: b => { const c = pbKlip(PB.klip); const l = c && c.lines[PB.act >= 0 ? PB.act : 0]; if (!l) return; const x = ntTokens(l.zh)[+b.dataset.v]; if (!x) return; if (pbKPlaying()) pbKPause(); if (x.wi >= 0) pbWordPop(x.wi); else openModal(`<div class="nt-pop"><div class="hz nt-big">${esc(x.w)}</div><div class="nt-bigpy">${esc(x.py.join(' '))}</div><div class="nt-m en">${esc(x.en || t('Kata ini belum ada di kamus.'))}</div></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn sec" data-a="close">${t('Tutup')}</button></div>`); },
  pbkans: b => { const c = pbKlip(PB.klip); const E = PB.kex; const it = E && E.items[E.i]; if (!c || !it || it.done) return; const ok = b.dataset.v === it.f; it.done = 1; it.ok = ok; ok ? E.ok++ : E.bad++; try { recAnswer('cloze', ok, 0); } catch (e) {} if (it.wi >= 0) { if (!S.cards[it.wi]) introduce(it.wi); grade(it.wi, ok); } const d = dayRec(); d[ok ? 'ok' : 'bad']++; d.sent = (d.sent || 0) + 1; if (ok) addXP(4); FX.play(ok ? 'ok' : 'bad'); checkQuests(); save(); pbKexRefresh(); },
  pbkexnext: () => { const E = PB.kex; if (!E) return; E.i++; E.b = null; pbKexRefresh(); },
  pbkexagain: () => { PB.kex = null; pbKexRefresh(); },
  pbkbpick: b => { const B = PB.kex && PB.kex.b; if (!B) return; const o = B.pool[+b.dataset.v]; if (!o || o.used) return; o.used = 1; B.pick.push(o); pbKexRefresh(); },
  pbkbun: b => { const B = PB.kex && PB.kex.b; if (!B) return; const o = B.pick.splice(+b.dataset.v, 1)[0]; if (o) o.used = 0; pbKexRefresh(); },
  pbkbundo: () => { const B = PB.kex && PB.kex.b; if (!B || !B.pick.length) return; B.pick.pop().used = 0; pbKexRefresh(); },
  pbkbcheck: () => { const E = PB.kex; const it = E && E.items[E.i]; const B = E && E.b; if (!it || !B) return; const ok = B.pick.map(o => o.x).join('') === it.ch.join(''); it.done = 1; it.ok = ok; ok ? E.ok++ : E.bad++; try { recAnswer('build', ok, 0); } catch (e) {} const d = dayRec(); d.sent = (d.sent || 0) + 1; if (ok) addXP(6); FX.play(ok ? 'ok' : 'bad'); checkQuests(); save(); pbKexRefresh(); }
});

/* render: hentikan suara/video saat pindah halaman; jangan bangun ulang halaman klip yang videonya sedang terpasang */
const pbRenderBase = render;
render = function () {
  const here = (location.hash.slice(1) || 'home') === 'paket';
  if (!here) { if (PB.run && (PB.au || PB.playing >= 0)) pbStop(); if (PB.yt || PB.video) pbKStop(); }
  if (here && PB.view === 'klip' && (PB.yt || PB.video) && document.getElementById('pb-now')) return;
  return pbRenderBase.apply(this, arguments);
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { pbStop(); } });

/* beranda: kartu masuk Paket Harian */
const pbHomeBase = vHome;
vHome = function () {
  const h = pbHomeBase.apply(this, arguments);
  try {
    const card = `<section class="card glass pb-entry" data-a="paket" role="button" tabindex="0">${TILE('layers', 'lg tint c3')}<div class="grow"><div class="u2-eyebrow">${t('Baru')} · ${t('Mode imersi')}</div><b>${t('Paket Harian')}</b><div class="small muted">${t('Adegan sehari-hari: dengar, tonton, baca, lalu isi kata & susun kalimat.')}</div></div>${ICON('chevron')}</section>`;
    return lgInsertAfter(h, 2, card);
  } catch (e) { return h; }
};

XVIEWS.paket = vPaket;
if (!ROUTES.some(r => r[0] === 'paket')) { const k = ROUTES.findIndex(r => r[0] === 'nonton'); ROUTES.splice(k >= 0 ? k : 2, 0, ['paket', 'layers', 'Paket Harian']); }
Object.assign(TAB_SHORT, { paket: 'Paket' });
Object.assign(ROUTE_DESC, { paket: 'Adegan, bacaan & klip: kata sehari-hari sampai A2' });
Object.assign(ROUTE_COLOR, { paket: 'c3' });
(function () { const g = U2_GROUPS.find(x => x[0] === 'Belajar'); if (g && !g[1].includes('paket')) g[1].splice(Math.min(1, g[1].length), 0, 'paket'); })();

Object.assign(I18N, {
  'Paket Harian': ['Daily Packs', 'Pang-araw-araw na Pakete'], 'Mode imersi': ['Immersion mode', 'Immersion mode'], 'Klip & Scene': ['Clips & Scenes', 'Mga Clip at Eksena'],
  'Kata': ['Words', 'Salita'], 'Adegan': ['Scene', 'Eksena'], 'Latihan': ['Practice', 'Pagsasanay'], 'Baca': ['Read', 'Basa'], 'Selesai': ['Done', 'Tapos'],
  'Hanzi + pinyin + arti': ['Hanzi + pinyin + meaning', 'Hanzi + pinyin + kahulugan'], 'Hanzi + pinyin': ['Hanzi + pinyin', 'Hanzi + pinyin'], 'Hanzi saja': ['Hanzi only', 'Hanzi lang'], 'Suara saja': ['Audio only', 'Tunog lang'],
  'kata A2 dikenal': ['A2 words known', 'A2 na salitang alam'], 'paket selesai': ['packs done', 'paketeng tapos'], 'menit input hari ini': ['input minutes today', 'minuto ng input ngayon'],
  'Disarankan berikutnya': ['Recommended next', 'Susunod na mungkahi'], 'Lanjutkan': ['Continue', 'Ituloy'], 'kata sudah dikenal': ['words already known', 'salitang alam na'],
  'Tambah klip': ['Add clip', 'Magdagdag ng clip'], 'Semua paket': ['All packs', 'Lahat ng pakete'], 'Semua': ['All', 'Lahat'], 'kata baru': ['new words', 'bagong salita'], 'dikenal': ['known', 'alam'],
  'Kata baru di adegan ini': ['New words in this scene', 'Bagong salita sa eksenang ito'], 'Masukkan ke kartu hafalan & lanjut': ['Add to flashcards & continue', 'Idagdag sa flashcards at ituloy'],
  'Dengar dulu, tanpa teks': ['Listen first, without text', 'Makinig muna, walang teksto'], 'Putar': ['Play', 'I-play'], 'Pertanyaan': ['Question', 'Tanong'],
  'Percakapan ini terjadi di mana?': ['Where does this conversation take place?', 'Saan nangyayari ang usapang ito?'], 'Tepat!': ['Correct!', 'Tama!'], 'Belum tepat.': ['Not quite.', 'Hindi pa.'],
  'Lihat adegannya': ['See the scene', 'Tingnan ang eksena'], 'Putar semua': ['Play all', 'I-play lahat'], 'Shadowing': ['Shadowing', 'Shadowing'], 'Berhenti': ['Stop', 'Ihinto'],
  'Tata bahasa di adegan ini': ['Grammar in this scene', 'Gramatika sa eksena'], 'Pelajari pola lengkap': ['Study the full pattern', 'Pag-aralan ang buong pattern'],
  'Pilih kartu kata yang hilang': ['Pick the missing word card', 'Piliin ang nawawalang salita'], 'Susun kalimatnya': ['Build the sentence', 'Buuin ang pangungusap'],
  'Pilih kartu kalimat balasan yang tepat': ['Pick the right reply card', 'Piliin ang tamang sagot'], 'Dengar, lalu pilih kartu kalimatnya': ['Listen, then pick the sentence card', 'Makinig at piliin ang pangungusap'],
  'Benar!': ['Correct!', 'Tama!'], 'Jawaban benar:': ['Correct answer:', 'Tamang sagot:'], 'Lanjut': ['Next', 'Susunod'], 'Periksa': ['Check', 'Suriin'], 'Hapus': ['Delete', 'Burahin'],
  'Latihan selesai!': ['Practice done!', 'Tapos ang pagsasanay!'], 'Ulangi latihan': ['Repeat practice', 'Ulitin'], 'Lanjut ke bacaan': ['Continue to reading', 'Tumuloy sa pagbasa'],
  'Bacaan': ['Reading', 'Pagbasa'], 'Pinyin kata baru': ['Pinyin for new words', 'Pinyin sa bagong salita'], 'Semua pinyin': ['All pinyin', 'Lahat ng pinyin'], 'Tanpa pinyin': ['No pinyin', 'Walang pinyin'],
  'Dengarkan bacaan': ['Listen to the reading', 'Pakinggan ang pagbasa'], 'Arti semua': ['All meanings', 'Lahat ng kahulugan'], 'Cek pemahaman': ['Comprehension check', 'Pagsusuri ng pag-unawa'],
  'Selesaikan paket': ['Finish pack', 'Tapusin ang pakete'], 'Paket selesai!': ['Pack complete!', 'Tapos ang pakete!'], 'Paket berikutnya': ['Next pack', 'Susunod na pakete'],
  'Ulang baris': ['Loop line', 'Ulitin ang linya'], 'Jeda tiap baris': ['Pause each line', 'Huminto bawat linya'], 'Latihan dari klip ini': ['Practice from this clip', 'Pagsasanay mula sa clip'],
  'Video dari HP': ['Video from phone', 'Video mula sa phone'], 'Teks saja': ['Text only', 'Teksto lang'], 'Mulai': ['Start', 'Simula'], 'Sampai': ['Until', 'Hanggang'],
  'Tata bahasa': ['Grammar', 'Gramatika'], 'Pelan': ['Slow', 'Mabagal'], 'Bantuan': ['Support', 'Tulong'], 'baru': ['new', 'bago'], 'Baru': ['New', 'Bago'],
  'Menyiapkan paket dialog…': ['Preparing dialogue packs…', 'Inihahanda ang mga pakete…'], 'Paket belum bisa dimuat': ['Packs could not load', 'Hindi ma-load ang mga pakete'],
  'Adegan sehari-hari: dengar, tonton, baca, lalu isi kata & susun kalimat.': ['Everyday scenes: listen, watch, read, then fill words & build sentences.', 'Mga eksena: makinig, manood, magbasa, magsanay.']
});
Object.assign(I18N_VI, { 'Paket Harian': 'Gói học hằng ngày', 'Klip & Scene': 'Clip & Cảnh', 'Kata': 'Từ', 'Adegan': 'Cảnh', 'Latihan': 'Luyện tập', 'Baca': 'Đọc', 'Selesai': 'Xong', 'Putar semua': 'Phát tất cả', 'Lanjut': 'Tiếp', 'Periksa': 'Kiểm tra', 'Benar!': 'Đúng!' });

/* V2.0: baris boot dipindah ke modul terakhir (dulu di 111) supaya pada index.html lama dari cache
   semua modul sudah terdefinisi sebelum boot. Normalnya peak.js yang memanggil boot(). */
if (!window.XB_DEFER_BOOT) boot();
