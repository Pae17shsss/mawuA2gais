/* ========== V2.5 hacimi-tema — 24 tema A2 sebagai pelajaran Hacimi ==========
   Kata resmi TOCFL sampai A2 (W 0–1225) yang tidak ada di buku dijadikan pelajaran maya KLM[8001…8024] (tidak masuk KLS,
   jadi menu Kelas tidak berubah). Urutan tema: dengar → kata per 6 → pola → simak percakapan → bacaan → cek. */
const HC_TN = 8000, HC_OFF = 1226;                                                                  // nomor awal pelajaran tema; batas kata resmi A2
const HC_TEX = {};                                                                                  // contoh kalimat terpilih: kata → { zh, py, id, en }
const HC_BYS = (() => { const m = {}; for (let i = 0; i < HC_OFF; i++) { const w = W[i]; if (w) (m[w.s] = m[w.s] || []).push(i); } return m; })();
/* butir kata untuk pelajaran, dari indeks kosakata app */
function hcVW(i, ex) {
  const w = W[i], k = w.km || {}; return { hz: w.s, py: w.p, y: w.y, pos: w.o, id: k.id || w.m[0], en: k.en || w.m[1], tl: k.tl || w.m[2], vi: k.vi, wid: i, g: 'tm', ex: ex || HC_TEX[w.s] || null };
}
HC_TM.forEach(T => {
  const vocab = T.w.trim().split('\n').map(l => { const [z, zh, id, en] = l.split('|'); const [hz, ix] = z.split('#'); const i = ix ? +ix : (HC_BYS[hz] || [])[0]; const e = { zh, get py() { return hcPyOf(zh); }, id, en }; HC_TEX[hz] = HC_TEX[hz] || e; return i === undefined ? null : hcVW(i, e); }).filter(Boolean);
  KLM[HC_TN + T.id] = { n: HC_TN + T.id, num: 'T' + T.id, course: 'a2', T, title: { zh: T.zh, get py() { return hcPyOf(T.zh); }, id: T.t[0], en: T.t[1] }, vocab, groups: [], grammar: [], dialog: [], mcq: [], tf: [], speak: [], book: { dialogs: [], activity: [], notes: [] } };
});
const hcTs = () => HC_TM.map(T => KLM[HC_TN + T.id]);
const hcTDone = n => { const U = hcUnits(n); return U.length > 0 && U.every(u => hcUDone(n, u)); };
const hcTDlg = T => T.d.l.map(x => { const [z, id, en] = x.split('|'); const sp = z[0]; const zh = z.slice(2); return { sp, zh, py: hcPyOf(zh), id, en }; });
function hcTUnits(L) {
  const T = L.T, out = [{ k: 'buka', ti: 'Dengar dulu', ic: 'headphone', min: 3 }]; const N = L.vocab.length, p = Math.round(N / 6), s = Math.ceil(N / p);
  for (let a = 0, j = 1; a < N; a += s, j++) out.push({ k: 'w:' + j, ti: 'Kata baru · ' + j, ic: 'seed', min: Math.min(s, N - a) + 3, vi: L.vocab.slice(a, a + s).map((_, i) => a + i) });
  if (T.p !== null && T.p !== undefined && HC_AJX[T.p]) out.push(hcXUnit(T.p));
  out.push({ k: 'simak', ti: 'Simak percakapan', ic: 'headphone', min: 5 }, { k: 'baca', ti: 'Bacaan ala TOCFL', ic: 'book', min: 5 }, { k: 'cek', ti: 'Cek penguasaan', ic: 'target', min: 5 });
  return out;
}
/* soal pilihan ganda dari bacaan atau percakapan tema: pertanyaan dan pilihan memakai hanzi seperti di tes */
function hcTQ(n, T, q, src) {
  const r = q.slice(1, 4), o = shuffle(r), L0 = src === 'd' ? hcTDlg(T) : null, doc = src === 'r' ? `<div class="hc-doc hz">${esc(T.r.zh)}</div>` : `<button class="btn sec" data-a="hctd" data-v="${n}">${ICON('headphone')} ${hcL('Dengar lagi', 'Listen again')}</button>`;
  const gl = z => pbSeg(z).filter(x => x.han && x.wi >= 0 && x.t.length > 1).slice(0, 4).map(x => `${x.t} (${shortMean(wMean(W[x.wi]))})`).join(', ');
  const near = a => { const cs = [...new Set(a)].filter(isHan); const l = L0.map((x, i) => [i, cs.filter(c => x.zh.includes(c)).length]).sort((x, y) => y[1] - x[1])[0][0]; const x = L0[l > 0 ? l - 1 : l]; return `${x.sp}：${x.zh} (${hcTr(x)})`; };
  return { t: 'q', kc: (src === 'd' ? 'dn:' : 'bc:') + n, ty: src === 'd' ? 'lq' : 'rd', col: 1, sk: src === 'd' ? 'dengar' : 'baca', ask: src === 'd' ? hcL('Jawab dari percakapan tadi', 'Answer from the conversation') : hcL('Jawab dari bacaan', 'Answer from the text'), big: `${doc}<p class="hc-qz hz">${esc(q[0])}</p>`, bigc: 'hc-sub', opts: o.map(x => `<span class="hz">${esc(x)}</span>`), a: o.indexOf(q[1]), say: '',
    hint: () => (src === 'd' ? hcL('Dengar lagi, jawabannya ada di sekitar kalimat ini: ', 'Listen again; the answer is around this line: ') + near(q[1]) : hcL('Pertanyaannya dibaca: ', 'The question reads: ') + hcPyOf(q[0]) + '. ' + (gl(q[0]) ? hcL('Kuncinya: ', 'Keys: ') + gl(q[0]) + '.' : '')),
    why: () => `<div class="hc-sent">${hcSpk(q[0])}<div class="hc-zh">${hcRuby(q[0], hcPyOf(q[0]))}</div></div><p>${hcMix(hcL(q[4], q[5]))}</p>`, diag: k => hcL('Kata itu muncul, tapi bukan jawaban untuk pertanyaan ini.', 'That may appear in the text, but it does not answer this question.') };
}
function hcTBuild(n, L, u, out) {
  const T = L.T, D = hcTDlg(T);
  if (u.k === 'buka') {
    out.push(hcSay(`<h3><span class="hz">${esc(T.zh)}</span></h3><p class="hc-py2">${esc(L.title.py)} · ${esc(hcL(...T.t))}</p><p class="hc-core">${esc(hcL(...T.h))}</p><div class="hc-chips">${L.vocab.slice(0, 10).map(v => `<span class="hz">${esc(v.hz)}</span>`).join('')}<span>+${L.vocab.length - 10}</span></div>`, { ex: 'wave', g: 'wave', b: hcL(`Tema baru: ${T.t[0].toLowerCase()}.`, `New theme: ${T.t[1].toLowerCase()}.`), say: T.zh }));
    out.push(hcSay(`<h3>${hcL('Dengar tanpa membaca', 'Listen without reading')}</h3><p>${hcL('Tangkap siapa bicara soal apa. Belum paham semua itu wajar, sesudah tema ini kamu akan mengerti.', 'Catch who talks about what. It’s fine not to get it all yet.')}</p><button class="btn sec" data-a="hctd" data-v="${n}">${ICON('headphone')} ${hcL('Putar percakapan', 'Play the conversation')}</button>`, { ex: 'happy', b: hcL('Telinga dulu, mata belakangan.', 'Ears first, eyes later.') }));
    const q = hcTQ(n, T, T.d.q[0], 'd'); out.push(Object.assign(q, { guess: 1, ask: hcL('Tebak dulu, boleh salah', 'Take a guess, mistakes are fine'), after: () => hcL('Nanti kita dengar lagi sesudah kata-katanya kamu kenal.', 'We’ll listen again once you know the words.') }));
  } else if (u.k === 'simak') {
    out.push(hcSay(`<h3>${hcL('Simak percakapan', 'Listen to the conversation')}</h3><p>${hcL('Di tes TOCFL kamu tidak melihat naskahnya. Dengarkan dua kali: pertama topiknya, kedua angka dan alasannya.', 'In TOCFL you won’t see the script. Listen twice: first for the topic, then for numbers and reasons.')}</p><button class="btn sec" data-a="hctd" data-v="${n}">${ICON('headphone')} ${hcL('Putar percakapan', 'Play the conversation')}</button>`, { ex: 'happy', g: 'point', b: hcL('Sekarang kata-katanya sudah kamu kenal.', 'Now you know the words.') }));
    T.d.q.forEach(q => out.push(hcTQ(n, T, q, 'd'))); const seen = new Set();
    for (let a = 0; a < D.length; a += 2) out.push(hcSay(D.slice(a, a + 2).map(x => hcLine(x, L, seen)).join(''), { say: D.slice(a, a + 2).map(x => x.zh).join(' '), ex: a ? 'joy' : 'happy', b: a ? '' : hcL('Sekarang lihat naskahnya. Tebak artinya sebelum membuka.', 'Now the script. Guess before opening.') }));
    const me = D.filter(x => x.sp === 'B' && [...x.zh].length <= 20); me.slice(0, 2).forEach((x, k) => out.push({ t: 'speak', zh: x.zh, py: x.py, tr: hcTr(x), kc: 'dn:' + n, role: k ? '' : 'B', cue: D[D.indexOf(x) - 1] }));
  } else if (u.k === 'baca') {
    const R = T.r; out.push(hcSay(`<h3>${hcL('Baca dulu tanpa pinyin', 'Read without pinyin first')}</h3><div class="hc-doc hz">${esc(R.zh)}</div>`, { ex: 'think', b: hcL('Ada huruf asing? Lewati dulu, tangkap isinya.', 'Unknown characters? Skip them and get the gist.'), more: () => `<div class="hc-sent">${hcSpk(R.zh)}<div class="hc-zh">${hcRuby(R.zh, hcPyOf(R.zh))}</div></div>`, ml: hcL('Tampilkan pinyin', 'Show pinyin') }));
    R.q.forEach(q => out.push(hcTQ(n, T, q, 'r')));
    out.push(hcSay(`<h3>${hcL('Bacaan lengkap', 'The full text')}</h3><div class="hc-sent">${hcSpk(R.zh)}<div class="hc-zh">${hcRuby(R.zh, hcPyOf(R.zh))}</div></div><p class="hc-tr2">${esc(hcL(R.id, R.en))}</p><p class="hc-note">${hcL('Kata tema ini yang muncul', 'Theme words used')}: ${L.vocab.filter(v => R.zh.includes(v.hz)).map(v => `<span class="hz">${esc(v.hz)}</span>`).join('、')}</p>`, { ex: 'joy', say: '', b: hcL('Dengarkan sambil menunjuk huruf dengan jari.', 'Listen while pointing at each character.') }));
  } else {
    const wk = shuffle(L.vocab).sort((a, b) => hcKc('w:' + a.hz) - hcKc('w:' + b.hz)).slice(0, 5).map((v, k) => hcQWord(n, v, k % 2 && v.ex.zh.includes(v.hz) ? 'cloze' : k === 2 && voiceOK() ? 'hear' : 'hz'));
    const gx = T.p !== null && T.p !== undefined ? hcQTrap(0, 0, HC_AJX[T.p], 'x:' + T.p) : null; const bd = shuffle(L.vocab).map(v => hcQBuild(n, v.ex.zh, v.ex.py, hcTr(v.ex), 'w:' + v.hz)).find(Boolean);
    out.push(hcSay(`<p>${hcL('Campuran kata, bacaan, dan percakapan dari tema ini. Nilai 80 ke atas berarti tema ini selesai.', 'A mix of words, reading, and listening. 80 or more completes this theme.')}</p>`, { ex: 'joy', b: hcL('Saatnya buktikan!', 'Time to prove it!') }));
    out.push(...[wk[0], hcTQ(n, T, shuffle(T.r.q)[0], 'r'), wk[1], gx, wk[2], bd, hcTQ(n, T, T.d.q[0], 'd'), wk[3], wk[4]].filter(Boolean));
  }
  return out;
}
/* putar percakapan tema: A dan B bersuara beda */
function hcTPlay(n) {
  const T = (KL(n) || {}).T; if (!T) return; hushAll(); const D = hcTDlg(T); const run = HC.td = (HC.td || 0) + 1; let k = 0;
  const step = () => { if (run !== HC.td || k >= D.length || ROUTE !== 'hacimi') return; const x = D[k++]; hcSayAs(x.zh, x.sp === 'A' ? 'F' : 'M', () => setTimeout(step, 380)); }; step();
}
Object.assign(ACT, { hctd: b => hcTPlay(+b.dataset.v) });
/* contoh tema ikut mesin tanya-jawab */
function hcTIndex(add) { hcTs().forEach(L => { const src = hcL('Tema: ', 'Theme: ') + hcL(...L.T.t); L.vocab.forEach(v => add('s', v.ex.zh, v.ex.py, v.ex.id, v.ex.en, src)); hcTDlg(L.T).forEach(x => add('s', x.zh, x.py, x.id, x.en, src)); }); }
Object.assign(I18N, { 'Dengar dulu': ['Listen first', 'Makinig muna'], 'Simak percakapan': ['Listen to a conversation', 'Makinig sa usapan'], 'Bacaan ala TOCFL': ['TOCFL-style reading', 'Babasahing TOCFL'] }); for (let k = 1; k <= 6; k++) { I18N['Kata baru · ' + k] = ['New words · ' + k, 'Bagong salita · ' + k]; I18N_VI['Kata baru · ' + k] = 'Từ mới · ' + k; }
Object.assign(I18N_VI, { 'Dengar dulu': 'Nghe trước', 'Simak percakapan': 'Nghe hội thoại', 'Bacaan ala TOCFL': 'Bài đọc kiểu TOCFL' });
