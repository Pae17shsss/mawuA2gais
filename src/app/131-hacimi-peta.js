/* ========== V2.5 hacimi-peta — tahap 1: peta belajar sampai hari tes ==========
   goal  S.hc.goal = { d tanggal tes, m menit per hari, dy hari per minggu, lean 1 = jalur hemat }
   tes   tes awal biner 18 tingkat (Bab 1–15, kata A1, kata A2, pola A2): 16–20 soal, tanpa pembahasan
   antre hcQueue(): semua bagian yang belum selesai, bab dan tema berselang-seling
   pekan hcWeek(): sasaran Senin–Minggu, dihitung mundur dari tanggal tes dan kecepatan belajar yang terukur
   sesi  hcToday(): 2–4 langkah untuk hari ini (ulang → baru → latihan titik lemah), dijalankan dalam satu alur       */
const HC_REV = 0.3;                                                                                 // bagian waktu untuk mengulang dan latihan
const HC_DAYN = [['Min', 'Sun'], ['Sen', 'Mon'], ['Sel', 'Tue'], ['Rab', 'Wed'], ['Kam', 'Thu'], ['Jum', 'Fri'], ['Sab', 'Sat']];
const HC_MON = [['Januari', 'January'], ['Februari', 'February'], ['Maret', 'March'], ['April', 'April'], ['Mei', 'May'], ['Juni', 'June'], ['Juli', 'July'], ['Agustus', 'August'], ['September', 'September'], ['Oktober', 'October'], ['November', 'November'], ['Desember', 'December']];
const hcDt = k => new Date(k + 'T12:00:00');
const hcDiff = (a, b) => Math.round((hcDt(b) - hcDt(a)) / 864e5);
const hcDateT = (k, y) => { const d = hcDt(k), m = HC_MON[d.getMonth()]; return meanLang() === 'id' ? `${d.getDate()} ${m[0]}${y ? ' ' + d.getFullYear() : ''}` : `${m[1]} ${d.getDate()}${y ? ', ' + d.getFullYear() : ''}`; };
const hcMon = k => keyAdd(k, -((hcDt(k).getDay() + 6) % 7));                                        // Senin pekan itu
const hcGoal = () => { const g = hcS().goal; return g && /^\d{4}-\d{2}-\d{2}$/.test(g.d) ? g : null; };
const hcCal = () => clamp(+hcS().cal || 1, 0.5, 2);                                                  // kecepatan nyata ÷ perkiraan
const hcMin = u => Math.max(2, Math.round(u.min * hcCal()));
/* bab dan tema berselang-seling: sesudah Bab 3, tiap bab diikuti satu tema; sisa tema sesudah Bab 15 */
const HC_ORD = (() => { const o = []; let t = 1; for (let b = 1; b <= 15; b++) { o.push(['b', b]); if (b >= 3) o.push(['t', t++]); } while (t <= HC_TM.length) o.push(['t', t++]); return o; })();
const hcOrdL = () => { const B = {}; hcLs().forEach(L => { B[L.num] = L; }); return HC_ORD.map(([k, i]) => (k === 'b' ? B[i] : KLM[HC_TN + i])).filter(Boolean); };
const hcExam = n => ({ k: 'ujian', ti: 'Ujian bab', ic: 'crown', min: 8, exam: 1 });
const hcItemOK = (n, u) => (u.exam ? kbLessonDone(n) : hcUDone(n, u));
function hcQueue(lean = !!(hcGoal() || {}).lean) {
  const sk = hcS().skip || {}, out = [];
  hcOrdL().forEach(L => { if (sk[L.n] && !kbLessonDone(L.n)) return; if (!L.T && kbLessonDone(L.n)) return;
    hcUnits(L.n).forEach(u => { if (u.opt || (lean && /^(tw|obrol|buka)$/.test(u.k)) || hcUDone(L.n, u)) return; out.push({ n: L.n, k: u.k, u, L, min: hcMin(u) }); });
    if (!L.T) { const u = hcExam(L.n); out.push({ n: L.n, k: u.k, u, L, min: hcMin(u) }); } });
  return out;
}
/* hitungan mundur: cukupkah waktunya? */
function hcPeta() {
  const g = hcGoal(), today = todayKey(), q = hcQueue(), need = q.reduce((a, x) => a + x.min, 0); const m = g ? g.m : 20, dy = g ? g.dy : 5; const net = m * (1 - HC_REV) * dy / 7;
  const D = g ? hcDiff(today, g.d) : null; const res = D === null ? 0 : D > 75 ? 14 : D > 35 ? 10 : D > 14 ? 5 : D > 4 ? 2 : 0; const days = D === null ? null : Math.max(0, D - res); const cap = days === null ? null : days * net;
  const fin = keyAdd(today, Math.ceil(need / Math.max(1, net))); const st = cap === null ? 'bebas' : need < 1 ? 'aman' : cap >= need ? 'aman' : cap >= need * 0.8 ? 'ketat' : 'kurang';
  const want = days ? Math.min(180, Math.ceil(need / days / (1 - HC_REV) * 7 / dy / 5) * 5) : null; const ns = g && !g.lean ? hcQueue(true).reduce((a, x) => a + x.min, 0) : need;
  return { g, q, need, D, res, days, fin, st, want, lean: ns, net };
}
/* sasaran pekan ini: dibekukan sejak Senin supaya tidak berubah-ubah di tengah jalan */
function hcWeek() {
  const h = hcS(), w = hcMon(todayKey()), g = hcGoal(), sig = g ? [g.d, g.m, g.dy, g.lean ? 1 : 0].join() : '-';
  if (!h.wk || h.wk.w !== w || h.wk.g !== sig) {
    if (h.wk && h.wk.w !== w) { const it = hcWkItems(h.wk.ids); h.wlog = (Array.isArray(h.wlog) ? h.wlog : []).filter(x => x.w !== h.wk.w).concat({ w: h.wk.w, n: it.length, ok: it.filter(x => x.ok).length }).slice(-26); }
    const left = 7 - (hcDt(todayKey()).getDay() + 6) % 7, bud = (g ? g.m * g.dy : 100) * (1 - HC_REV) * left / 7; let s = 0; const ids = []; const keep = h.wk && h.wk.w === w ? hcWkItems(h.wk.ids).filter(x => x.ok).map(x => x.n + '|' + x.k) : [];
    for (const x of hcQueue()) { if (s >= bud && ids.length) break; ids.push(x.n + '|' + x.k); s += x.min; } h.wk = { w, g: sig, ids: keep.concat(ids) }; save();
  }
  const items = hcWkItems(h.wk.ids); return { items, ok: items.filter(x => x.ok).length, n: items.length };
}
function hcWkItems(ids) { return (ids || []).map(id => { const i = id.indexOf('|'), n = +id.slice(0, i), k = id.slice(i + 1), L = KL(n); if (!L) return null; const u = k === 'ujian' ? hcExam(n) : hcUnits(n).find(x => x.k === k); return u ? { n, k, u, L, ok: hcItemOK(n, u), min: hcMin(u) } : null; }).filter(Boolean); }

/* ---------- ulangan harian di dalam kelas Hacimi ---------- */
function hcMkLesson(n, num, ti, units) { KLM[n] = { n, num, course: 'x', V: 1, title: { zh: ti[2], py: ti[3], id: ti[0], en: ti[1] }, vocab: [], groups: [], grammar: [], dialog: [], mcq: [], tf: [], speak: [], book: { dialogs: [], activity: [], notes: [] }, units }; }
const HC_NU = 8900, HC_NF = 8901, HC_NC = 8902;
const hcDueN = () => { const a = memStats().risk.length; return Math.max(a, dueIds().length); };
hcMkLesson(HC_NU, 'U', ['Ulangan', 'Review', '複習', 'fù xí'], () => [{ k: 'ul', ti: 'Ulangan hari ini', ic: 'refresh', min: Math.max(2, Math.ceil(hcRevN() / 4)), make: hcMakeRev }]);
const hcRevN = () => clamp(hcDueN(), 0, Math.max(8, Math.round((hcGoal() ? hcGoal().m : 20) * 0.35 * 4)));
function hcMakeRev(n, L, u, out) {
  const now = Date.now(); const ids = [...new Set([...dueIds(), ...memStats().risk.map(x => +x[0])])].filter(i => W[i] && S.cards[i] && !S.cards[i].skip).map(i => [i, recallProb(i, now)]).sort((a, b) => a[1] - b[1]).slice(0, Math.max(6, hcRevN())).map(x => x[0]);
  const known = shuffle(Object.keys(S.cards).map(Number).filter(i => W[i] && !ids.includes(i))).slice(0, 24); L.vocab = [...ids, ...known].map(i => hcVW(i)); if (L.vocab.length < 6) L.vocab.push(...hcLs()[0].vocab.slice(0, 12)); const V = L.vocab.slice(0, ids.length).map(hcWithEx);
  if (!V.length) { out.push(hcSay(`<p>${hcL('Belum ada kata yang perlu diulang. Belajar hal baru saja dulu.', 'Nothing to review yet. Learn something new first.')}</p>`, { ex: 'joy' })); return; }
  out.push(hcSay(`${hcKick('Mulai pudar', 'Starting to fade')}<div class="hc-chips">${V.slice(0, 14).map(v => `<span class="hz">${esc(v.hz)}</span>`).join('')}${V.length > 14 ? `<span>+${V.length - 14}</span>` : ''}</div><p>${hcL('Yang paling mendekati lupa kutanyakan duluan. Mengingat sendiri jauh lebih kuat daripada membaca ulang.', 'I’ll start with what you’re closest to forgetting. Recalling beats rereading.')}</p>`, { ex: 'happy', b: hcL('Pemanasan: panggil lagi ingatanmu.', 'Warm-up: call your memory back.') }));
  V.forEach((v, k) => { const r = recallProb(v.wid, now); const modes = r < 0.6 ? ['mean', 'hear'] : ['hz', 'cloze', 'hear', 'mean']; let m = modes[k % modes.length]; if (m === 'hear' && !voiceOK()) m = 'mean'; out.push(hcQWord(n, v, m)); });
  const b = shuffle(V.filter(v => v.ex)).map(v => hcQBuild(n, v.ex.zh, v.ex.py, hcTr(v.ex), 'w:' + v.hz)).find(Boolean); if (b) out.push(b);
}

/* ---------- sesi hari ini ---------- */
function hcToday() {
  const h = hcS(), d = todayKey(), g = hcGoal(), M = g ? g.m : 20; if (h.td && h.td.d === d && h.td.m === M && Array.isArray(h.td.s) && h.td.s.length) return h.td;
  const s = []; let left = M; const old = h.td && h.td.d === d ? h.td.s.filter(x => x.ok) : []; old.forEach(x => { s.push(x); left -= x.min; });
  const has = t => s.some(x => x.t === t); const rv = hcRevN(); if (rv >= 4 && !has('ul')) { const mn = Math.max(2, Math.ceil(rv / 4)); s.push({ t: 'ul', n: HC_NU, k: 'ul', min: mn }); left -= mn; }
  const dg = typeof hcDiag === 'function' ? hcDiag().find(x => x.unit) : null; const cm = typeof hcCmDue === 'function' && hcCmDue(); let tail = null; if (cm && !has('cm')) tail = { t: 'cm', n: HC_NC, k: 'cm', min: 6 }; else if (dg && M >= 15 && !has('fk')) tail = { t: 'fk', n: HC_NF, k: dg.unit, min: 5 }; if (tail) left -= tail.min;
  const wk = hcWeek().items.filter(x => !x.ok), pool = [...wk, ...hcQueue().filter(x => !wk.some(y => y.n === x.n && y.k === x.k))]; let c = 0; for (const x of pool) { if (s.some(y => y.n === x.n && y.k === x.k)) continue; if (c && left < x.min * 0.6) break; if (x.k === 'cek' && hcUScore(x.n, x.u) !== undefined && hcReList(x.n).length && !s.some(y => y.k === 're' && y.n === x.n)) { s.push({ t: 'br', n: x.n, k: 're', min: 5 }); left -= 5; } s.push({ t: x.u.exam ? 'uj' : 'br', n: x.n, k: x.k, min: x.min }); left -= x.min; if (++c >= 4) break; } if (tail) s.push(tail);
  h.td = { d, m: M, s }; save(); return h.td;
}
const hcStepU = x => { const L = KL(x.n); if (!L) return null; return x.k === 'ujian' ? hcExam(x.n) : x.k === 're' ? hcReUnit() : hcUnits(x.n).find(u => u.k === x.k) || (x.k.startsWith('fk:') && typeof hcFkUnit === 'function' ? hcFkUnit(x.k) : null); };
const hcStepOK = x => { if (x.ok) return true; const u = hcStepU(x); if (x.k !== 're' && (x.t === 'uj' || x.t === 'br')) return !!u && hcItemOK(x.n, u); return false; };
const hcSesi = () => { const T = hcToday(), s = T.s.map(x => Object.assign({ u: hcStepU(x), L: KL(x.n), done: hcStepOK(x) }, x)).filter(x => x.u); return { s, ok: s.filter(x => x.done).length, n: s.length, next: s.find(x => !x.done) || null, min: s.filter(x => !x.done).reduce((a, x) => a + x.min, 0) }; };
const hcLab = L => (L.T ? hcL('Tema', 'Theme') + ' ' + L.T.id : L.V ? hcTr(L.title) : hcL('Bab', 'Chapter') + ' ' + L.num);
const hcStepT = x => (x.t === 'ul' ? hcL('Ulang yang mulai pudar', 'Review what is fading') : x.t === 'cm' ? hcL('Cek mingguan', 'Weekly check') : x.t === 'fk' ? hcL('Latihan titik lemah', 'Weak-spot practice') : x.t === 'uj' ? hcL('Ujian Bab ', 'Test, Chapter ') + x.L.num : t(x.u.ti));
const hcStepS = x => (x.t === 'ul' ? hcRevN() + ' ' + hcL('kata', 'words') : x.t === 'fk' ? hcTxt(x.u.ti) : x.t === 'cm' ? hcL('kata, listening, dan bacaan', 'words, listening, and reading') : hcLab(x.L) + ' · ' + x.L.title.zh);
const hcTxt = s => String(t(s) || '');
function hcGoStep(x) { if (!x) return; HC.ses = 1; if (x.k === 'ujian') { hushAll(); return kbRun(x.n, 'test'); } if (x.t === 'cm') return hcCmStart(); hcStart(x.n, x.k); }
/* dipanggil saat satu bagian selesai: tandai langkah sesi dan ukur kecepatan nyata */
function hcStepDone(n, k, est, ms) {
  const h = hcS(), T = h.td; if (T && T.d === todayKey()) T.s.forEach(x => { if (x.n === n && (x.k === k || (x.t === 'fk' && k.startsWith('fk:')))) x.ok = 1; });
  if (est && ms > 40000 && n < HC_NU) { const r = clamp(ms / 60000 / est, 0.35, 2.5); h.cal = Math.round((hcCal() * 0.8 + r * 0.2) * 100) / 100; }
  const wd = h.wmin || (h.wmin = {}); const w = hcMon(todayKey()); wd[w] = Math.round(((wd[w] || 0) + ms / 60000) * 10) / 10;
}

/* ---------- tes awal ---------- */
const HC_TPN = 18;                                                                                  // 1–15 bab, 16 kata A1, 17 kata A2, 18 pola A2
function hcTpItems(lv) {
  const out = []; const mc = (n, v, mode) => { const q = hcQWord(n, v, mode); return { ask: q.ask, big: q.big, bigc: q.bigc, opts: q.opts, a: q.a, kc: q.kc, auto: q.auto, ty: mode === 'hear' ? 'listen' : 'mc_mean' }; };
  if (lv <= 15) { const L = hcLs().find(x => x.num === lv); const c = shuffle(L.vocab.filter(v => [...v.hz].length > 1 && !/專有|PN/.test(v.pos || ''))).slice(0, 3); out.push(mc(L.n, c[0], 'mean'), mc(L.n, c[1], voiceOK() ? 'hear' : 'mean'), mc(L.n, c[2], 'hz')); const gi = Math.floor(Math.random() * L.grammar.length), q = hcQTrap(L.n, gi); if (q) out.push({ ask: q.ask, big: q.big, bigc: q.bigc, opts: q.opts, a: q.a, kc: q.kc, col: 1, ty: 'cloze' }); }
  else if (lv < 18) { const ws = shuffle(HC_TM.flatMap(T => KLM[HC_TN + T.id].vocab.filter(v => (lv === 16 ? W[v.wid].l <= 2 && W[v.wid].l > 0 : W[v.wid].l === 3)).map(v => [HC_TN + T.id, v]))).slice(0, 4); ws.forEach(([n, v], k) => out.push(mc(n, v, k === 1 && voiceOK() ? 'hear' : k === 2 ? 'cloze' : 'mean'))); }
  else shuffle(HC_AJX.map((A, i) => i)).slice(0, 4).forEach(i => { const q = hcQTrap(0, 0, HC_AJX[i], 'x:' + i); if (q) out.push({ ask: q.ask, big: q.big, bigc: q.bigc, opts: q.opts, a: q.a, kc: q.kc, col: 1, ty: 'cloze' }); });
  return out;
}
function hcTpStart() {
  hushAll(); const done = hcLs().filter(L => kbLessonDone(L.n)).length; const s0 = clamp(done + 1 || 4, 4, 14); HC.v = 'tes'; HC.qa = [];
  HC.tp = { lo: 0, hi: HC_TPN + 1, lv: s0, q: hcTpItems(s0), i: 0, ok: 0, n: 0, all: 0, sk: {}, step: 4 }; HC.expr = 'happy'; HC.bub = hcL('Aku mau tahu titik mulaimu. Kalau belum tahu, tekan “Belum tahu”. Jangan menebak ya.', 'I want to find your starting point. If you don’t know, tap “I don’t know”. No guessing.'); if (ROUTE !== 'hacimi') go('hacimi'); else render(); window.scrollTo(0, 0); hcTpSay();
}
const hcTpSay = () => { const q = HC.tp && HC.tp.q[HC.tp.i]; if (q && q.auto) setTimeout(() => hcSpeak(q.auto), 350); };
function hcTpAns(k) {
  const T = HC.tp; if (!T) return; if (T.cm) return hcCmAns(k); const q = T.q[T.i]; const ok = k === q.a; FX.play('tap'); T.n++; T.all++; if (ok) T.ok++; const c = T.sk[q.ty] || (T.sk[q.ty] = [0, 0]); c[1]++; if (ok) c[0]++; if (k >= 0) hcKc(q.kc, ok, q.opts.length === 2); T.i++;
  const bad = T.n - T.ok, len = T.q.length;
  if (T.i >= len || bad >= 2) { /* tingkat ini selesai dinilai */ if (bad < 2) T.lo = Math.max(T.lo, T.lv); else T.hi = Math.min(T.hi, T.lv); if (T.hi - T.lo <= 1 || T.all >= 26) return hcTpEnd(); const nx = bad < 2 ? Math.min(T.lv + T.step, T.hi - 1) : Math.max(T.lv - T.step, T.lo + 1); T.lv = nx; T.step = Math.max(1, Math.ceil((T.hi - T.lo) / 4)); T.q = hcTpItems(nx); T.i = 0; T.n = 0; T.ok = 0; HC.expr = bad < 2 ? 'joy' : 'happy'; HC.bub = bad < 2 ? hcL('Oke, kunaikkan sedikit.', 'OK, a bit harder.') : hcL('Oke, kuturunkan sedikit.', 'OK, a bit easier.'); }
  hcPaint(); hcTpSay();
}
function hcTpEnd() {
  const T = HC.tp, h = hcS(), lv = T.lo; h.tp = { d: todayKey(), lv, sk: T.sk, n: T.all }; h.skip = {}; hcLs().forEach(L => { if (L.num <= Math.min(lv, 15) && !kbLessonDone(L.n)) { h.skip[L.n] = 1; L.vocab.forEach(v => { const k = 'w:' + v.hz; if (!h.kc[k]) h.kc[k] = [0.7, 0, 0]; }); } });
  delete h.wk; delete h.td; save(true); HC.tp = null; HC.v = 'tesok'; HC.expr = 'joy'; HC.bub = hcL('Ketemu! Ini titik mulaimu.', 'Found it! Here is your starting point.'); addXP(20); FX.play('level'); hcPaint(); hcGest('jump');
}
function hcTesV() {
  const T = HC.tp, q = T.q[T.i]; const dn = T.cm ? Math.round(T.i / T.q.length * 100) : Math.min(95, Math.round(T.all / 20 * 100));
  return `<section class="card glass hc-c hc-les"><div class="hc-top"><button class="ibtn" data-a="hchome" aria-label="${esc(t('Tutup'))}">${ICON('close')}</button><div class="pb-bar"><i style="width:${dn}%"></i></div><small>${T.cm ? hcL('Cek mingguan', 'Weekly check') : hcL('Tes awal', 'Placement')}</small></div><div class="hc-bd"><div class="q-kind">${esc(q.ask)}</div>${q.big ? `<div class="${q.bigc || 'hc-qbig'}">${q.big}</div>` : ''}<div class="hc-opts">${q.opts.map((o, k) => `<button class="hc-o" data-a="hctp" data-v="${k}">${o}</button>`).join('')}</div></div><button class="btn sec wide" data-a="hctp" data-v="-1">${hcL('Belum tahu', 'I don’t know')}</button><p class="small muted" style="text-align:center;margin:10px 0 0">${hcL('Soal ke-', 'Question ')}${T.cm ? T.i + 1 + ' ' + hcL('dari', 'of') + ' ' + T.q.length : T.all + 1 + ' · ' + hcL('biasanya 16–20 soal', 'usually 16–20')}</p></section>`;
}
function hcTesOkV() {
  const p = hcS().tp, lv = p.lv, sk = p.sk || {}; const pc = k => (sk[k] ? Math.round(sk[k][0] / sk[k][1] * 100) : null); const start = lv >= 15 ? hcL('tema kosakata A2', 'the A2 themes') : hcL('Bab ', 'Chapter ') + (lv + 1);
  const rows = [['mc_mean', hcL('Kata', 'Words')], ['listen', hcL('Mendengar', 'Listening')], ['cloze', hcL('Pola kalimat', 'Patterns')]].filter(x => pc(x[0]) !== null);
  return `<section class="card glass hc-c hc-fin"><h1>${hcL('Mulai dari ', 'Start from ')}${esc(start)}</h1><p>${lv === 0 ? hcL('Kita mulai dari awal dengan fondasi yang rapi. Tidak ada yang dilewati.', 'We start from the beginning with solid foundations. Nothing is skipped.') : hcL(`Bab 1–${Math.min(15, lv)} kutandai “sudah bisa”. Isinya tetap kuselipkan di pemanasan, dan kubuka lagi kalau ternyata goyah.`, `Chapters 1–${Math.min(15, lv)} are marked “known”. I’ll still slip them into warm-ups and reopen them if they turn out shaky.`)}</p>${rows.length ? `<div class="hc-bars">${rows.map(([k, l]) => `<div class="hc-bar"><span>${l}</span><i><u style="width:${pc(k)}%"></u></i><b>${pc(k)}%</b></div>`).join('')}</div>` : ''}<p class="hc-note">${hcL('Ini perkiraan dari sekitar 20 soal, jadi bisa meleset satu dua bab. Kamu bebas membuka bab mana pun.', 'An estimate from about 20 questions, so it may be off by a chapter or two. You can open any chapter.')}</p><button class="btn pri big wide" data-a="${hcGoal() ? 'hchome' : 'hcgedit'}">${hcGoal() ? hcL('Lihat peta belajarku', 'See my plan') : hcL('Lanjut: atur tanggal tes', 'Next: set the test date')} ${ICON('chevron')}</button></section>`;
}

/* ---------- atur target ---------- */
function hcGoalForm() {
  const g = HC.gf || (HC.gf = Object.assign({ d: S.onboarded && targetDate() >= keyAdd(todayKey(), 10) ? targetDate() : '', m: 20, dy: 5 }, hcGoal() || {})); const seg = (k, a) => `<div class="seg hc-seg">${a.map(([v, l]) => `<button class="${g[k] === v ? 'on' : ''}" data-a="hcgf" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`; const min = keyAdd(todayKey(), 7), max = keyAdd(todayKey(), 540); const ok = g.d >= min && g.d <= max; let pv = '';
  if (ok) { const keep = hcS().goal; hcS().goal = { d: g.d, m: g.m, dy: g.dy, lean: g.lean }; const P = hcPeta(); if (keep) hcS().goal = keep; else delete hcS().goal; pv = `<p class="hc-pv ${P.st}">${hcPvText(P)}</p>`; }
  return `<section class="card glass hc-c hc-goal"><div class="hc-hd"><h2>${hcL('Atur target A2', 'Set your A2 goal')}</h2>${hcGoal() ? `<button class="btn ghost small" data-a="hchome">${hcL('Batal', 'Cancel')}</button>` : ''}</div>
  <label class="hc-lb" for="hcgd">${hcL('Kapan tes TOCFL-mu?', 'When is your TOCFL test?')}</label><input class="inp" type="date" id="hcgd" min="${min}" max="${max}" value="${esc(g.d)}"><div class="hc-chips q">${[8, 12, 16, 24].map(w => `<button data-a="hcgw" data-v="${w}">${w} ${hcL('minggu lagi', 'weeks')}</button>`).join('')}</div><p class="small muted">${hcL('Belum tahu pasti? Pilih kira-kira dulu, bisa diganti kapan saja.', 'Not sure yet? Pick a rough date; you can change it anytime.')}</p>
  <span class="hc-lb">${hcL('Berapa menit sehari?', 'Minutes per day?')}</span>${seg('m', [[10, '10'], [20, '20'], [30, '30'], [45, '45'], [60, '60']])}<span class="hc-lb">${hcL('Berapa hari seminggu?', 'Days per week?')}</span>${seg('dy', [[3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']])}${pv}
  <button class="btn pri big wide" data-a="hcgsave" ${ok ? '' : 'disabled'}>${hcL('Buat petaku', 'Build my plan')}</button></section>`;
}
const hcHM = m => (m < 90 ? Math.round(m) + ' ' + hcL('menit', 'min') : Math.round(m / 60) + ' ' + hcL('jam', 'hours'));
function hcPvText(P) {
  if (P.need < 1) return hcL('Semua materi sudah selesai. Sisa waktunya untuk simulasi dan mengulang.', 'All material is done. The rest is mock tests and review.');
  const base = hcL(`Sisa materi sekitar ${hcHM(P.need)}.`, `About ${hcHM(P.need)} of material left.`);
  return base + ' ' + (P.st === 'aman' ? hcL(`Selesai sekitar ${hcDateT(P.fin)}, masih ada waktu untuk simulasi.`, `Done around ${hcDateT(P.fin)}, with time for mock tests.`) : P.st === 'ketat' ? hcL(`Waktunya pas-pasan. Usahakan jangan bolong, atau naikkan ke ${P.want} menit.`, `It’s tight. Try not to miss days, or go up to ${P.want} minutes.`) : hcL(`Dengan tempo ini baru selesai sekitar ${hcDateT(P.fin, 1)}, lewat dari hari tes. Yang cukup: ${P.want} menit sehari.`, `At this pace you’d finish around ${hcDateT(P.fin, 1)}, after the test. Enough would be ${P.want} minutes a day.`));
}

/* ---------- peta bergambar: 8 stasiun, dua baris berkelok ---------- */
function hcStations() {
  const sk = hcS().skip || {}, ls = hcLs(), pb = a => { const l = ls.filter(L => L.num >= a[0] && L.num <= a[1]); return l.reduce((x, L) => x + (kbLessonDone(L.n) || sk[L.n] ? 1 : hcChStat(L.n).pct), 0) / l.length; }, ts = hcTs(), pt = (a, b) => ts.slice(a, b).reduce((x, L) => x + hcChStat(L.n).pct, 0) / (b - a);
  const tf = tfState().filter(r => r.mode === 'exam'), sm = Math.min(1, new Set(tf.map(r => r.form + r.sec)).size / 4); const g = hcGoal();
  return [[hcL('Tes awal', 'Placement'), hcS().tp ? 1 : 0, 'target', 'hctpgo'], ['Bab 1–5', pb([1, 5]), 'seed', 'hcm:b'], ['Bab 6–10', pb([6, 10]), 'class', 'hcm:b'], ['Bab 11–15', pb([11, 15]), 'award', 'hcm:b'], [hcL('Tema 1–12', 'Themes 1–12'), pt(0, 12), 'layers', 'hcm:t'], [hcL('Tema 13–24', 'Themes 13–24'), pt(12, 24), 'layers', 'hcm:t'], [hcL('Simulasi', 'Mock tests'), sm, 'headphone', 'hcsim'], [g ? hcDateT(g.d) : hcL('Hari tes', 'Test day'), g && g.d < todayKey() ? 1 : 0, 'crown', 'hcgedit']].map(x => { x[0] = String(x[0]).replace(/^Bab/, hcL('Bab', 'Ch.')); return x; });
}
function hcPathV() {
  const st = hcStations(), cur = Math.max(0, st.findIndex(x => x[1] < 0.995)); const X = [44, 128, 212, 296], P = st.map((_, i) => (i < 4 ? [X[i], 40] : [X[7 - i], 128])); const d = `M${P[0]}L${P[3]}C${P[3][0] + 44} 40 ${P[3][0] + 44} 128 ${P[4]}L${P[7]}`; const L1 = 252, LC = 118, T = L1 * 2 + LC; const at = i => (i < 4 ? i * 84 : L1 + LC + (i - 4) * 84); const seg = i => (i === 3 ? LC : 84); const go = Math.min(T, at(cur) + (cur < 7 ? seg(cur) * st[cur][1] : 0));
  return `<div class="hc-path"><svg viewBox="0 0 348 176" aria-hidden="true"><path class="p0" d="${d}"/><path class="p1" d="${d}" pathLength="${T}" stroke-dasharray="${go} ${T}"/></svg>${st.map((x, i) => { const [a, v] = x[3].split(':'); return `<button class="hc-stn${x[1] >= 0.995 ? ' ok' : ''}${i === cur ? ' on' : ''}" style="left:${P[i][0] / 3.48}%;top:${P[i][1] / 1.76}%;--p:${Math.round(x[1] * 360)}deg" data-a="${a}"${v ? ` data-v="${v}"` : ''} aria-label="${esc(x[0])}, ${Math.round(x[1] * 100)}%"><span>${x[1] >= 0.995 ? ICON('check') : ICON(x[2])}</span><i>${esc(x[0])}</i></button>`; }).join('')}</div>`;
}
function hcPetaCard() {
  const g = hcGoal(); if (!g) return `<section class="card glass hc-c hc-ajak"><h2>${hcL('Peta sampai lolos A2', 'Your road to A2')}</h2><p>${hcL('Beri tahu tanggal tesmu dan waktu luangmu. Aku hitung mundur, lalu susun yang harus dipelajari tiap minggu dan tiap hari.', 'Tell me your test date and free time. I’ll count back and plan every week and day.')}</p>${hcPathV()}<button class="btn pri big wide" data-a="hcgedit">${hcL('Atur target', 'Set my goal')}</button>${hcS().tp ? '' : `<button class="btn sec wide" data-a="hctpgo">${hcL('Tes awal dulu, ±6 menit', 'Placement test first, ±6 min')}</button>`}</section>`;
  const P = hcPeta(), K = hcWeek(), over = P.D < 0; const nm = { aman: hcL('Sesuai rencana', 'On track'), ketat: hcL('Pas-pasan', 'Tight'), kurang: hcL('Waktu kurang', 'Not enough time'), bebas: '' }[P.st];
  const wmin = Math.round(((hcS().wmin || {})[hcMon(todayKey())] || 0)), wt = g.m * g.dy;
  return `<section class="card glass hc-c hc-petac"><div class="hc-hd"><h2>${over ? hcL('Hari tes sudah lewat', 'Test day has passed') : P.D === 0 ? hcL('Hari ini tesnya!', 'Test day!') : `<b class="hc-cd">${P.D}</b> ${hcL('hari lagi ke tes', 'days to the test')}`}</h2><button class="btn ghost small" data-a="hcgedit">${hcL('Ubah', 'Edit')}</button></div>
  ${over ? '' : `<p class="hc-pv ${P.st}"><b>${nm}.</b> ${hcPvText(P)}</p>${P.st === 'kurang' || P.st === 'ketat' ? `<div class="hc-acts">${P.want && P.want > g.m ? `<button class="btn sec small" data-a="hcgm" data-v="${P.want}">${hcL('Naikkan ke', 'Go up to')} ${P.want}′</button>` : ''}${!g.lean && P.lean < P.need - 20 ? `<button class="btn sec small" data-a="hcgl" data-v="1">${hcL('Pakai jalur hemat', 'Use the lean path')} (−${hcHM(P.need - P.lean)})</button>` : ''}</div>` : ''}${g.lean ? `<p class="small muted">${hcL('Jalur hemat: bagian pembuka, slang, dan ngobrol bebas tidak masuk sasaran karena tidak diuji.', 'Lean path: openers, slang, and free chat are left out because they aren’t tested.')} <button class="hc-lk" data-a="hcgl" data-v="0">${hcL('Kembali ke lengkap', 'Back to full')}</button></p>` : ''}`}
  ${hcPathV()}
  <div class="hc-wk"><div class="hc-hd"><h3>${hcL('Sasaran minggu ini', 'This week')}</h3><b>${K.ok}/${K.n}</b></div><div class="hc-segs">${K.items.map(x => `<i class="${x.ok ? 'ok' : ''}"></i>`).join('')}</div><p class="small muted">${wmin} ${hcL('dari', 'of')} ${wt} ${hcL('menit', 'minutes')}${K.ok >= K.n && K.n ? ' · ' + hcL('tuntas, selebihnya bonus', 'done, the rest is a bonus') : ''}</p><details class="hc-det"${HC.open === 'wk' ? ' open' : ''}><summary>${hcL('Lihat daftarnya', 'Show the list')}</summary><div class="hc-us">${K.items.map(x => `<button class="hc-u${x.ok ? ' ok' : ''}" data-a="${x.u.exam ? 'hcexam' : 'hcgo'}" data-v="${x.k}" data-n="${x.n}"><span class="n">${x.ok ? ICON('check') : ICON(x.u.ic)}</span><span class="grow"><b>${esc(hcTxt(x.u.ti))}</b><small>${esc(hcLab(x.L))} · <span class="hz">${esc(x.L.title.zh)}</span></small></span><i>${x.min}′</i></button>`).join('')}</div></details></div></section>`;
}
/* kartu paling atas: apa yang harus dikerjakan sekarang */
function hcSesiCard() {
  const Z = hcSesi(); if (!Z.n) return ''; const nx = Z.next;
  return `<section class="card glass hc-c hc-sesi"><div class="hc-hd"><h2>${nx ? hcL('Sesi hari ini', 'Today’s session') : hcL('Sesi hari ini selesai', 'Today’s session is done')}</h2><b>${nx ? '±' + Z.min + '′' : ICON('check')}</b></div><ol class="hc-sl">${Z.s.map((x, i) => `<li class="${x.done ? 'ok' : x === nx ? 'on' : ''}"><button data-a="hcstep" data-v="${i}"><span class="n">${x.done ? ICON('check') : i + 1}</span><span class="grow"><b>${esc(hcStepT(x))}</b><small>${hcMix(hcStepS(x))}</small></span><i>${x.min}′</i></button></li>`).join('')}</ol>${nx ? `<button class="btn pri big wide" data-a="hcses">${ICON('play')} ${Z.ok ? hcL('Lanjutkan sesi', 'Continue') : hcL('Mulai sesi', 'Start session')}</button>` : `<p>${hcL('Ingatanmu butuh jeda. Sampai besok, atau ambil bonus dari sasaran minggu ini.', 'Your memory needs a break. See you tomorrow, or take a bonus from this week’s list.')}</p><button class="btn sec wide" data-a="hcbonus">${hcL('Ambil satu bagian lagi', 'One more part')}</button>`}</section>`;
}
Object.assign(ACT, {
  hcses: () => hcGoStep(hcSesi().next), hcstep: b => hcGoStep(hcSesi().s[+b.dataset.v]), hcbonus: () => { const x = hcWeek().items.find(y => !y.ok) || hcQueue()[0]; if (x) hcGoStep(x); },
  hctpgo: () => hcTpStart(), hctp: b => hcTpAns(+b.dataset.v), hcgedit: () => { HC.gf = null; HC.v = 'goal'; if (ROUTE !== 'hacimi') go('hacimi'); else render(); window.scrollTo(0, 0); },
  hcgf: b => { HC.gf[b.dataset.k] = +b.dataset.v; const i = document.getElementById('hcgd'); if (i) HC.gf.d = i.value; FX.play('tap'); hcPaint(); }, hcgw: b => { HC.gf.d = keyAdd(todayKey(), +b.dataset.v * 7); FX.play('tap'); hcPaint(); },
  hcgsave: () => { const i = document.getElementById('hcgd'), g = HC.gf; if (i) g.d = i.value; const h = hcS(); h.goal = { d: g.d, m: g.m, dy: g.dy, set: todayKey() }; if (g.lean) h.goal.lean = 1; delete h.wk; if (h.td) h.td.m = -1; hcSyncGoal(); save(true); HC.gf = null; HC.v = 'home'; FX.play('level'); render(); window.scrollTo(0, 0); hcGest('jump'); },
  hcgm: b => { const h = hcS(); h.goal.m = +b.dataset.v; delete h.wk; save(true); render(); toast(hcL('Target harian jadi ', 'Daily goal is now ') + h.goal.m + ' ' + hcL('menit.', 'minutes.')); }, hcgl: b => { const h = hcS(); if (b.dataset.v === '1') h.goal.lean = 1; else delete h.goal.lean; delete h.wk; save(true); render(); },
  hcm: b => { HC.map = b.dataset.v; if (HC.v !== 'home') { HC.v = 'home'; render(); } else hcPaint(); const e = document.querySelector('.hc-materi'); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, hcsim: () => { VK.view = 'tocfl'; go('kelas'); loadTF(); }
});
/* satu rencana untuk seluruh app: jatah kata baru harian ikut tanggal tes */
function hcSyncGoal() { const g = hcGoal(); if (!g) return; try { S.start = todayKey(); S.targetDays = clamp(hcDiff(todayKey(), g.d), 20, 365); replanDay(); } catch (e) { console.warn('sinkron target', e); } }
document.addEventListener('change', e => { if (e.target && e.target.id === 'hcgd' && HC.gf) { HC.gf.d = e.target.value; hcPaint(); } });
Object.assign(I18N, { 'Ulangan hari ini': ['Today’s reviews', 'Mga balik-aral ngayon'], 'Ujian bab': ['Chapter test', 'Pagsusulit ng kabanata'] });
