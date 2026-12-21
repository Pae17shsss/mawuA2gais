/* ========== V2.1 kerja.js — ROLEPLAY KERJA: Mandarin untuk tempat kerja di Taiwan ==========
   5 tempat kerja (data: 113-data-kerja.js). Alur tiap tempat: Kata (arti tiap hanzi) → Percakapan (role-play,
   memakai mesin Percakapan 105) → Cerita (latihan membaca hanzi) → Kuis (sesi pilihan ganda + susun kalimat).
   Kosakata kerja TIDAK ditambahkan ke W (indeks kata = kunci progres); progres disimpan di S.kerja[k]:
   { v: tgl buka kata, st: tgl baca cerita, q: skor kuis terbaik, qd: tgl lulus, w: { hanzi: [benar, salah] } }.
   Nama global berawalan kj / KJ_. */
const KJ_UI = { k: null, tab: 'kata', py: 1, tr: 0 };
const kjOf = k => KJ.find(p => p.k === k);
const kjW = r => ({ zh: r[0], py: r[1], pos: r[2], id: r[3], en: r[4] });
const kjMean = w => (meanLang() === 'id' || !w.en ? w.id : w.en);
function kjS(k) { const x = S.kerja || (S.kerja = {}); const r = x[k] || (x[k] = {}); if (!r.w) r.w = {}; return r; }
const kjKnown = (r, zh) => { const s = r.w[zh]; return !!s && s[0] > 0 && s[0] >= s[1]; };
const kjConvs = p => p.conv.map(id => KJ_CONV.find(d => d.id === id)).filter(Boolean);
function kjStat(p) {
  const r = kjS(p.k); const V = p.vocab.map(kjW);
  const kn = V.filter(w => kjKnown(r, w.zh)).length; const dl = kjConvs(p).filter(d => cvDone(d.id)).length;
  const steps = [!!r.v, dl >= p.conv.length, !!r.st, (r.q || 0) >= 70];
  return { r, V, kn, dl, steps, pct: Math.round((kn / V.length * 40) + (dl / p.conv.length * 30) + (r.st ? 10 : 0) + Math.min(r.q || 0, 100) * 0.2) };
}

/* ikon tempat kerja (garis, currentColor — gaya sama dengan ICON_PATHS lain) */
Object.assign(ICON_PATHS, {
  briefcase: '<rect x="3" y="7.2" width="18" height="12.6" rx="2"/><path d="M8.6 7.2V5.4A1.6 1.6 0 0 1 10.2 3.8h3.6a1.6 1.6 0 0 1 1.6 1.6v1.8"/><path d="M3 12.4h18M10.4 12.4v1.8h3.2v-1.8"/>',
  bowl: '<path d="M3.4 11.2h17.2a8.6 8.6 0 0 1-17.2 0z"/><path d="M8 20.4h8"/><path d="M14.6 3.6 9.4 11.2M19.2 4.6l-6.4 6.6"/>',
  pot: '<path d="M4.4 10.4h15.2v5.2a4 4 0 0 1-4 4H8.4a4 4 0 0 1-4-4z"/><path d="M2.4 11.6h2M19.6 11.6h2M12 10.4v9.2"/><path d="M8.6 7.6c0-1.4 1-1.4 1-2.8M13.4 7.6c0-1.4 1-1.4 1-2.8"/>',
  chef: '<path d="M7 13.6V20h10v-6.4"/><path d="M7 13.6a3.6 3.6 0 0 1-.6-7.1A4.4 4.4 0 0 1 12 3.6a4.4 4.4 0 0 1 5.6 2.9 3.6 3.6 0 0 1-.6 7.1z"/><path d="M7 16.8h10"/>',
  cart: '<path d="M2.6 4h2.6l2.4 11h10.6l2-7.8H6.4"/><circle cx="9.4" cy="19" r="1.4"/><circle cx="16.6" cy="19" r="1.4"/>',
  factory: '<path d="M3 20.4V10l5.4 3.4V10l5.4 3.4V6.6h4.6l1 13.8z"/><path d="M7 17h2M11.6 17h2"/><path d="M15.4 6.6V3.6h2.2v3"/>'
});

/* ranah percakapan per tempat → dipakai vConvPage / b1TagChip / cvCard */
KJ.forEach(p => {
  B1_DOM['kj_' + p.k] = { w: 'kj', ic: p.ic, c: p.c, name: p.name, long: p.role };
  B1_TAGNAME['kj_' + p.k] = p.name;
});

/* ---------- tampilan ---------- */
function vKerja() {
  const p = KJ_UI.k && kjOf(KJ_UI.k); if (p) return kjPlace(p);
  KJ_UI.k = null;
  const cards = KJ.map(p => {
    const s = kjStat(p);
    return `<button class="kj-card" data-a="kjopen" data-v="${p.k}" style="--tc:var(--${p.c})">
      <span class="kj-ch">${TILE(p.ic, 'lg tint ' + p.c)}<span class="kj-ct"><b>${t(p.name)}</b><span class="hz">${esc(p.zh)}</span><span class="small muted">${esc(p.role)}</span></span></span>
      <span class="small kj-cd">${esc(t(p.desc))}</span>
      <span class="kj-steps">${['Kata', 'Percakapan', 'Cerita', 'Kuis'].map((n, j) => `<span class="kj-st ${s.steps[j] ? 'on' : ''}">${ICON(s.steps[j] ? 'check' : KJ_TABS[j][1])} ${t(n)}</span>`).join('')}</span>
      <span class="kj-cm"><span class="small muted">${t('{a}/{b} kata dikuasai', { a: s.kn, b: s.V.length })}</span><span class="bar"><i style="width:${s.pct}%"></i></span></span></button>`;
  }).join('');
  return `<section class="card glass kj-hero"><div class="row" style="gap:14px;align-items:flex-start">${TILE('briefcase', 'lg tint c3')}<div class="grow" style="min-width:0">
      <h1 style="margin:0">${t('Roleplay Kerja')} <span class="hz muted" style="font-weight:500">職場中文</span></h1>
      <p class="muted small" style="margin:6px 0 0">${t('Pilih tempat kerjamu. Kenali katanya lewat arti tiap hanzi, mainkan percakapannya, baca ceritanya, lalu uji dengan kuis.')}</p></div></div></section>
    <div class="kj-grid">${cards}</div>`;
}
const KJ_TABS = [['kata', 'cards', 'Kata'], ['conv', 'chat', 'Percakapan'], ['cerita', 'book', 'Cerita'], ['kuis', 'target', 'Kuis']];
function kjPlace(p) {
  const s = kjStat(p); const tab = KJ_TABS.some(x => x[0] === KJ_UI.tab) ? KJ_UI.tab : 'kata';
  if (tab === 'kata' && !s.r.v) { s.r.v = todayKey(); save(); }
  const body = tab === 'conv' ? kjTabConv(p) : tab === 'cerita' ? kjTabStory(p, s) : tab === 'kuis' ? kjTabQuiz(p, s) : kjTabWords(p, s);
  return `<section class="card glass kj-head" style="--tc:var(--${p.c})">
      <div class="row" style="gap:8px;align-items:center"><button class="btn ghost small" data-a="kjback">‹ ${t('Roleplay Kerja')}</button><span class="grow"></span><span class="chip">${s.pct}%</span></div>
      <div class="row" style="gap:12px;align-items:center;margin-top:8px">${TILE(p.ic, 'lg tint ' + p.c)}<div class="grow" style="min-width:0"><h1 style="margin:0"><span class="hz">${esc(p.zh)}</span> · ${t(p.name)}</h1><span class="small muted">${esc(p.role)}</span></div></div>
      <div class="kj-tabs" role="tablist">${KJ_TABS.map(([id, ic, n], j) => `<button class="kj-tab ${tab === id ? 'on' : ''} ${s.steps[j] ? 'done' : ''}" role="tab" aria-selected="${tab === id}" data-a="kjtab" data-v="${id}"><span class="kj-tn">${s.steps[j] ? ICON('check') : j + 1}</span>${t(n)}</button>`).join('')}</div></section>
    ${body}`;
}

/* 1 · Kata: hanzi + pinyin + arti, dipecah per karakter (arti sesuai konteks dari KJ_GLOSS, cadangan kamus umum) */
const kjCharMean = (zh, j) => { const g = KJ_GLOSS[zh]; const a = g ? g.split('|') : []; return a[j] || charMean([...zh][j], 'id') || ''; };
function kjChars(w) {
  const cs = [...w.zh]; const ys = w.py.split(/\s+/);
  return cs.map((c, j) => { const m = kjCharMean(w.zh, j); return `<span class="kj-cc"><b class="hz">${esc(c)}</b><span class="py t${toneOfPy(ys[j] || '')}">${esc(ys[j] || '')}</span><span class="small">${esc(m || '—')}</span></span>`; }).join('<span class="kj-plus">+</span>');
}
function kjTabWords(p, s) {
  const inW = s.V.map(w => pbWi(w.zh)).filter(i => i >= 0); const fresh = inW.filter(i => !S.cards[i]).length;
  return `<section class="card glass"><div class="row wrap kj-hd" style="gap:8px;align-items:center"><div class="grow" style="min-width:0"><h2 style="margin:0">${t('Kosakata kerja')}</h2>
      <span class="small muted">${t('Ketuk kata untuk mendengar. Perhatikan arti tiap hanzi: dari situ arti katanya terbentuk.')}</span></div>
      ${fresh ? `<button class="btn sec small" data-a="kjcards" data-v="${p.k}">${ICON('plus')} ${t('Masukkan {n} kata ke kartu hafalan', { n: fresh })}</button>` : ''}</div>
    <div class="kj-words">${s.V.map(w => `<div class="kj-w ${kjKnown(s.r, w.zh) ? 'known' : ''}">
      <button class="kj-wh" data-cx="say" data-v="${esc(w.zh)}" aria-label="${t('Putar suara')}"><span class="hz">${esc(w.zh)}</span><span class="py">${esc(w.py)}</span>${ICON('speaker')}</button>
      <div class="kj-wm"><b>${esc(kjMean(w))}</b><span class="small muted">${esc(posLabel(w.pos) || w.pos)}</span></div>
      <div class="kj-cs">${kjChars(w)}</div></div>`).join('')}</div>
    <div class="pb-foot"><button class="btn pri big wide" data-a="kjtab" data-v="conv">${t('Lanjut ke percakapan')} ›</button></div></section>`;
}
/* 2 · Percakapan: kartu skenario Percakapan (baca → shadowing → role-play → kuis) */
function kjTabConv(p) {
  return `<section class="card glass"><h2 style="margin:0 0 4px">${t('Percakapan kerja')}</h2>
    <p class="small muted" style="margin:0 0 10px">${t('Dengarkan dulu, tirukan (shadowing), lalu mainkan peranmu sendiri. Skenario selesai bila kuisnya ≥ 70%.')}</p>
    <div class="cv-grid">${kjConvs(p).map(cvCard).join('')}</div>
    <div class="pb-foot"><button class="btn pri big wide" data-a="kjtab" data-v="cerita">${t('Lanjut ke cerita')} ›</button></div></section>`;
}
/* 3 · Cerita: latihan membaca hanzi, pinyin & arti bisa disembunyikan */
function kjTabStory(p, s) {
  const st = p.story; const V = s.V;
  const lines = st.lines.map((x, k) => {
    const ws = V.filter(w => x.zh.includes(w.zh));
    return `<div class="kj-sl"><button class="kj-sz" data-cx="say" data-v="${esc(x.zh)}">${b1Line(x.zh, x.py, { py: !!KJ_UI.py })}</button>
      ${ws.length ? `<div class="kj-sw">${ws.map(w => `<span class="chip"><span class="hz">${esc(w.zh)}</span> ${esc(kjMean(w))}</span>`).join('')}</div>` : ''}
      <details class="kj-str" ${KJ_UI.tr ? 'open' : ''}><summary>${ICON('eye')} ${t('Arti')}</summary><span>${esc(b1TrId(x))}</span></details></div>`;
  }).join('');
  return `<section class="card glass kj-story"><div class="row wrap kj-hd" style="gap:8px;align-items:center"><div class="grow" style="min-width:0"><h2 style="margin:0" class="hz">${esc(st.zh)}</h2><span class="small muted">${esc(b1TrId(st))}</span></div>
      <button class="btn ghost small" data-a="kjpy">${ICON('tone')} ${KJ_UI.py ? t('Sembunyikan pinyin') : t('Tampilkan pinyin')}</button>
      <button class="btn ghost small" data-a="kjtr">${ICON('eye')} ${KJ_UI.tr ? t('Tutup arti') : t('Buka semua arti')}</button>
      <button class="btn sec small" data-cx="say" data-v="${esc(st.lines.map(x => x.zh).join(''))}">${ICON('play')} ${t('Dengarkan cerita')}</button></div>
    <p class="small muted" style="margin:8px 0 0">${t('Coba baca dulu tanpa pinyin. Ketuk kalimat untuk mendengar, buka arti hanya bila perlu.')}</p>
    <div class="kj-lines">${lines}</div>
    <div class="pb-foot">${s.r.st ? `<button class="btn pri big wide" data-a="kjtab" data-v="kuis">${t('Lanjut ke kuis')} ›</button>` : `<button class="btn pri big wide" data-a="kjread" data-v="${p.k}">${ICON('check')} ${t('Selesai membaca')}</button>`}</div></section>`;
}
/* 4 · Kuis */
function kjTabQuiz(p, s) {
  const weak = s.V.filter(w => { const x = s.r.w[w.zh]; return x && x[1] > x[0]; });
  return `<section class="card glass"><div class="row" style="gap:12px;align-items:flex-start">${TILE('target', 'lg tint ' + p.c)}<div class="grow" style="min-width:0">
      <h2 style="margin:0">${t('Kuis {name}', { name: t(p.name) })}</h2>
      <p class="small muted" style="margin:4px 0 0">${t('Arti kata, hanzi yang tepat, dengar-pilih, arti satu hanzi, lengkapi kalimat dari percakapan & cerita, dan susun kalimat.')}</p></div></div>
    <div class="row wrap" style="gap:8px;margin-top:10px"><span class="chip">${ICON('award')} ${t('Skor terbaik')}: ${s.r.q || 0}%</span><span class="chip">${ICON('cards')} ${t('{a}/{b} kata dikuasai', { a: s.kn, b: s.V.length })}</span></div>
    ${weak.length ? `<div class="gtip" style="margin-top:10px">${ICON('lightbulb')}<span><b>${t('Perlu diulang')}:</b> ${weak.map(w => `<span class="hz">${esc(w.zh)}</span> (${esc(kjMean(w))})`).join(', ')}</span></div>` : ''}
    <div class="pb-foot"><button class="btn pri big wide" data-a="kjquiz" data-v="${p.k}">${ICON('play')} ${t('Mulai kuis')}</button></div></section>`;
}

/* ---------- kuis ---------- */
/* Pilih kata yang diuji. rec = S.kerja[k].w → { hanzi: [benar, salah] }.
   TODO(human): aturan prioritas di bawah ini bisa kamu ubah — mis. kata yang lama tidak diuji naik prioritas,
   atau kata yang sudah dikuasai sama sekali tidak keluar. Kembalikan array kata (objek kjW) sepanjang n. */
function kjPickWords(V, rec, n) {
  const score = w => { const x = rec[w.zh] || [0, 0]; return (x[0] + x[1] === 0 ? 2 : 0) + (x[1] - x[0]) + Math.random(); };
  return V.slice().sort((a, b) => score(b) - score(a)).slice(0, n);
}
const kjOpts = (right, pool, f, n = 3) => shuffle([right, ...shuffle(pool.filter(x => x !== right && f(x) && f(x) !== f(right))).slice(0, n - 1)]);
function kjQuizItems(p) {
  const r = kjS(p.k); const V = p.vocab.map(kjW); const items = []; const tag = { kjk: p.k };
  const ws = kjPickWords(V, r.w, 8);
  ws.slice(0, 4).forEach(w => { const o = kjOpts(w, V, kjMean, 4);
    items.push(b1Mcq(Object.assign({ label: 'Apa arti kata ini?', ic: 'book', q: esc(w.zh), qhz: 1, qpy: w.py, opts: o.map(x => ({ t: kjMean(x) })), a: o.indexOf(w), say: w.zh, kjw: w.zh }, tag))); });
  ws.slice(4, 6).forEach(w => { const o = kjOpts(w, V, x => x.zh);
    items.push(b1Mcq(Object.assign({ label: 'Pilih hanzi yang tepat', ic: 'hanzi', q: esc(kjMean(w)), opts: o.map(x => ({ t: x.zh, hz: 1, sub: '' })), a: o.indexOf(w), say: w.zh, kjw: w.zh }, tag))); });
  ws.slice(6, 8).forEach(w => { const o = kjOpts(w, V, kjMean);
    items.push(b1Mcq(Object.assign({ label: 'Dengar, lalu pilih artinya', ic: 'headphone', q: `<button class="speak huge" data-s="saysent" data-v="${esc(w.zh)}" aria-label="${t('Putar suara')}">${ICON('speaker')}</button>`, b1say: w.zh, opts: o.map(x => ({ t: kjMean(x) })), a: o.indexOf(w), say: w.zh, fb: `<div class="hz">${esc(w.zh)}</div>`, kjw: w.zh }, tag))); });
  /* arti satu hanzi di dalam kata */
  const cpool = []; V.forEach(w => [...w.zh].forEach((c, j) => { const m = kjCharMean(w.zh, j); if (m && !m.startsWith('(') && !cpool.some(x => x.c === c || x.m === m)) cpool.push({ c, m, w, j }); }));
  const ci = shuffle(cpool.filter(x => x.w.zh.length > 1))[0];
  if (ci) { const o = kjOpts(ci, cpool, x => x.m); if (o.length >= 3) {
    const hl = [...ci.w.zh].map((c, j) => (j === ci.j ? `<b class="kj-hl">${esc(c)}</b>` : esc(c))).join('');
    items.push(b1Mcq(Object.assign({ label: 'Arti satu hanzi', ic: 'hanzi', q: hl, qhz: 1, qpy: ci.w.py, sub: esc(t('Kata {w} = {m}. Hanzi yang ditandai artinya…', { w: ci.w.zh, m: kjMean(ci.w) })), opts: o.map(x => ({ t: x.m })), a: o.indexOf(ci), say: ci.w.zh }, tag))); } }
  /* lengkapi kalimat dari percakapan & cerita */
  const lines = [...kjConvs(p).flatMap(d => d.lines), ...p.story.lines];
  const clz = shuffle(lines.map(x => ({ x, w: shuffle(V.filter(w => w.zh.length > 1 && x.zh.includes(w.zh)))[0] })).filter(c => c.w)).slice(0, 2);
  clz.forEach(({ x, w }) => { const o = kjOpts(w, V.filter(v => !x.zh.includes(v.zh)).concat(w), v => v.zh);
    items.push(b1Mcq(Object.assign({ label: 'Lengkapi kalimatnya', ic: 'quote', q: esc(x.zh.replace(w.zh, '＿＿')), qhz: 1, sub: esc(b1TrId(x)), opts: o.map(v => ({ t: v.zh, hz: 1 })), a: o.indexOf(w), say: x.zh, kjw: w.zh }, tag))); });
  /* susun kalimat dari cerita */
  for (const x of shuffle(p.story.lines.slice()).sort((a, b) => a.zh.length - b.zh.length)) { const it = b1BuildItem(x.zh, x.py, { id: x.id, en: x.en }); if (it) { items.push(Object.assign(it, tag)); break; } }
  return items;
}
function kjStartQuiz(k) {
  const p = kjOf(k); if (!p) return;
  const mk = () => kjQuizItems(p);
  startSession(mk(), { title: p.zh, noCover: true, rebuild: mk, xbDone: acc => {
    const r = kjS(k); const first = acc >= 70 && !r.qd; r.q = Math.max(r.q || 0, acc); if (first) { r.qd = todayKey(); addXP(20); } save();
    const V = p.vocab.map(kjW); const weak = V.filter(w => { const x = r.w[w.zh]; return x && x[1] > x[0]; });
    return `<div class="notice b1-sumn">${acc >= 70 ? `${ICON('check')} ${first ? t('Kuis {name} lulus! +20 XP', { name: t(p.name) }) : t('Skor {n}% — skor terbaik {b}%.', { n: acc, b: r.q })}` : `${ICON('lightbulb')} ${t('Skor {n}% — butuh 70%. Ulangi kartu kata dan ceritanya, lalu coba lagi.', { n: acc })}`}
      ${weak.length ? `<div class="small" style="margin-top:6px">${t('Perlu diulang')}: ${weak.map(w => `<span class="hz">${esc(w.zh)}</span> ${esc(kjMean(w))}`).join(' · ')}</div>` : ''}</div>`;
  } });
}
/* catat benar/salah per kata kerja (soal pilihan ganda berlabel kjw) */
const kjLxBase = lxAnswer;
lxAnswer = function (ok) {
  const it = SES && !SES.answered ? cur() : null;
  if (it && it.kjk && it.kjw && !it.again) { const x = kjS(it.kjk).w; const s = x[it.kjw] || (x[it.kjw] = [0, 0]); s[ok ? 0 : 1]++; }
  return kjLxBase.apply(this, arguments);
};

/* ---------- Percakapan: tombol kembali ke tempat kerja, pintasan dari daftar Percakapan ---------- */
const kjConvPageBase = vConvPage;
vConvPage = function (d) {
  const h = kjConvPageBase.apply(this, arguments); if (!d || !d.kj) return h;
  const p = KJ.find(x => x.conv.includes(d.id));
  return p ? h.replace(`data-a="cvback">‹ ${t('Percakapan')}`, `data-a="cvback">‹ ${esc(t(p.name))}`) : h;
};
const kjConvListBase = vConvList;
vConvList = function () {
  const h = kjConvListBase.apply(this, arguments);
  const card = `<section class="card glass pb-entry kj-entry" data-a="kerja" role="button" tabindex="0">${TILE('briefcase', 'lg tint c3')}<div class="grow" style="min-width:0"><b>${t('Roleplay Kerja')}</b><div class="small muted">${t('{n} dialog kerja: restoran, hotpot, hotel, kasir supermarket, pabrik.', { n: KJ_CONV.length })}</div></div>${ICON('chevron')}</section>`;
  return lgInsertAfter(h, 1, card);
};

/* ---------- beranda ---------- */
const kjHomeBase = vHome;
vHome = function () {
  const h = kjHomeBase.apply(this, arguments);
  try {
    const card = `<section class="card glass pb-entry kj-entry" data-a="kerja" role="button" tabindex="0">${TILE('briefcase', 'lg tint c3')}<div class="grow" style="min-width:0"><div class="u2-eyebrow">${t('Baru')} · ${t('Role-play')}</div><b>${t('Roleplay Kerja')}</b><div class="small muted">${t('Resto, hotpot, hotel, kasir & pabrik')}</div></div>${ICON('chevron')}</section>`;
    return lgInsertAfter(h, 3, card);
  } catch (e) { return h; }
};

/* ---------- aksi & route ---------- */
Object.assign(ACT, {
  kerja: () => { KJ_UI.k = null; go('kerja'); },
  kjopen: b => { KJ_UI.k = b.dataset.v; KJ_UI.tab = 'kata'; if (ROUTE !== 'kerja') go('kerja'); else render(); window.scrollTo(0, 0); },
  kjback: () => { KJ_UI.k = null; render(); window.scrollTo(0, 0); },
  kjtab: b => { KJ_UI.tab = b.dataset.v; render(); window.scrollTo(0, 0); },
  kjpy: () => { KJ_UI.py = KJ_UI.py ? 0 : 1; render(); },
  kjtr: () => { KJ_UI.tr = KJ_UI.tr ? 0 : 1; render(); },
  kjread: b => { const r = kjS(b.dataset.v); if (!r.st) { r.st = todayKey(); addXP(5); } save(); KJ_UI.tab = 'kuis'; render(); window.scrollTo(0, 0); },
  kjcards: b => { const p = kjOf(b.dataset.v); if (!p) return; let n = 0; p.vocab.forEach(v => { const i = pbWi(v[0]); if (i >= 0 && !S.cards[i]) { introduce(i); n++; } }); save(); toast(t('{n} kata masuk kartu hafalan', { n })); render(); },
  kjquiz: b => kjStartQuiz(b.dataset.v)
});
START_ACTS.add('kjquiz');
const kjCvBack = ACT.cvback;
ACT.cvback = function (b) {
  const d = CV.id && b1Conv(CV.id); const p = d && d.kj && KJ.find(x => x.conv.includes(d.id));
  if (!p) return kjCvBack.apply(this, arguments);
  cvStop(); CV.id = null; KJ_UI.k = p.k; KJ_UI.tab = 'conv'; go('kerja'); window.scrollTo(0, 0);
};

XVIEWS.kerja = vKerja;
if (!ROUTES.some(r => r[0] === 'kerja')) { const k = ROUTES.findIndex(r => r[0] === 'conv'); ROUTES.splice(k >= 0 ? k + 1 : 2, 0, ['kerja', 'briefcase', 'Roleplay Kerja']); }
Object.assign(TAB_SHORT, { kerja: 'Kerja' });
Object.assign(ROUTE_DESC, { kerja: 'Resto, hotpot, hotel, kasir & pabrik' });
Object.assign(ROUTE_COLOR, { kerja: 'c3' });
(function () { const g = U2_GROUPS.find(x => x[0] === 'Belajar'); if (g && !g[1].includes('kerja')) { const k = g[1].indexOf('paket'); g[1].splice(k >= 0 ? k + 1 : g[1].length, 0, 'kerja'); } })();

Object.assign(I18N, {
  'Roleplay Kerja': ['Workplace Role-play', 'Role-play sa Trabaho'], 'Role-play': ['Role-play', 'Role-play'], 'Kerja': ['Work', 'Trabaho'],
  'Restoran': ['Restaurant', 'Restawran'], 'Restoran hotpot': ['Hotpot restaurant', 'Hotpot na restawran'], 'Hotel': ['Hotel', 'Hotel'], 'Supermarket': ['Supermarket', 'Supermarket'], 'Pabrik rel server': ['Server-rail factory', 'Pabrika ng server rail'],
  'Cerita': ['Story', 'Kuwento'],
  'Pilih tempat kerjamu. Kenali katanya lewat arti tiap hanzi, mainkan percakapannya, baca ceritanya, lalu uji dengan kuis.': ['Choose your workplace. Learn its words through the meaning of each character, role-play the conversations, read the story, then test yourself with a quiz.', 'Piliin ang iyong trabaho. Alamin ang mga salita sa kahulugan ng bawat hanzi, gampanan ang usapan, basahin ang kuwento, saka sumagot sa pagsusulit.'],
  '{a}/{b} kata dikuasai': ['{a}/{b} words mastered', '{a}/{b} salitang kabisado'], 'Kosakata kerja': ['Work vocabulary', 'Bokabularyo sa trabaho'],
  'Ketuk kata untuk mendengar. Perhatikan arti tiap hanzi: dari situ arti katanya terbentuk.': ['Tap a word to hear it. Notice the meaning of each character: that is how the word gets its meaning.', 'I-tap ang salita para marinig. Pansinin ang kahulugan ng bawat hanzi: doon nabubuo ang kahulugan ng salita.'],
  'Masukkan {n} kata ke kartu hafalan': ['Add {n} words to flashcards', 'Idagdag ang {n} salita sa flashcards'], '{n} kata masuk kartu hafalan': ['{n} words added to flashcards', '{n} salita ang naidagdag sa flashcards'],
  'Lanjut ke percakapan': ['Continue to conversations', 'Tumuloy sa usapan'], 'Percakapan kerja': ['Work conversations', 'Usapan sa trabaho'],
  'Dengarkan dulu, tirukan (shadowing), lalu mainkan peranmu sendiri. Skenario selesai bila kuisnya ≥ 70%.': ['Listen first, shadow it, then play your own role. A scenario is done when its quiz is ≥ 70%.', 'Makinig muna, gayahin (shadowing), saka gampanan ang iyong papel. Tapos ang eksena kapag ≥ 70% ang pagsusulit.'],
  'Lanjut ke cerita': ['Continue to the story', 'Tumuloy sa kuwento'], 'Sembunyikan pinyin': ['Hide pinyin', 'Itago ang pinyin'], 'Tampilkan pinyin': ['Show pinyin', 'Ipakita ang pinyin'],
  'Tutup arti': ['Hide meanings', 'Itago ang kahulugan'], 'Buka semua arti': ['Show all meanings', 'Ipakita lahat ng kahulugan'], 'Dengarkan cerita': ['Listen to the story', 'Pakinggan ang kuwento'],
  'Coba baca dulu tanpa pinyin. Ketuk kalimat untuk mendengar, buka arti hanya bila perlu.': ['Try reading without pinyin first. Tap a sentence to hear it; open the meaning only when needed.', 'Subukang basahin muna nang walang pinyin. I-tap ang pangungusap para marinig; buksan lang ang kahulugan kung kailangan.'],
  'Selesai membaca': ['Done reading', 'Tapos nang basahin'], 'Lanjut ke kuis': ['Continue to the quiz', 'Tumuloy sa pagsusulit'], 'Kuis {name}': ['{name} quiz', 'Pagsusulit: {name}'],
  'Arti kata, hanzi yang tepat, dengar-pilih, arti satu hanzi, lengkapi kalimat dari percakapan & cerita, dan susun kalimat.': ['Word meanings, the right characters, listen-and-pick, single-character meanings, fill-in sentences from the conversations and story, and sentence building.', 'Kahulugan ng salita, tamang hanzi, makinig-at-pumili, kahulugan ng isang hanzi, punan ang pangungusap mula sa usapan at kuwento, at pagbuo ng pangungusap.'],
  'Perlu diulang': ['Needs review', 'Kailangang ulitin'],
  'Apa arti kata ini?': ['What does this word mean?', 'Ano ang kahulugan ng salitang ito?'], 'Pilih hanzi yang tepat': ['Pick the right characters', 'Piliin ang tamang hanzi'], 'Arti satu hanzi': ['Meaning of one character', 'Kahulugan ng isang hanzi'],
  'Kata {w} = {m}. Hanzi yang ditandai artinya…': ['The word {w} = {m}. The marked character means…', 'Ang salitang {w} = {m}. Ang may markang hanzi ay nangangahulugang…'], 'Lengkapi kalimatnya': ['Complete the sentence', 'Kumpletuhin ang pangungusap'],
  'Kuis {name} lulus! +20 XP': ['{name} quiz passed! +20 XP', 'Pasado ang pagsusulit sa {name}! +20 XP'], 'Skor {n}% — skor terbaik {b}%.': ['Score {n}% — best {b}%.', 'Marka {n}% — pinakamataas {b}%.'],
  'Skor {n}% — butuh 70%. Ulangi kartu kata dan ceritanya, lalu coba lagi.': ['Score {n}% — 70% needed. Review the word cards and the story, then try again.', 'Marka {n}% — kailangan ng 70%. Balikan ang mga salita at kuwento, saka subukan muli.'],
  '{n} dialog kerja: restoran, hotpot, hotel, kasir supermarket, pabrik.': ['{n} work dialogues: restaurant, hotpot, hotel, supermarket cashier, factory.', '{n} usapan sa trabaho: restawran, hotpot, hotel, kahera, pabrika.'],
  'Resto, hotpot, hotel, kasir & pabrik': ['Restaurant, hotpot, hotel, cashier & factory', 'Restawran, hotpot, hotel, kahera at pabrika']
});
