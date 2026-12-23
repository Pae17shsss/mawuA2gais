/* ========== V2.4 hacimi-guru.js — HACIMI GURU: menu serba ada + guru 3D yang menyesuaikan diri ==========
   1. MODEL MURID   Bayesian Knowledge Tracing per butir (kata, pola, dialog) di S.hc.kc, digabung dengan FSRS (S.cards),
                    akurasi per jenis soal, kekeliruan nada, dan buku kesalahan yang sudah dicatat app.
   2. OTAK HARIAN   hcPlan(): menilai semua kegiatan di app (manfaat × kebutuhan) → urutan + alasannya.
   3. KELAS         Bab 1–15 (時代華語 1) dipecah jadi bagian 5–8 menit. Cara mengajarnya ada di 121 (naskah di 118–120):
                    situasi → tebak → inti → salah vs benar → latihan → kalimat sendiri. Salah = petunjuk dulu, lalu coba lagi. Tempo (ringkas/normal/pelan) ikut jawaban murid.
   4. TANYA         mesin pencari atas seluruh isi app (kata, pola, dialog, paket, slang) dengan pengenalan maksud.
   Semua berjalan di perangkat, tanpa server dan tanpa biaya. Nama global berawalan hc / HC_.                        */
const HC = { v: 'home', n: 0, u: null, beats: [], i: 0, ans: null, pick: null, win: [], t0: 0, miss: [], okN: 0, qN: 0, open: '', qa: [], more: 0, h3: null, cv: null, ld: 0, fail: 0, bub: null, expr: 'wave', bd: null, scores: {} };
const hcL = (id, en) => (meanLang() === 'id' ? id : en);                                   // penjelasan guru: Indonesia atau Inggris
const hcTr = o => (o ? (meanLang() === 'id' ? o.id || o.en : (o[meanLang()] || o.en || o.id)) || '' : '');
function hcS() {
  const h = S.hc && typeof S.hc === 'object' ? S.hc : (S.hc = {});
  ['kc', 'ch', 'tw'].forEach(k => { if (!h[k] || typeof h[k] !== 'object') h[k] = {}; }); return h;
}

/* ---------- 1. model murid ---------- */
const HC_BKT = { p0: 0.22, learn: 0.14, slip: 0.1, guess: 0.28, guessRe: 0.55, top: 0.98 };
function hcKc(k, ok, redo) {                                                                  // tanpa ok = baca peluang sudah menguasai
  const m = hcS().kc; const r = m[k]; if (ok === undefined) return r ? r[0] : HC_BKT.p0;
  const p = r ? r[0] : HC_BKT.p0, B = HC_BKT, gs = redo ? B.guessRe : B.guess;
  const post = ok ? p * (1 - B.slip) / (p * (1 - B.slip) + (1 - p) * gs) : p * B.slip / (p * B.slip + (1 - p) * (1 - gs));
  m[k] = [Math.round(Math.min(B.top, post + (1 - post) * B.learn) * 1000) / 1000, ((r && r[1]) || 0) + 1, ((r && r[2]) || 0) + (ok ? 0 : 1)]; return m[k][0];
}
/* tempo dari 8 jawaban terakhir: terlalu mudah → ringkas, terlalu sulit → pelan (sasaran 70–90% benar) */
function hcPace() { const w = HC.win; if (w.length < 5) { const r = retention7(); return r === null ? 'normal' : r > 0.92 ? 'ringkas' : r < 0.65 ? 'pelan' : 'normal'; } const a = w.reduce((x, y) => x + y, 0) / w.length; return a > 0.9 ? 'ringkas' : a < 0.62 ? 'pelan' : 'normal'; }

/* ---------- bab & bagian ---------- */
const hcLs = () => KLS.filter(L => L.course === 'sd').sort((a, b) => a.num - b.num);
const hcNum = n => (KL(n) ? KL(n).num : 0);
function hcUnits(n) {
  const L = KL(n); if (!L) return []; if (L.units) return L.units(); if (L.T) return hcTUnits(L); const out = [{ k: 'buka', ti: 'Pemanasan & tujuan', ic: 'sun', min: 3 }];
  const size = 6; const add = (g, tag) => { const v = L.vocab.filter(x => x.g === g); for (let a = 0, j = 1; a < v.length; j++) { const left = v.length - a; const c = left <= size + 2 ? left : size; out.push({ k: 'w:' + g + ':' + j, ti: 'Kata baru ' + tag + ' · ' + j, ic: 'seed', min: c + 4, vi: v.slice(a, a + c).map(x => L.vocab.indexOf(x)) }); a += c; } };
  const D = kbBook(n).dialogs;
  D.forEach((d, j) => {
    add(d.k, 'dialog ' + (j + 1));
    L.grammar.forEach((g, i) => { if (g.src === d.k) out.push({ k: 'g:' + i, ti: hcTr(g.t) || hcFormT(g.form), ic: 'grammar', min: 6, gi: i }); });
    out.push({ k: 'd:' + d.k, ti: 'Dialog ' + (j + 1) + ' dibedah', ic: 'chat', min: 8, dk: d.k });
  });
  L.grammar.forEach((g, i) => { if (!D.some(d => d.k === g.src)) out.push({ k: 'g:' + i, ti: hcTr(g.t) || hcFormT(g.form), ic: 'grammar', min: 6, gi: i }); });
  L.groups.filter(g => !D.some(d => d.k === g.k)).forEach(g => add(g.k, 'tambahan'));
  if (L.tf && L.tf.length) out.push({ k: 'baca', ti: 'Bacaan', ic: 'book', min: 6 });
  if (L.speak && L.speak.length) out.push({ k: 'obrol', ti: 'Ngobrol dengan Hacimi', ic: 'chat', min: 6 });
  if (HC_BAB[L.num]) out.push({ k: 'tw', ti: 'Taiwan sekarang', ic: 'sparkle', min: 4 });
  if (HC_PLUS[L.num]) [1, 2].forEach(h => out.push({ k: 'plus:' + h, ti: 'Kosakata pelengkap · ' + h, ic: 'seed', min: 9, opt: h }));
  out.push({ k: 'cek', ti: 'Cek penguasaan', ic: 'target', min: 6 });
  return out;
}
const HC_PASS = 70;
const hcCh = n => { const c = hcS().ch; return c[n] || (c[n] = {}); };
const hcUScore = (n, u) => (hcS().ch[u.xi !== undefined ? hcLs()[14].n : n] || {})[u.k];
const hcUDone = (n, u) => { const v = hcUScore(n, u); return v !== undefined && (u.k !== 'cek' || v >= 80); };
/* daftar goyah: butir yang masih salah dikumpulkan; diajarkan ulang dengan cara lain sebelum dites lagi */
const hcReList = n => { const c = hcS().ch[n]; return c && Array.isArray(c.re) ? c.re.filter(k => hcKc(k) < 0.8) : []; };
const hcBare = p => String(p || '').normalize('NFD').replace(/[\u0300-\u0307\u0309-\u036f]/g, '').replace(/[^a-z\u0308]/gi, '').toLowerCase();
const hcReUnit = () => ({ k: 're', ti: 'Perbaiki yang goyah', ic: 'refresh', min: 5 });
function hcChStat(n) { const U = hcUnits(n), M = U.filter(u => !u.opt); const d = M.filter(u => hcUDone(n, u)).length; const nx = M.find(u => !hcUDone(n, u)) || null, re = hcReList(n).length; return { U, d, n: M.length, pct: M.length ? d / M.length : 0, next: re && (re >= 6 || (nx && nx.k === 'cek')) ? hcReUnit() : nx, khatam: KL(n).T ? hcTDone(n) : kbLessonDone(n) }; }
function hcCur() { const ls = hcLs(); const h = hcS(), sk = h.skip || {}; const L0 = ls.find(L => L.n === h.last && !kbLessonDone(L.n)); if (L0) return L0.n; const L = ls.find(L => !kbLessonDone(L.n) && !sk[L.n]) || ls.find(L => !kbLessonDone(L.n)); return L ? L.n : ls[ls.length - 1].n; }
/* bagian Hacimi yang tuntas ikut mengisi langkah "Khatam Band A" (kosakata, dialog, grammar, bacaan) */
function hcSyncKb(n) {
  if (KL(n).course !== 'sd') return;
  const U = hcUnits(n), c = hcCh(n); const grp = { voc: u => u.k.startsWith('w:'), dlg: u => u.k.startsWith('d:'), gram: u => u.k.startsWith('g:'), read: u => u.k === 'baca', mix: u => u.k === 'cek' };
  kbStages(n).forEach(k => { const f = grp[k]; if (!f) return; const l = U.filter(f); if (!l.length || l.some(u => c[u.k] === undefined) || kbStageDone(n, k)) return; const avg = Math.round(l.reduce((a, u) => a + c[u.k], 0) / l.length); if (avg >= (KB_META[k].pass || 70)) kbMark(n, k, avg); });
}

/* ---------- 2. otak harian: semua kegiatan dinilai, yang paling berguna SEKARANG di atas ---------- */
function hcPlan() {
  const out = []; const day = dayRec(); const plan = planToday(); const h = new Date().getHours(); const nC = Object.keys(S.cards).length;
  const add = (u, o) => { if (u > 0) out.push(Object.assign({ u: Math.round(u * 100) / 100 }, o)); };
  const ms = memStats(); const risk = ms.risk.length; const due = dueIds().length;
  if (risk) add(0.55 + Math.min(0.45, risk / 40), { k: 'risk', ic: 'refresh', ti: 'Selamatkan kata yang memudar', a: 'rescue', min: Math.min(12, Math.ceil(risk / 5) + 2), why: hcL(`${risk} kata peluang ingatnya sudah di bawah 85%. Mengulang tepat sebelum lupa jauh lebih hemat daripada belajar ulang.`, `${risk} words have dropped below 85% recall. Reviewing right before forgetting is far cheaper than relearning.`) });
  else if (due) add(0.35 + Math.min(0.35, due / 60), { k: 'due', ic: 'brain', ti: 'Ulangan hari ini', a: 'recall', min: Math.min(12, Math.ceil(due / 5) + 1), why: hcL(`${due} kata jatuh tempo hari ini.`, `${due} words are due today.`) });
  const n = hcCur(), st = hcChStat(n), nx = st.next, L = KL(n);
  if (nx) add(0.78 - (due > 80 ? 0.25 : 0) - (h >= 22 ? 0.12 : 0), { k: 'bab', ic: 'class', ti: hcL('Lanjut Bab ', 'Continue Chapter ') + L.num + ' · ' + L.title.zh, sub: t(nx.ti), a: 'hcgo', v: nx.k, n, min: nx.min, why: st.d ? hcL(`Bab ini sudah ${Math.round(st.pct * 100)}%. Bagian berikutnya melanjutkan yang kemarin selagi masih segar.`, `This chapter is ${Math.round(st.pct * 100)}% done; the next part builds on it while it is fresh.`) : (HC_BAB[L.num] ? hcL(...HC_BAB[L.num].hook) : '') });
  else if (!st.khatam) add(0.9, { k: 'ujian', ic: 'crown', ti: hcL('Ujian Bab ', 'Chapter test ') + L.num, a: 'hcexam', n, min: 8, why: hcL('Semua bagian sudah kita bahas. Lulus 80% dan bab ini resmi khatam.', 'We covered every part. Score 80% to complete the chapter.') });
  const mt = typeof mtDueList === 'function' ? mtDueList().length : 0; if (mt) add(0.5 + Math.min(0.2, mt / 20), { k: 'mix', ic: 'layers', ti: 'Ulang bab lama (dicampur)', a: 'mtmix', min: 8, why: hcL('Mencampur soal dari beberapa bab melatihmu memilih pola yang tepat, bukan sekadar menghafal urutan.', 'Mixing chapters trains you to choose the right pattern, not just recall an order.') });
  const tc = toneConfusion(); if (tc) add(0.42 + Math.min(0.2, tc.n / 40), { k: 'tone', ic: 'tone', ti: 'Bedakan nada ' + tc.a + ' dan ' + tc.b, a: 'drill-tone', min: 4, why: hcL(`Nada ${tc.a} sering kamu kira nada ${tc.b} (${tc.n}×). Lima menit fokus di sini langsung terasa saat mendengar.`, `You often hear tone ${tc.a} as tone ${tc.b} (${tc.n}×).`) });
  const wt = weakestType(); if (wt && wt.acc < 0.78) add(0.4 + (0.78 - wt.acc), { k: 'weak', ic: 'target', ti: t('Latih') + ': ' + t(TYPE_NAME[wt.k] || wt.k), a: 'drill-' + wt.k, min: 5, why: hcL(`Ini jenis soal terlemahmu, ${Math.round((typeAcc(wt.k) ?? wt.acc) * 100)}% benar.`, `Your weakest question type, ${Math.round((typeAcc(wt.k) ?? wt.acc) * 100)}% correct.`) });
  const PLm = window.XB_PLUS && XB_PLUS.mis ? XB_PLUS.mis.list().length : 0; if (PLm >= 3) add(0.45 + Math.min(0.2, PLm / 50), { k: 'mis', ic: 'warn', ti: 'Buku kesalahan', a: 'misrun', min: 5, why: hcL(`${PLm} kesalahan menunggu dibereskan. Soal yang pernah salah adalah guru terbaik.`, `${PLm} mistakes to clear.`) });
  const nl = Math.max(0, plan.new - day.new); if (nl && nC > 0) add(0.38 - (due > 60 ? 0.2 : 0), { k: 'new', ic: 'seed', ti: hcL(nl + ' kata baru', nl + ' new words'), a: 'q-new', min: Math.max(4, Math.round(nl / 2)), why: hcL('Jatah kata baru hari ini supaya target A2 tetap tercapai.', 'Today’s new words keep your A2 target on track.') });
  add(0.34 + ((day.listen || 0) < 5 ? 0.06 : 0), { k: 'paket', ic: 'layers', ti: 'Paket Harian', a: 'paket', min: 8, why: hcL('Adegan nyata di Taiwan: kata yang sama muncul di situasi baru, jadi lebih menempel.', 'Real Taiwan scenes: meeting words in new situations makes them stick.') });
  if (h >= 21 && bedtimeIds().length) add(0.72, { k: 'bed', ic: 'sun', ti: 'Ulang sebelum tidur', a: 'bedtime', min: 4, why: hcL('Kata yang dipelajari hari ini diulang sebentar sebelum tidur supaya tidur menguatkannya.', 'A short review of today’s words before sleep helps lock them in.') });
  add(0.22, { k: 'main', ic: 'game', ti: 'Main sambil belajar', a: 'arena', min: 5, why: hcL('Kalau lagi capek, game tetap dihitung sebagai ulangan.', 'Tired? Games still count as review.') });
  return out.sort((a, b) => b.u - a.u);
}

/* ---------- potongan penjelasan ---------- */
/* simbol rumus di buku → arti yang bisa dibaca pemula */
const HC_SYM = [['Time-duration', 'lama waktu', 'duration'], ['Time Word', 'kata waktu', 'time word'], ['Indirect O', 'penerima', 'receiver'], ['Direct O', 'benda yang diberi', 'thing given'], ['complement', 'besar bedanya', 'how much'], ['Direction/PW', 'arah/tempat', 'direction/place'], ['When/Where/Who/How', 'kapan/di mana/siapa/bagaimana', 'when/where/who/how'], ['Statement', 'kalimat', 'sentence'], ['Clause', 'anak kalimat', 'clause'], ['Comment', 'komentar', 'comment'], ['Topic', 'topik', 'topic'], ['Place', 'tempat', 'place'], ['how', 'cara', 'how'], ['Vaux', 'kata bantu', 'helping verb'], ['Neg', '不 / 沒', '不 / 沒'], ['Nu', 'angka', 'number'], ['PW', 'tempat', 'place'], ['TW', 'waktu', 'time'], ['SP', '這 / 那', '這 / 那'], ['VO', 'kerja + objek', 'verb + object'], ['Vs', 'sifat', 'adjective'], ['S', 'subjek', 'subject'], ['V', 'kata kerja', 'verb'], ['O', 'objek', 'object'], ['N', 'benda', 'noun'], ['M', 'kata bantu bilangan', 'measure'], ['A', 'keterangan', 'adverb']];
function hcSym(x) { const b = x.replace(/[（()）₁₂₃\d,，.＋+]/g, '').trim(); const f = HC_SYM.find(y => y[0] === b); if (f) return hcL(f[1], f[2]); if (/[/]/.test(b) && !/[一-鿿]/.test(b)) return b.split('/').map(y => { const g = HC_SYM.find(z => z[0] === y.trim()); return g ? hcL(g[1], g[2]) : ''; }).filter(Boolean).join(' / '); return ''; }
function hcForm(f) {
  let q = ' ' + f + ' '; const hold = []; HC_SYM.forEach(([k]) => { if (/[ \-/]/.test(k)) q = q.split(k).join('\u0001' + (hold.push(k) - 1) + '\u0002'); });
  return q.replace(/([（(][^)）]*[)）])/g, ' $1 ').split(/\s+/).filter(Boolean).map(x => x.replace(/\u0001(\d+)\u0002/g, (_, k) => hold[+k])).map(x => { const han = [...x].some(isHan); const m = hcSym(x); return `<span class="${han ? 'k hz' : ''}"><b>${esc(x)}</b>${m ? `<small>${esc(m)}</small>` : ''}</span>`; }).join('');
}
/* judul pola di daftar: kata Inggris buku diganti istilah pembelajar */
const hcFormEx = f => /^\(\d+\)/.test(f) || (!/[A-Z]/.test(f) && f.length > 12);          // di buku kadang diisi contoh, bukan rumus
const hcFormT = f => String(f).replace(/^A\.\s+/, '').replace(/ as simple Time Words/g, '').replace(/When\/Where\/Who\/How/g, hcL('kapan/di mana/siapa/bagaimana', 'when/where/who/how')).replace(/Direction\/PW/g, hcL('arah', 'direction')).replace(/\bhow\b/g, hcL('cara', 'how')).replace(/Comment/g, hcL('komentar', 'comment')).replace(/（?\(physical capability\)/, hcL('(mampu secara fisik)', '(physical ability)')).replace(/\(permission\)/, hcL('(izin)', '(permission)')).replace(/\(possibility due to objective factors\)/, hcL('(keadaan memungkinkan)', '(circumstances allow)')).replace(/\(speaking\) to/, hcL('berbicara kepada', 'speaking to')).replace(/: for$/, hcL(': bagi', ': for')).replace(/to; treating \(a person\)/, hcL('memperlakukan orang', 'treating a person')).replace(/Statement/g, hcL('kalimat', 'sentence')).replace(/Clause/g, hcL('anak kalimat', 'clause')).replace(/Time-duration/g, hcL('lama waktu', 'duration')).replace(/Time Word/g, hcL('waktu', 'time')).replace(/Indirect O/g, hcL('penerima', 'receiver')).replace(/Direct O/g, hcL('benda', 'thing')).replace(/Place/g, hcL('tempat', 'place')).replace(/Topic/g, hcL('topik', 'topic')).replace(/complement/g, hcL('bedanya', 'how much')).replace(/ as simple Time Words/g, '').replace(/as a Preposition:?/g, ':').replace(/ Meaning “Will”/, hcL(' = akan', ' = will')).replace(/— \(\d\) Giving suggestions with 可以/, hcL(': memberi saran', ': suggestions')).replace(/— \(\d\) Expressing permission with 可以/, hcL(': izin', ': permission')).replace(/\s{2,}/g, ' ');
const hcSpk = (zh, cls = '') => `<button class="hc-spk ${cls}" data-a="hcsay" data-v="${esc(zh)}" aria-label="${esc(t('Putar suara'))}">${ICON('speaker')}</button>`;
const hcSylls = py => String(py || '').split(/\s+/).filter(Boolean);
/* kalimat berpinyin per huruf; kalau jumlah suku kata tidak cocok, pinyin ditulis di bawahnya */
function hcRuby(zh, py) {
  const ys = String(py || '').replace(/[，。？！、；：,.?!;:“”"（）()…—]/g, ' ').replace(/[AB][：:]?(?=\s)/g, ' ').split(/\s+/).filter(Boolean); const hn = [...zh].filter(isHan).length;
  let syl = ys; if (ys.length !== hn) { const flat = ys.flatMap(y => hcSplitPy(y)); if (flat.length === hn) syl = flat; else return `<span class="hz">${esc(zh)}</span><span class="hc-py">${esc(py || '')}</span>`; }
  return pbRuby(zh, syl.join(' '));
}
function hcSplitPy(w) {
  if (/['’]/.test(w)) return String(w).split(/['’]/).filter(Boolean).flatMap(hcSplitPy);
                                                                      // "tóngxué" → ["tóng","xué"]
  const b = stripTone(String(w).toLowerCase()).replace(/[^a-zü]/g, ''); const src = [...String(w)].filter(c => /[a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈŌÓǑÒ]/.test(c)).join('');
  const re = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(iang|iong|uang|ueng|ang|eng|ing|ong|iao|ian|uai|uan|üan|üe|ue|ai|ei|ao|ou|an|en|in|un|ün|ia|ie|iu|ua|uo|ui|er|a|o|e|i|u|ü)/;
  const out = []; let p = 0; while (p < b.length) { const m = b.slice(p).match(re); if (!m) return [w]; let L = m[0].length; if (m[1] && m[2] === 'er') L--; const rest = b.slice(p + L); if (/[ng]$/.test(m[0]) && /^[aeiouü]/.test(rest) && !/^(er)$/.test(m[0]) && m[0].length > 2) L--; out.push(src.substr(p, L)); p += L; } return out;
}
const hcTone = ['', hcL0('datar tinggi, tahan sampai habis', 'high and level'), hcL0('naik, seperti bertanya “hah?”', 'rising, like asking “huh?”'), hcL0('turun lalu rendah; di tengah kalimat cukup rendah saja', 'low and dipping; usually just low'), hcL0('jatuh tegas, seperti memerintah', 'falling sharply, like a command'), hcL0('ringan dan pendek', 'light and short')];
function hcL0(id, en) { return { id, en }; }
function hcToneTip(y, w) {
  const T0 = (y || []).map(toneOfPy); const out = T0.map((x, k) => `<span class="py t${x}">${esc(y[k])}</span> ${esc(hcTr(hcTone[x || 5]))}`).join(' · '); let ex = '';
  if (/33/.test(T0.join(''))) ex = hcL(' Dua nada 3 berurutan: yang pertama diucapkan naik (nada 2).', ' Two third tones in a row: say the first one rising (tone 2).');
  if (/^不/.test(w) && T0[1] === 4) ex = hcL(' 不 sebelum nada 4 berubah jadi bú.', ' 不 becomes bú before a 4th tone.'); return out + ex;
}
/* bedah kalimat: tiap kata + pola yang dipakai → murid tahu KENAPA kalimatnya begitu */
function hcPats(zh, num, max = 3) {
  if (num && !(+num > 0)) num = 16;                                                        // tema A2 tidak bernomor bab
  const used = new Set(); const out = [];
  for (const p of HC_PAT) { if (out.length >= max) break; if (!p[0].test(zh)) continue; const hs = [...p[1]].filter(isHan); if (hs.length && hs.every(c => used.has(c))) continue; hs.forEach(c => used.add(c)); out.push(p); }
  return out.sort((a, b) => Math.abs((num || 99) - b[2]) < Math.abs((num || 99) - a[2]) ? 1 : -1);
}
const HC_PT = { sifat: 'adjective', orang: 'person', arah: 'direction', penilaian: 'judgement', tempatnya: 'the place', tempat: 'place', hal: 'matter', 'di akhir kalimat': 'at the end', 'kata tanya': 'question word', akhir: 'end', kalimat: 'sentence', benda: 'noun', lain: 'other' };
const hcPt = x => (meanLang() === 'id' ? x : String(x).replace(/di akhir kalimat|kata tanya|[a-z]{3,}/g, w => HC_PT[w] || w));
/* nama orang di buku tidak dibedah per huruf (王宜文 bukan "raja + cocok + artikel") */
const HC_NAMES = { 中明: ['zhōng', 'míng'], 宜文: ['yí', 'wén'], 友美: ['yǒu', 'měi'], 國安: ['guó', 'ān'], 元真: ['yuán', 'zhēn'], 家樂: ['jiā', 'lè'], 小林: ['xiǎo', 'lín'] }, HC_SUR = { 王: 'wáng', 李: 'lǐ', 高: 'gāo', 陳: 'chén', 林: 'lín', 張: 'zhāng', 黃: 'huáng', 吳: 'wú', 阮: 'ruǎn', 金: 'jīn' };
const HC_NMRE = new RegExp('(?:[' + Object.keys(HC_SUR).join('') + '](?=先生|小姐|太太|老師|媽媽|爸爸|醫生))|(?:小林|[' + Object.keys(HC_SUR).join('') + '])?(?:' + Object.keys(HC_NAMES).join('|') + ')', 'g');
const hcMix = x => String(x).split(/([\u3400-\u9fff]+)/).map((q, i) => (i % 2 ? `<span class="hz">${q}</span>` : esc(q))).join('');
function hcSeg(zh) {
  const s = String(zh || ''), out = []; let p = 0; HC_NMRE.lastIndex = 0; let m;
  while ((m = HC_NMRE.exec(s))) { if (m.index > p) out.push(...pbSeg(s.slice(p, m.index))); out.push({ t: m[0], wi: -1, han: 1, nm: [...m[0]].length === 1 ? 2 : 1 }); p = m.index + m[0].length; }
  if (p < s.length) out.push(...pbSeg(s.slice(p))); out.forEach((x, i) => { if (i && !x.nm && HC_SUR[x.t] && out[i - 1].t === '姓') out[i] = { t: x.t, wi: -1, han: 1, nm: 2 }; }); return out;
}
/* bentuk lain dari sebuah kata (窗戶 di samping 窗子) punya bacaannya sendiri: diambil dari kosakata buku dan pelengkap */
let HC_BPY = null;
function hcBookPy(z) { if (!HC_BPY) { HC_BPY = {}; const add = (h, y) => { if (y && y.length === [...h].length && !HC_BPY[h]) HC_BPY[h] = y; }; KLS.forEach(L => L.vocab.forEach(v => add(v.hz, v.y && v.y.length ? v.y : hcSylls(v.py).flatMap(hcSplitPy)))); } return HC_BPY[z] || null; }
/* pinyin otomatis untuk kalimat yang tidak ada di buku (kalimat murid & hasil perbaikannya), lengkap dengan perubahan nada 不 dan 一 */
function hcPyOf(zh) {
  const y = []; hcSeg(zh).filter(x => x.han).forEach(x => { if (x.nm) { let t0 = x.t; if (x.nm === 2) y.push(HC_SUR[t0]); else { const k = Object.keys(HC_NAMES).find(k => t0.endsWith(k)); const a = t0.slice(0, -k.length); if (a) y.push(...(HC_NAMES[a] || [HC_SUR[a]])); y.push(...HC_NAMES[k]); } } else { const w = x.wi >= 0 ? W[x.wi] : null, cs = [...x.t]; const a = w && (w.s === x.t || w.w === x.t) ? w.y : hcBookPy(x.t); if (a && a.length === cs.length) y.push(...a); else { const ws = w && w.y && w.y.length === cs.length ? [...w.s] : null; cs.forEach((c, i) => y.push(ws && ws[i] === c ? w.y[i] : charPy(c) || (ws && w.y[i]) || '')); } } });
  const al = [...zh], ix = al.map((c, i) => (isHan(c) ? i : -1)).filter(i => i >= 0), cs = ix.map(i => al[i]); if (y.length !== cs.length || y.some(a => !a)) return '';
  return y.map((a, i) => { if (cs[i] === '得' && (i === 0 || /[我你妳他她們定也就都還]/.test(cs[i - 1])) && !/[很不到]/.test(cs[i + 1] || '')) return 'děi'; const nx = y[i + 1] && ix[i + 1] === ix[i] + 1 ? toneOfSyl(y[i + 1]) : 0; if (cs[i] === '不' && nx === 4) return 'bú'; if (cs[i] === '一' && !/[第期拜週]/.test(cs[i - 1] || '') && !/[一二三四五六七八九十零月號]/.test(cs[i + 1] || '') && !/[十百零]/.test(cs[i - 1] || '')) return nx === 4 || cs[i + 1] === '個' ? 'yí' : nx ? 'yì' : 'yī'; return a; }).join(' ');
}
function hcParse(zh, o = {}) {
  if (o.num && !(+o.num > 0)) o = Object.assign({}, o, { num: 16 });
  const toks = hcSeg(zh).filter(x => x.han).map(x => { const w = x.wi >= 0 ? W[x.wi] : null; const m = x.nm ? (x.nm === 2 ? hcL('marga', 'surname') : hcL('nama orang', 'name')) : w ? shortMean(wMean(w)) : [...x.t].map(c => charMean(c)).filter(Boolean).join(' + '); return `<span class="hc-tk"${x.wi >= 0 ? ` data-a="word" data-v="${x.wi}" role="button" tabindex="0"` : ''}><b class="hz">${esc(x.t)}</b><i>${esc(m || '—')}</i></span>`; }).join('');
  let ps = hcPats(zh, o.num, o.seen ? 9 : o.max || 3); if (o.seen) { ps = ps.filter(p => !o.seen.has(p[1]) && p[2] >= (o.num || 1) - 1).slice(0, o.max || 1); ps.forEach(p => o.seen.add(p[1])); }
  return `<div class="hc-tks">${toks}</div>${ps.length ? `<div class="hc-why"><b>${hcL('Kenapa begini?', 'Why like this?')}</b>${ps.map(p => `<p><span class="hc-pat hz">${esc(hcPt(p[1]))}</span> ${esc(hcL(p[3], p[4]))}</p>`).join('')}</div>` : ''}`;
}
const hcSent = (zh, py, tr, o = {}) => `<div class="hc-sent">${hcSpk(zh)}<div><div class="hc-zh">${hcRuby(zh, py)}</div><div class="hc-tr">${esc(tr || '')}</div></div></div>${o.parse ? hcParse(zh, o) : ''}`;
const hcPos = p => HC_POS[p] || HC_POS[String(p || '').split('/')[0]] || null;
function hcSame(L, v) { return L.vocab.filter(x => x !== v && x.pos === v.pos); }

/* kartu kata: arti → logika huruf → cara pakai → nada → contoh dibedah → versi Taiwan */
function hcWordHTML(n, v, deep) {
  const L = KL(n); const cs = [...v.hz].filter(isHan); const ps = hcPos(v.pos); const y = v.y && v.y.length === cs.length ? v.y : hcSylls(v.py);
  const lg = cs.length > 1 ? `<div class="hc-lg">${cs.map((c, k) => `<button class="hc-ch" data-a="char" data-v="${c}"><b class="hz">${c}</b><i class="py t${toneOfPy(y[k])}">${esc(y[k] || '')}</i><small>${esc(charMean(c) || '')}</small></button>`).join('<span class="hc-plus">+</span>')}</div>` : '';
  const cn = HC_CN[v.hz]; const later = deep ? hcLs().filter(x => x.n !== n && kbBook(x.n).dialogs.some(d => d.lines.some(l => l.zh.includes(v.hz)))).map(x => x.num) : [];
  return `<div class="hc-word"><div class="hc-big hz">${esc(v.hz)}</div><div class="hc-wpy">${y.map(s => `<span class="py t${toneOfPy(s)}">${hcToneSvg(toneOfPy(s))}${esc(s)}</span>`).join(' ')} ${hcSpk(v.hz)}<button class="hc-spk" data-a="hcslow" data-v="${esc(v.hz)}" aria-label="${esc(t('Pelan'))}">${ICON('slow')}</button></div><div class="hc-mean">${esc(hcMn(v))}</div>${hcMwOf(v) ? `<p class="hc-note hc-mwn">${hcL('Dihitung dengan', 'Counted with')} <span class="hz">${esc(hcMwOf(v))}</span></p>` : ''}</div>
  ${lg}${v.ex ? hcSent(v.ex.zh, v.ex.py, hcTr(v.ex), deep ? { parse: 1, num: L.num, max: 2 } : {}) : ''}
  ${cn ? `<p class="hc-note"><b>Taiwan:</b> ${hcL('di sini orang bilang', 'people here say')} <span class="hz">${esc(v.hz)}</span>; ${hcL('di Tiongkok', 'in China it is')} <span class="hz">${esc(cn)}</span>.</p>` : ''}
  ${deep ? `${cs.filter(c => HC_HZ[c] || charStory(c)).slice(0, 3).map(c => hcShape(c, { twin: false })).join('')}${ps ? `<p class="hc-use"><b>${esc(hcL(ps[0], ps[1]))}</b> ${esc(hcL(ps[2], ps[3]))}</p>` : ''}<p class="hc-note"><b>${hcL('Nada', 'Tones')}:</b> ${hcToneTip(y, v.hz)}</p>` : ''}
  ${later.length ? `<p class="hc-note">${hcL('Kata ini muncul lagi di Bab ', 'You will meet it again in Chapter ')}${later.slice(0, 5).join(', ')}.</p>` : ''}`;
}

/* ---------- pembuat soal ---------- */
const hcOpt = (h, v) => ({ h, v });
/* arti tanpa catatan kata bantu “(M: 家)” dari buku; kata bantunya ditulis terpisah di kartu */
const hcMn = v => hcTr(v).replace(/\s*[（(]M\s*[:：][^)）]*[)）]/g, '').trim();
const hcMwOf = v => { const m = hcTr(v).match(/[（(]M\s*[:：]\s*([^)）]+)[)）]/); return m ? m[1].trim() : ''; };
function hcQWord(n, v, mode) {
  const L = KL(n); const kc = 'w:' + v.hz; const p = hcKc(kc); const pool = shuffle([...new Set([...hcSame(L, v), ...L.vocab.filter(x => x !== v)])]).filter(x => hcTr(x) !== hcTr(v) && x.hz !== v.hz);
  const near = [], dup = new Set([hcTr(v)]); [...pool.filter(x => x.hz.length === v.hz.length), ...pool].forEach(x => { if (near.length < 2 && !dup.has(hcTr(x)) && !near.some(y => y.hz === x.hz)) { near.push(x); dup.add(hcTr(x)); } });
  if (!mode) mode = hcBias(v) || (p < 0.45 ? 'mean' : p < 0.7 ? (hcVOK() && Math.random() < 0.4 ? 'hear' : 'hz') : v.ex && v.ex.zh.includes(v.hz) ? 'cloze' : 'hz');
  if (mode === 'cloze' && !(v.ex && v.ex.zh.includes(v.hz))) mode = 'hz'; if (mode === 'hear' && !hcCanSay(v.hz)) mode = 'mean';
  const o = shuffle([v, ...near]); const why = () => `<p><b class="hz">${esc(v.hz)}</b> (${esc(v.py)}) = ${esc(hcMn(v))}.</p>${v.ex ? hcSent(v.ex.zh, v.ex.py, hcTr(v.ex), { parse: 1, num: L.num, max: 1 }) : ''}`;
  const q = { t: 'q', kc, wi: v.wid, ty: { mean: 'mc_mean', hz: 'mc_hanzi', hear: 'listen', cloze: 'cloze' }[mode], a: o.indexOf(v), o, v, n, mode, why, say: v.hz };
  if (mode === 'mean') { q.ask = hcL('Apa arti kata ini?', 'What does this mean?'); q.big = `<span class="hz">${esc(v.hz)}</span>`; q.opts = o.map(x => esc(hcMn(x))); }
  else if (mode === 'hz') { q.ask = hcL('Mana hanzinya?', 'Which characters?'); q.big = esc(hcMn(v)); q.opts = o.map(x => `<span class="hz">${esc(x.hz)}</span>`); }
  else if (mode === 'hear') { q.ask = hcL('Dengar baik-baik. Apa artinya?', 'Listen. What does it mean?'); q.big = hcSpk(v.hz, 'xl'); q.opts = o.map(x => esc(hcMn(x))); q.auto = v.hz; }
  else { q.ask = hcL('Kata mana yang pas di sini?', 'Which word fits?'); q.big = `<span class="hz hc-cl">${esc(v.ex.zh).replace(esc(v.hz), '<u>&emsp;&emsp;</u>')}</span><small>${esc(hcTr(v.ex))}</small>`; q.opts = o.map(x => `<span class="hz">${esc(x.hz)}</span>`); q.say = v.ex.zh; }
  /* koreksi sesuai jenis salahnya */
  q.diag = k => { const x = o[k]; const share = [...x.hz].filter(c => v.hz.includes(c)); const bx = (x.y || []).map(stripTone).join(''), bv = (v.y || []).map(stripTone).join('');
    if (bx && bx === bv) return hcL(`Bunyinya sama, nadanya beda: ${x.py} dan ${v.py}. Dengarkan ujung suaranya, naik atau turun.`, `Same sound, different tone: ${x.py} vs ${v.py}.`);
    if (share.length) return hcL(`Wajar tertukar, keduanya punya ${share.join('、')}. Bedanya: ${x.hz} = ${hcMn(x)}, sedangkan ${v.hz} = ${hcMn(v)}.`, `Easy to mix up, both contain ${share.join('、')}. ${x.hz} = ${hcMn(x)}, but ${v.hz} = ${hcMn(v)}.`);
    if (mode === 'cloze' && x.pos !== v.pos) { const a = hcPos(x.pos), b = hcPos(v.pos); if (a && b) return hcL(`Tempat kosong itu butuh ${b[0]}, sedangkan ${x.hz} adalah ${a[0]}.`, `The gap needs a ${b[1]}, but ${x.hz} is a ${a[1]}.`); }
    return hcL(`${x.hz} (${x.py}) artinya ${hcMn(x)}.`, `${x.hz} (${x.py}) means ${hcMn(x)}.`); };
  q.hint = k => { const x = o[k], cs = [...v.hz].filter(isHan), ans = hcTr(v).toLowerCase(); const low = c => (charMean(c) || '').toLowerCase().split(/[,;(/]/).map(z => z.trim()).filter(Boolean), an0 = ans.split(/[,;(/]/)[0].trim(); const open = cs.length > 1 && !cs.some(c => low(c).some(m => ans.includes(m) || m.includes(an0))); const ex = v.ex && v.ex.zh.length <= 22 ? v.ex.zh : '';
    return mode === 'mean' || mode === 'hear' ? hcL(`Itu arti dari ${x.hz}. `, `That is ${x.hz}. `) + (open ? hcL('Coba dari hurufnya: ', 'Try the characters: ') + cs.map(c => c + ' (' + (charMean(c) || '?') + ')').join(' + ') + '.' : ex ? hcL('Ingat kalimat ini: ', 'Remember this sentence: ') + ex : hcL('Yang ini dibaca ', 'This one is read ') + v.py + '.')
      : mode === 'hz' ? hcL(`${x.hz} artinya ${hcMn(x)}. Yang dicari dibaca ${v.py}.`, `${x.hz} means ${hcMn(x)}. The one you need is read ${v.py}.`) : hcL(`${x.hz} artinya ${hcMn(x)}. Yang dicari artinya “${hcMn(v)}”.`, `${x.hz} means ${hcMn(x)}. You need “${hcMn(v)}”.`); };
  return q;
}
function hcQMcq(n, m, kc) {
  const o = shuffle(m.opts.map((x, k) => [x, k === m.a])); const full = m.q.replace(/＿+/, m.opts[m.a]); const L = KL(n);
  return { t: 'q', kc: kc || 'm:' + n + ':' + L.mcq.indexOf(m), ty: 'cloze', ask: hcL('Pilih yang tepat', 'Choose the right one'), big: `<span class="hz hc-cl">${esc(m.q).replace(/＿+/, '<u>&emsp;&emsp;</u>')}</span><small>${esc(hcTr(m.tr))}</small>`, opts: o.map(x => `<span class="hz">${esc(x[0])}</span>`), a: o.findIndex(x => x[1]), say: full,
    why: () => `<p>${esc(hcTr(m.why))}</p>${hcSent(full, '', hcTr(m.tr), { parse: 1, num: L.num, max: 2 })}`,
    diag: k => { const x = o[k][0]; const wi = pbWi(x); return wi >= 0 ? hcL(`${x} artinya “${shortMean(wMean(W[wi]))}”, jadi tidak cocok dengan maksud kalimat ini.`, `${x} means “${shortMean(wMean(W[wi]))}”, which does not fit here.`) : hcL(`${x} tidak cocok dengan pola kalimat ini.`, `${x} does not fit this pattern.`); } };
}
/* nama orang tidak dipecah per huruf */
function hcChunks(z) { const sg = hcSeg(z); if (!sg.some(x => x.nm)) return pbChunks(z); const o = []; let c = ''; const fl = () => { if (c) o.push(...pbChunks(c)); c = ''; }; sg.forEach(x => { if (x.nm) { fl(); o.push(x.t); } else c += x.t; }); fl(); return o.length < 3 ? sg.map(x => x.t) : o; }
function hcQBuild(n, zh, py, tr, kc, chunks, endX) {
  const clean = zh.replace(/[。！？!?.]+$/, ''); if (!chunks && /[^㐀-鿿]/.test(clean)) return null; const ch = (chunks || hcChunks(clean)).filter(Boolean); if (ch.length < 3 || ch.length > 8 || (!chunks && ch.join('') !== clean)) return null; let s = shuffle(ch.map((x, k) => ({ x, k }))); if (s.every((o, k) => o.k === k)) s = s.reverse();
  return { t: 'build', kc, ty: 'build', ask: hcL('Susun kalimatnya', 'Build the sentence'), big: esc(tr), ch, pool: s, pick: [], end: endX || (zh.match(/[。！？!?]+$/) || ['。'])[0], say: zh, why: () => hcSent(zh, py, tr, { parse: 1, num: KL(n) ? KL(n).num : 0 }),
    diag: got => { let j = 0; while (j < ch.length && got[j] === ch[j]) j++; const x = ch[j] || ''; const wi = pbWi(x); const ps = wi >= 0 ? hcPos(W[wi].o) : null; return hcL(`Bagian depannya ${j ? 'sudah benar sampai “' + ch.slice(0, j).join('') + '”' : 'perlu diubah'}. Sesudah itu seharusnya “${x}”.${ps ? ' ' + ps[2] : ''}`, `${j ? 'Correct up to “' + ch.slice(0, j).join('') + '”' : 'The start needs changing'}. Next should be “${x}”.${ps ? ' ' + ps[3] : ''}`); } };
}
/* potongan tunggal dari contoh "A：… B：…" */
const hcSplitAB = e0 => { const np = x => String(x || '').replace(/（[^）]*）|\([^)]*\)/g, '').trim(); const e = Object.assign({}, e0, { zh: np(e0.zh), py: np(e0.py) }); const z = e.zh.split(/\s*[ABC]：/).map(s => s.trim()).filter(Boolean), p = String(e.py || '').split(/\s*[ABC][：:]\s*/).map(s => s.trim()).filter(Boolean), d = hcTr(e).split(/\s*[ABC]:\s*/).map(s => s.trim()).filter(Boolean); return z.map((x, k) => ({ zh: x, py: z.length === p.length ? p[k] : '', tr: z.length === d.length ? d[k] : hcTr(e) })); };
function hcGramQs(n, gi) {
  const L = KL(n), g = L.grammar[gi], kc = 'g:' + n + ':' + gi; const keys = [...new Set([...g.form.replace(/[（(].*?[)）]/g, '')].filter(isHan))]; const out = [];
  const m = L.mcq.filter(q => keys.some(c => q.opts[q.a].includes(c)) || (!keys.length && 0)); const m2 = m.length ? m : L.mcq.filter(q => keys.some(c => q.q.includes(c)));
  shuffle(m2).slice(0, 2).forEach(q => out.push(hcQMcq(n, q, kc)));
  shuffle(L.reorder.filter(r => !keys.length || keys.some(c => r.chunks.join('').includes(c)))).slice(0, 1).forEach(r => { const q = hcQBuild(n, r.chunks.join('') + r.end, r.py, hcTr(r), kc, r.chunks, r.end); if (q) out.push(q); });
  g.ex.flatMap(hcSplitAB).filter(x => { const l = [...x.zh].filter(isHan).length; return l >= 4 && l <= 13 && !/[，、]/.test(x.zh); }).slice(0, 3).forEach(x => { const q = hcQBuild(n, x.zh, x.py, x.tr, kc); if (q) out.push(q); });
  return out;
}

/* ---------- 3. penyusun kelas: satu bagian → deretan langkah ---------- */
const hcSay = (h, o = {}) => Object.assign({ t: 'say', h, ex: 'happy' }, o);
function hcWarm(n, k) {                                                                    // soal pemanasan dari bab sebelumnya, yang paling lemah dulu
  const prev = hcLs().filter(L => L.num < hcNum(n)).slice(-4); const pool = prev.flatMap(L => L.vocab.filter(v => v.wid !== undefined && (S.cards[v.wid] || hcS().kc['w:' + v.hz])).map(v => [L.n, v]));
  return pool.map(x => [x, hcKc('w:' + x[1].hz) + (S.cards[x[1].wid] ? recallProb(x[1].wid) : 0) + Math.random() * 0.2]).sort((a, b) => a[1] - b[1]).slice(0, k).map(([x]) => hcQWord(x[0], x[1]));
}
function hcBuild(n, u) {
  const L = KL(n), B = HC_BAB[L.num], out = []; HC.pc = hcPace(); if (u.make) { u.make(n, L, u, out); return out; } if (L.T && u.xi === undefined) { if (u.vi) hcTeachWords(n, L, u, out); else hcTBuild(n, L, u, out); return out; } if (u.xi !== undefined) { hcTeachGram(n, L, null, out, HC_AJX[u.xi], 'x:' + u.xi); return out; } if (u.opt) { hcTeachWords(n, L, { plus: hcPlusV(L.num, u.opt) }, out); return out; } const nm = S.name ? ', ' + esc(S.name) : '';
  if (u.k === 'buka') {
    hcTeachOpen(n, L, B, out, nm);
  } else if (u.vi) {
    hcTeachWords(n, L, u, out);
  } else if (u.gi !== undefined) {
    if (HC_AJ[L.num + '.' + u.gi]) { hcTeachGram(n, L, u.gi, out); return out; }
    const g = L.grammar[u.gi], ex = g.ex.flatMap(hcSplitAB), qs = hcGramQs(n, u.gi);
    const key = HC_PAT.filter(p => ex.length && p[0].test(ex[0].zh) && [...p[1]].some(c => isHan(c) && g.form.includes(c)))[0];
    out.push(hcSay(`<h3>${esc(hcTr(g.t))}</h3>${hcFormEx(g.form) ? '' : `<div class="hc-form">${hcForm(g.form.replace(/^A\.\s+/, ''))}</div>`}<p>${esc(hcTr(g.note))}</p>`, { ex: 'happy', g: 'point', b: hcFormEx(g.form) ? hcL('Pola baru. Baca pelan-pelan, lalu lihat contohnya.', 'A new pattern. Read slowly, then see the example.') : hcL('Ini rumusnya. Yang berwarna tidak pernah berubah.', 'Here is the formula. The coloured part never changes.'), more: () => `${g.table && g.table.length > 1 ? `<div class="hc-tb">${g.table.filter(r => r.length > 1).map((r, k) => `<div class="${k ? '' : 'h'}">${r.map(c => `<span class="hz">${esc(c)}</span>`).join('')}</div>`).join('')}</div>` : ''}${key ? `<p class="hc-why"><b class="hz">${esc(hcPt(key[1]))}</b> ${esc(hcL(key[3], key[4]))}</p>` : ''}` }));
    ex.slice(0, HC.pc === 'ringkas' ? 1 : HC.pc === 'pelan' ? 3 : 2).forEach((x, k) => out.push(hcSay(`${hcSent(x.zh, x.py, x.tr, { parse: 1, num: L.num })}`, { say: x.zh, ex: k ? 'joy' : 'happy', b: k ? hcL('Pola yang sama, kata yang lain. Kelihatan persamaannya?', 'Same pattern, other words. See it?') : hcL('Kita bedah satu contoh.', 'Let’s take one example apart.'), other: () => { const r = ex[(k + 2) % ex.length]; return hcSent(r.zh, r.py, r.tr, { parse: 1, num: L.num }); } })));
    if (key && HC.pc !== 'ringkas') out.push(hcSay(`<h3>${hcL('Cara berpikirnya', 'How to think about it')}</h3><p>${esc(hcL(key[3], key[4]))}</p>`, { ex: 'think', b: hcL('Jangan terjemahkan kata per kata.', 'Don’t translate word by word.') }));
    out.push(...qs.slice(0, 4));
    const sp = ex.find(x => [...x.zh].filter(isHan).length <= 14) || ex[0]; if (sp) out.push({ t: 'speak', zh: sp.zh, py: sp.py, tr: sp.tr, kc: 'g:' + n + ':' + u.gi });
  } else if (u.dk) {
    const D = kbDlg(n, u.dk), ls = D.lines.filter(x => x.sp); const pl = D.place ? hcTr(D.place) : '';
    out.push(hcSay(`<h3><span class="hz">${esc(D.label)}</span>${pl ? ' · ' + esc(pl) : ''}</h3><p>${hcL('Pertama, dengarkan saja tanpa membaca. Tangkap siapa yang bicara dan soal apa. Tidak perlu paham semuanya.', 'First just listen without reading. Catch who is speaking and about what.')}</p><button class="btn sec" data-a="hcdlg">${ICON('headphone')} ${hcL('Putar dialognya', 'Play the dialogue')}</button>`, { ex: 'happy', b: hcL('Telinga dulu, mata belakangan.', 'Ears first, eyes later.') }));
    const gist = hcQGist(n, u.dk, ls); if (gist) out.push(gist); const seen = new Set();
    const step = HC.pc === 'ringkas' ? 2 : 1; for (let a = 0; a < ls.length; a += step) { const g = ls.slice(a, a + step); out.push(hcSay(g.map(x => hcLine(x, L, seen)).join(''), { say: g.map(x => x.zh).join(' '), ex: ['happy', 'joy', 'think', 'wow'][a % 4], b: a ? '' : hcL('Baca, tebak artinya, baru buka.', 'Read, guess, then open it.'), prog: (a + 1) + '/' + ls.length }));
      if (a > 0 && a % 3 === 2 && ls[a + step]) { const right = ls[a + step], oth = shuffle(ls.filter(x => x !== right && x.zh !== right.zh)).slice(0, 2), o = shuffle([right, ...oth]); if (oth.length === 2) out.push({ t: 'q', kc: 'd:' + n + ':' + u.dk, ty: 'lq', ask: hcL('Menurutmu, apa balasan berikutnya?', 'What do you think comes next?'), big: `<span class="hz">${esc(ls[a].sp)}：${esc(g[g.length - 1].zh)}</span>`, opts: o.map(x => `<span class="hz">${esc(x.zh)}</span>`), a: o.indexOf(right), say: right.zh, why: () => `<p>${hcL('Jawabannya menyambung isi kalimat sebelumnya:', 'It follows from the line before:')}</p>${hcSent(right.zh, right.py, hcTr(right))}`, diag: k => hcL(`Kalimat itu artinya “${hcTr(o[k])}”. Tidak menyambung dengan yang baru diucapkan ${ls[a].sp}.`, `That means “${hcTr(o[k])}”, which does not follow.`) }); } }
    const me = ls.find(x => x.sp !== ls[0].sp) || ls[0]; ls.filter(x => x.sp === me.sp && [...x.zh].length <= 22).slice(0, 3).forEach((x, k) => out.push({ t: 'speak', zh: x.zh, py: x.py, tr: hcTr(x), kc: 'd:' + n + ':' + u.dk, role: k === 0 ? me.sp : '', cue: ls[Math.max(0, ls.indexOf(x) - 1)] }));
  } else if (u.k === 'baca') {
    L.tf.slice(0, 2).forEach(T0 => { const P = T0.passage, zs = P ? pbSents(P.zh) : L.dialog.map(x => x.zh); if (P) out.push(hcSay(`<h3>${hcL('Bacaan', 'Reading')}</h3><div class="hc-sent">${hcSpk(P.zh)}<div class="hc-zh">${hcRuby(P.zh, P.py)}</div></div><details class="hc-det"><summary>${hcL('Lihat artinya', 'Show meaning')}</summary><p>${esc(hcTr(P))}</p></details>`, { ex: 'happy', b: hcL('Baca sekali untuk gambaran besar. Tebak dulu sebelum membuka artinya.', 'Read once for the big picture; guess before opening the meaning.') }));
      T0.items.slice(0, 5).forEach(x => { const ev = zs.map(z => [z, [...new Set(x.zh)].filter(c => isHan(c) && z.includes(c)).length]).sort((a, b) => b[1] - a[1])[0]; out.push({ t: 'q', kc: 'r:' + n, ty: 'lq', ask: P ? hcL('Benar atau salah menurut bacaan?', 'True or false, by the text?') : hcL('Benar atau salah menurut dialog bab ini?', 'True or false, by this chapter’s dialogues?'), big: `<span class="hz hc-cl">${esc(x.zh)}</span>`, opts: [hcL('Benar', 'True'), hcL('Salah', 'False')], fix: 1, a: x.a ? 0 : 1, say: x.zh, why: () => `<p>${esc(hcTr(x))}</p>${ev ? `<p>${hcL('Buktinya ada di kalimat ini:', 'The evidence is here:')}</p><div class="hc-zh hz">${esc(ev[0])}</div>` : ''}`, diag: () => hcL('Cek lagi kalimat aslinya, jangan mengandalkan tebakan.', 'Check the original sentence again.') }); }); });
  } else if (u.k === 'obrol') {
    out.push(hcSay(`<p>${hcL('Sekarang tidak ada pilihan jawaban. Aku bertanya, kamu menjawab dengan kalimatmu sendiri: ketik hanzi atau tekan mikrofon. Jawab apa adanya tentang dirimu.', 'No options this time. I ask, you answer in your own words: type characters or tap the microphone.')}</p><p class="hc-note">${hcL('Salah itu bagus. Dari situ aku tahu apa yang perlu kujelaskan.', 'Mistakes are good; they show me what to explain.')}</p>`, { ex: 'joy', g: 'wave', b: hcL('Ngobrol yuk!', 'Let’s chat!') }));
    shuffle(L.speak.map((x, i) => [x, i])).slice(0, HC.pc === 'pelan' ? 3 : 5).sort((a, b) => a[1] - b[1]).forEach(([x, i]) => out.push({ t: 'free', q: x, kc: 's:' + n + ':' + i, ty: 'recall', auto: x.q }));
  } else if (u.k === 'tw') {
    B.tw.forEach(x => out.push(hcSay(`<div class="hc-word"><div class="hc-big hz sm">${esc(x[0])}</div><div class="hc-wpy">${esc(x[1])} ${hcSpk(x[0])}</div><div class="hc-mean">${esc(hcL(x[2], x[3]))}</div></div><p><span class="hc-reg r${x[4]}">${hcL(['netral', 'santai', 'gaul'][x[4]], ['neutral', 'casual', 'slang'][x[4]])}</span> ${esc(hcL(x[5], x[6]))}</p>${x[4] === 2 ? `<p class="hc-note">${hcL('Pakai ke teman sebaya saja, jangan ke guru, atasan, atau di tugas.', 'Only with friends your age, not teachers, bosses or homework.')}</p>` : ''}`, { say: x[0], ex: x[4] === 2 ? 'joy' : 'happy', g: 'point', b: hcL('Ini yang benar-benar kamu dengar di sini.', 'This is what you really hear here.') })));
    const all = B.tw, o0 = shuffle(all); all.slice(0, 2).forEach(x => { const o = shuffle(o0.slice()); out.push({ t: 'q', kc: 't:' + L.num, ty: 'mc_mean', ask: hcL('Apa maksudnya?', 'What does it mean?'), big: `<span class="hz">${esc(x[0])}</span>`, opts: o.map(y => esc(hcL(y[2], y[3]))), a: o.indexOf(x), say: x[0], why: () => `<p>${esc(hcL(x[5], x[6]))}</p>`, diag: k => hcL(`Itu arti dari ${o[k][0]}.`, `That is the meaning of ${o[k][0]}.`) }); });
  } else if (u.k === 're') {
    const l = hcReList(n).sort((a, b) => hcKc(a) - hcKc(b)).slice(0, HC.pc === 'pelan' ? 5 : 7); const ws = l.filter(k => k[0] === 'w').map(k => L.vocab.find(v => v.hz === k.slice(2))).filter(Boolean), gi = l.filter(k => k[0] === 'g').map(k => +k.split(':')[2]).filter(i => L.grammar[i]); HC.reNow = l;
    out.push(hcSay(`<p>${hcL('Ini yang tadi masih tertukar', 'These got mixed up earlier')}:</p><div class="hc-chips">${[...ws.map(v => v.hz), ...gi.map(i => hcTr(L.grammar[i].t))].map(x => `<span>${hcMix(x)}</span>`).join('')}</div><p>${hcL('Mengulang tes tanpa belajar lagi tidak ada gunanya, jadi kujelaskan dulu dengan cara yang berbeda.', 'Repeating a test without relearning is pointless, so let me explain them another way first.')}</p>`, { ex: 'happy', g: 'nod', b: hcL('Kita bereskan ini dulu, pelan-pelan.', 'Let’s fix these first, slowly.') }));
    for (let a = 0; a < ws.length; a += 2) { const g = ws.slice(a, a + 2); g.forEach(v => { const near = L.vocab.filter(x => x !== v && x.py && v.py && ([...x.hz].some(c => v.hz.includes(c)) || hcBare(x.py) === hcBare(v.py))).slice(0, 2); out.push(hcSay(hcWordHTML(n, v, 1) + (near.length ? `<p class="hc-note">${hcL('Jangan tertukar dengan', 'Don’t mix up with')} ${near.map(x => `<span class="hz">${esc(x.hz)}</span> (${esc(x.py)}, ${esc(hcTr(x))})`).join(', ')}.</p>` : ''), { w: v, n, say: v.hz, ex: 'think', b: hcL('Perhatikan bagian hurufnya, lalu ucapkan: ', 'Look at its parts, then say: ') + v.hz })); }); shuffle(g).forEach(v => out.push(hcQWord(n, v, 'mean'))); shuffle(g).forEach(v => out.push(hcQWord(n, v, 'hz'))); }
    gi.forEach(i => hcTeachAgain(n, L, i, out));
  } else {                                                                                 // cek penguasaan: dicampur, yang paling lemah dulu
    const wk = shuffle(L.vocab).sort((a, b) => hcKc('w:' + a.hz) - hcKc('w:' + b.hz)).slice(0, 4).map(v => hcQWord(n, v, v.ex && v.ex.zh.includes(v.hz) && hcKc('w:' + v.hz) > 0.4 ? 'cloze' : 'hz'));
    const gk = L.grammar.map((g, i) => [i, hcKc('g:' + n + ':' + i)]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(([i], k) => (k % 2 && hcQTrap(n, i)) || shuffle(hcGramQs(n, i))[0] || hcQTrap(n, i)).filter(Boolean); const dl = hcQMcq(n, shuffle(L.mcq)[0]);
    out.push(hcSay(`<p>${hcL('Sekitar 9 soal campuran. Aku pilih dari bagian yang paling sering kamu ragukan. Yang salah langsung kita bahas dan kutanyakan lagi.', 'About 9 mixed questions, chosen from what you are least sure about. We will go over any mistakes right away.')}</p>`, { ex: 'joy', b: hcL('Saatnya buktikan!', 'Time to prove it!') })); const a = shuffle(wk), b = shuffle([...gk, dl]); for (let k = 0; k < Math.max(a.length, b.length); k++) { if (a[k]) out.push(a[k]); if (b[k]) out.push(b[k]); }
  }
  return out;
}

/* ---------- jalannya kelas ---------- */
function hcStart(n, uk) {
  const L = KL(n); if (!L) return; const u = /^x:\d+$/.test(uk) && HC_AJX[+uk.slice(2)] ? hcXUnit(+uk.slice(2)) : /^fk:/.test(uk) ? hcFkUnit(uk) : uk === 're' && hcReList(n).length ? hcReUnit() : hcUnits(n).find(x => x.k === uk) || (L.course === 'x' ? null : hcChStat(n).next); if (!u) return; hushAll(); if (L.course === 'sd' && u.xi === undefined) { hcS().last = n; if (hcS().skip) delete hcS().skip[n]; } save();
  Object.assign(HC, { v: 'kelas', n, u, beats: [], i: 0, ans: null, more: 0, okN: 0, qN: 0, ms: 0, miss: [], fin: null, t0: Date.now(), ts: Date.now(), pk: -1, qa: [] }); HC.beats = hcTune(n, u, hcBuild(n, u)); if (!HC.beats.length) { HC.v = 'home'; return render(); } HV.warm(HC.beats.flatMap(b => [b.say, b.auto, b.zh, b.w && b.w.hz])); hcEnter();
}
const hcBeat = () => HC.beats[HC.i] || null;
function hcEnter() {
  const b = hcBeat(); HC.ans = null; HC.more = 0; HC.t0 = Date.now();
  if (b) { if (b.t === 'say') { HC.expr = b.ex || 'happy'; HC.bub = b.b || ''; if (b.w && b.w.wid !== undefined && !S.cards[b.w.wid]) { introduce(b.w.wid); dayRec().new++; } if (b.hz) { const m = hcSeenHz(); b.hz.forEach(c => { m[c] = 1; }); } } else { HC.expr = b.t === 'speak' ? 'joy' : b.t === 'free' ? 'happy' : 'think'; HC.bub = b.t === 'free' && b.q.pr ? hcL('Giliranmu! Tulis kalimat tentang dirimu.', 'Your turn! Write one about yourself.') : b.t === 'free' ? `${HC.react || ''}<span class="hz">${esc(b.q.q)}</span> <small>${esc(b.q.qpy)}</small>` : b.t === 'speak' ? (b.role ? hcL(`Kita main peran. Kamu jadi ${b.role}!`, `Role-play: you are ${b.role}!`) : hcL('Giliranmu bicara!', 'Your turn to speak!')) : hcCoach(b); b.pick = []; b.bad = -1; } }
  hcPaint(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  if (b && b.g) hcGest(b.g); const au = b && (b.t === 'say' ? b.say : b.t === 'q' || b.t === 'free' ? b.auto : b.t === 'speak' ? (b.cue && b.cue.zh !== b.zh ? b.cue.zh : b.zh) : ''); if (au && S.settings.autoplay !== false) { clearTimeout(HC.st); HC.st = setTimeout(() => hcSpeak(au), 420); }
}
function hcScore(b, ok) {
  const ms = Date.now() - HC.t0; HC.win.push(ok ? 1 : 0); if (HC.win.length > 8) HC.win.shift();
  if (!b.redo) { HC.qN++; if (ok) HC.okN++; } hcKc(b.kc, ok, b.redo || (b.opts && b.opts.length === 2)); try { hcNoteQ(b, ok, ms, HC.pk); recAnswer(b.ty || 'mc_mean', ok, ms); } catch (e) { console.warn('catatan', e); }
  const day = dayRec(); day[ok ? 'ok' : 'bad']++; if (b.ty === 'listen' && ok) day.listen = (day.listen || 0) + 1; if (b.t === 'build' || b.ty === 'cloze') day.sent = (day.sent || 0) + 1;
  if (b.wi !== undefined && !b.redo) grade(b.wi, ok, ms > 9000 ? 'slow' : 'fast');
  if (ok) { addXP(b.t === 'build' ? 6 : 4); } else { HC.miss.push(b.kc); /* tanya lagi setelah 2–3 langkah, dengan bentuk soal yang berbeda */
    let r = null; if (b.v) r = b.n === HC_NF ? hcQWordX(b.v, b.mode === 'mean' ? 'hz' : 'mean') : hcQWord(b.n, b.v, b.mode === 'mean' ? 'hz' : 'mean'); else if (b.t === 'build') r = Object.assign({}, b, { pool: shuffle(b.pool.slice()), pick: [] }); else if (b.t === 'free') r = null; else if (!b.fix) { const ix = shuffle(b.opts.map((_, j) => j)); r = Object.assign({}, b, { opts: ix.map(j => b.opts[j]), a: ix.indexOf(b.a), diag: j => b.diag(ix[j]), hint: b.hint && (j => b.hint(ix[j])) }); }
    if (r && (b.rn || 0) < 2) { delete r.try; r.redo = 1; r.rn = (b.rn || 0) + 1; HC.beats.splice(Math.min(HC.beats.length, HC.i + 3), 0, r); } }
  const pc = hcPace(); if (pc !== HC.pc) { HC.pc = pc; HC.note = pc === 'pelan' ? hcL('Aku pelankan temponya dan tambah penjelasan ya.', 'I’ll slow down and explain more.') : pc === 'ringkas' ? hcL('Kamu cepat paham! Penjelasannya kuringkas.', 'You’re quick! I’ll keep it shorter.') : ''; } else HC.note = '';
  /* sudah jelas menguasai → soal mudah berikutnya untuk butir yang sama dilewati */
  if (ok && pc === 'ringkas' && hcKc(b.kc) > 0.9) { const j = HC.beats.findIndex((x, q) => q > HC.i + 1 && x.t === 'q' && x.kc === b.kc && !x.redo); if (j > 0 && HC.beats.slice(HC.i + 1).filter(x => x.t !== 'say').length > 3) HC.beats.splice(j, 1); }
}
/* pilihan ganda: salah pertama tidak langsung dibocorkan, tapi diberi petunjuk dan satu kesempatan lagi */
function hcPick(k) {
  const b = hcBeat(); if (!b || HC.ans || b.try === k) return; const ok = k === b.a; HC.pk = k;
  if (!ok && !b.guess && !b.fix && b.opts.length > 2 && b.try === undefined) { hcScore(b, false); b.try = k; FX.play('bad'); HC.expr = 'think'; HC.bub = hcL('Hampir. Baca petunjuknya, lalu coba sekali lagi.', 'Almost. Read the hint and try once more.'); hcGest('point'); save(); return hcPaint(); }
  hcAnswer(ok, k);
}
function hcAnswer(ok, k) {
  const b = hcBeat(); if (!b || HC.ans) return; HC.ans = { ok, k }; if (!b.guess && b.try === undefined) hcScore(b, ok); else if (b.guess) { HC.note = ''; addXP(2); }
  FX.play(ok ? 'ok' : b.guess ? 'tap' : 'bad');
  HC.expr = ok ? 'joy' : b.guess ? 'wow' : 'oops'; HC.bub = b.guess ? (ok ? hcL('Tebakanmu tepat!', 'Good guess!') : hcL('Menebak dulu bikin lebih ingat. Sekarang lihat kenapa.', 'Guessing first helps you remember. Now see why.')) : ok ? (b.try !== undefined ? hcL('Nah, itu dia! Petunjuknya terpakai.', 'There it is! The hint helped.') : hcPraise()) : hcL('Tidak apa-apa, justru di sini kita belajar.', 'No problem, this is where we learn.'); hcGest(ok ? (Math.random() < 0.35 ? 'jump' : 'nod') : b.guess ? 'point' : 'shake'); checkQuests(); save(); hcPaint(); if (b.say) { clearTimeout(HC.st); HC.st = setTimeout(() => hcSpeak(b.say), 650); }
}
/* jawaban bebas: diperiksa polanya, lalu dibahas; bukan dicocokkan huruf demi huruf */
function hcFree(raw) {
  const b = hcBeat(); if (!b || b.t !== 'free' || HC.ans) return; const v = String(raw || '').trim().slice(0, 80); if (!/[㐀-鿿]/.test(v)) { toast(hcL('Tulis dengan hanzi, atau tekan mikrofon lalu bicara.', 'Write in characters, or tap the mic and speak.'), 2600); return; }
  const c = hcCheck(v); const need = b.q.need || null, tpl = b.q.tpl || b.q.md || ''; const key = [...new Set([...tpl].filter(isHan))]; const lack = need ? need.filter(x => !c.zh.includes(x)) : []; const cov = need ? (lack.length ? 0 : 1) : key.length ? key.filter(x => c.zh.includes(x)).length / key.length : 1; b.lack = lack; const own = pbSeg(c.zh).filter(x => x.han && x.wi >= 0 && !tpl.includes(x.t) && /^(N|V|Vs|Vst)/.test(W[x.wi].o || '')).map(x => x.t)[0];
  const X = b.kc[0] === 'x' ? HC_AJX[+b.kc.slice(2)].x : b.kc[0] === 'g' && hcAj(+b.kc.split(':')[1], b.kc.split(':')[2]) ? hcAj(+b.kc.split(':')[1], b.kc.split(':')[2]).x : null; const nz = z => String(z).replace(/[^㐀-鿿]/g, ''); const cz = c.zh.split(/[，,。！？!?；]/).filter(Boolean); const xi = X && !X[4] ? cz.findIndex(z => nz(z) === nz(X[0])) : -1; if (X && !X[4] && (nz(c.zh) === nz(X[0]) || xi >= 0)) { c.errs = [{ id: X[2], en: X[3] }]; c.fix = xi >= 0 && cz.length > 1 ? c.zh.replace(cz[xi], X[1].replace(/[。！？!?]+$/, '')) : X[1]; }
  b.said = c; b.cov = cov; const ok = !c.errs.length && cov >= 0.5; HC.react = own ? `<span class="hz">喔，${esc(own)}！</span> ` : ''; b.say = c.fix || c.zh; b.redoable = 0; hcAnswer(ok, -1);
}
function hcMic() {
  const R0 = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R0) return toast(hcL('Browser ini belum mendukung input suara. Pakai Chrome, atau mikrofon di keyboard HP.', 'This browser has no speech input. Use Chrome or your keyboard’s mic.'), 3200); hushAll();
  try { const r = new R0(); r.lang = 'zh-TW'; r.interimResults = false; r.maxAlternatives = 1; HC.mic = 1; const m = document.querySelector('.hc-mic'); if (m) m.classList.add('on'); r.onresult = e => { const i = document.getElementById('hcfree'); if (i) i.value = (i.value + e.results[0][0].transcript).trim(); }; r.onend = r.onerror = e => { HC.mic = 0; const m2 = document.querySelector('.hc-mic'); if (m2) m2.classList.remove('on'); if (e && e.error === 'not-allowed') toast(hcL('Izin mikrofon ditolak. Aktifkan di pengaturan browser.', 'Microphone permission was denied.'), 3000); }; r.start(); } catch (e) { toast(hcL('Mikrofon tidak bisa dibuka.', 'Could not open the microphone.'), 2600); }
}
function hcPraise() { const z = [['答對了！', 'dá duì le', 'Benar!', 'Correct!'], ['很好！', 'hěn hǎo', 'Bagus!', 'Great!'], ['沒錯！', 'méi cuò', 'Tepat!', 'Exactly!'], ['太棒了！', 'tài bàng le', 'Hebat!', 'Awesome!'], ['厲害喔！', 'lì hài o', 'Jago ya!', 'Impressive!']]; const x = z[Math.floor(Math.random() * z.length)]; return `<span class="hz">${x[0]}</span> <small>${x[1]}</small> ${hcL(x[2], x[3])}`; }
function hcNext() { const d = Math.min(60000, Date.now() - HC.t0); dayRec().ms += d; HC.ms = (HC.ms || 0) + d; HC.pk = -1; if (HC.i + 1 >= HC.beats.length) return hcFinish(); HC.i++; hcEnter(); }
function hcFinish() {
  const { n, u } = HC; const sc = HC.qN ? Math.round(HC.okN / HC.qN * 100) : 100; hcStepDone(n, u.k, u.min, HC.ms || 0);
  if (KL(n).course === 'x') { if (u.done) u.done(sc); addXP(10); save(); const w = [...new Set(HC.miss)].filter(k => k.startsWith('w:')).map(k => ({ zh: k.slice(2) })).slice(0, 6); HC.fin = { sc, weak: w, st: null }; HC.v = 'usai'; HC.expr = sc >= 80 ? 'joy' : 'happy'; HC.bub = sc >= 80 ? hcL('Sip, ini sudah lebih kuat.', 'Nice, that’s stronger now.') : hcL('Tidak apa-apa. Ini kumunculkan lagi besok.', 'That’s fine. I’ll bring it back tomorrow.'); hcGest('nod'); return hcPaint(); }
  const c = hcCh(u.xi !== undefined ? hcLs()[14].n : n); const before = hcChStat(n).d; const re = Array.isArray(c.re) ? c.re : []; if (u.k === 're') c.re = re.filter(k => !(HC.reNow || []).includes(k)); else { c[u.k] = Math.max(c[u.k] || 0, sc); c.re = [...new Set([...re, ...HC.miss.filter(k => /^[wg]:/.test(k) && (k[0] === 'w' ? KL(n).vocab.some(v => v.hz === k.slice(2)) : k.startsWith('g:' + n + ':')))])].filter(k => hcKc(k) < 0.8).slice(-24); } hcSyncKb(n); const st = hcChStat(n); addXP(12); save();
  const weak = [...new Set(HC.miss)].map(k => { const [a, b, g] = k.split(':'); return a === 'w' ? { zh: b } : a === 'g' && KL(+b) ? { zh: hcTr(KL(+b).grammar[+g].t), g: +g } : a === 'x' ? { zh: hcL(...HC_AJX[+b].t), x: +b } : null; }).filter(Boolean).slice(0, 6);
  HC.fin = { sc, weak, st, fresh: st.d > before }; HC.v = 'usai'; HC.expr = sc >= 80 ? 'joy' : 'happy'; HC.bub = sc >= 90 ? hcL('Luar biasa! Kamu benar-benar paham.', 'Amazing! You really got it.') : sc >= HC_PASS ? hcL('Bagus! Bagian ini sudah aman.', 'Good! This part is safe.') : hcL('Sudah maju. Yang goyah kukumpulkan, nanti kujelaskan lagi dengan cara lain.', 'Progress! I’m collecting the shaky bits and will explain them another way.'); hcGest('jump'); if (sc >= 80) { try { confetti(); FX.play('level'); } catch (e) {} } hcPaint();
}

/* ---------- pemeriksa kalimat buatan murid ---------- */
function hcCheck(raw) {
  let simp = 0; const zh = [...String(raw)].map(c => { if (HC_S2T[c]) { simp = 1; return HC_S2T[c]; } return c; }).join('').replace(/\s+/g, '');
  const k = hcSeg(zh).filter(x => x.han).map(x => ({ t: x.t, nm: x.nm, wi: x.wi, p: x.wi >= 0 ? String(W[x.wi].o || '').split('/')[0] : '' })); const errs = []; let fix = zh;
  for (const [m, id, en, f] of HC_ERR) { const hit = typeof m === 'function' ? m(zh, k) : m.test(zh); if (!hit) continue; const y = f ? f(fix) : fix; errs.push({ id, en }); fix = y; if (errs.length >= 3) break; }
  return { zh, simp, errs, fix: errs.length && fix !== zh ? fix : '', unk: k.filter(x => x.wi < 0 && !x.nm).map(x => x.t) };
}
function hcCheckHTML(c) {
  return `${c.simp ? `<p class="hc-note">${hcL('Kamu menulis dengan huruf sederhana. Di Taiwan tulisannya', 'You used simplified characters. In Taiwan it is written')}: <span class="hz">${esc(c.zh)}</span></p>` : ''}${c.errs.length ? `<div class="hc-fb bad">${c.errs.map(e => `<p>${esc(hcL(e.id, e.en))}</p>`).join('')}${c.fix ? `<p><b>${hcL('Jadi', 'So')}:</b></p><div class="hc-sent">${hcSpk(c.fix)}<div class="hc-zh">${hcPyOf(c.fix) ? hcRuby(c.fix, hcPyOf(c.fix)) : `<span class="hz">${esc(c.fix)}</span>`}</div></div>` : ''}</div>` : ''}`;
}

/* ---------- 4. tanya Hacimi: mesin pencari atas isi app + pengenalan maksud ---------- */
const HC_STOP = new Set('yang di ke dan atau itu ini apa aku saya kamu kau dia nya dong sih ya deh kok bisa gimana bagaimana cara bilang bahasa mandarin mandarinnya artinya arti dari untuk dengan the a an is of to in how do i say what does mean chinese kalau kata kalimat tolong jelaskan jelasin'.split(' '));
let HC_IX = null;
function hcTok(s) { s = String(s || '').toLowerCase(); const out = (s.match(/[a-zà-ỹ0-9]+/g) || []).filter(x => !HC_STOP.has(x) && x.length > 1); const h = [...s].filter(isHan); h.forEach((c, k) => { out.push(c); if (h[k + 1]) out.push(c + h[k + 1]); }); return out; }
function hcIndex() {
  if (HC_IX) return HC_IX; const D = [], seen = new Set();
  const add = (k, zh, py, id, en, src, x) => { if (!zh && !id) return; const key = k + zh; if (seen.has(key)) return; seen.add(key); D.push({ k, zh, py, id: id || en || '', en: en || id || '', src, x }); };
  KLS.forEach(L => { const s = (L.course === 'sd' ? hcL('Bab ', 'Ch. ') : lnShort(L.n) + ' ') + (L.course === 'sd' ? L.num : ''); L.vocab.forEach(v => add('w', v.hz, v.py, v.id, v.en, s, { wi: v.wid, n: L.n })); L.dialog.forEach(l => add('s', l.zh, l.py, l.id, l.en, s)); L.grammar.forEach((g, i) => { add('g', g.form, '', (g.t && g.t.id || '') + '. ' + (g.note && g.note.id || ''), (g.t && g.t.en || '') + '. ' + (g.note && g.note.en || ''), s, { n: L.n, gi: i, sd: L.course === 'sd' }); (g.ex || []).forEach(e => { if (!/[AB]：/.test(e.zh)) add('s', e.zh, e.py, e.id, e.en, s); }); }); (L.reorder || []).forEach(r => add('s', r.chunks.join('') + r.end, r.py, r.id, r.en, s)); });
  A2.forEach(w => add('w', w.w, w.p, w.m && w.m[0], w.m && w.m[1], 'TOCFL', { wi: w.i }));
  GRAM2.forEach(g => { add('g', g.form, '', g.name[0] + '. ' + g.gloss[0], g.name[1] + '. ' + g.gloss[1], hcL('Tata bahasa', 'Grammar'), { b1: g.k }); (g.ex || []).forEach(e => add('s', e[0], e[1], e[2], e[3], hcL('Tata bahasa', 'Grammar'))); });
  CONV.forEach(c => c.lines.forEach(l => add('s', l.zh, l.py, l.id, l.en, hcL('Percakapan', 'Conversation')))); (PBD || []).forEach(p => p.lines.forEach(l => add('s', l.zh, l.py, l.id, l.en, hcL('Paket Harian', 'Daily Packs'))));
  SLANG.forEach(s => add('sl', s.zh, s.py, s.p.id + '. ' + s.n.id, s.p.en + '. ' + s.n.en, 'Slang')); Object.keys(HC_BAB).forEach(b => HC_BAB[b].tw.forEach(x => add('sl', x[0], x[1], x[2] + '. ' + x[5], x[3] + '. ' + x[6], hcL('Taiwan sekarang', 'Taiwan now'))));
  HC_AJX.forEach((A, i) => { add('g', A.f, '', A.t[0] + '. ' + A.a[0], A.t[1] + '. ' + A.a[1], hcL('Pola menuju A2', 'Patterns to A2'), { xi: i }); A.e.map(e => e.split('|')).forEach(e => add('s', e[0], hcPyOf(e[0]), e[1], e[2], hcL('Pola menuju A2', 'Patterns to A2'))); });
  Object.keys(HC_PLUS).forEach(b => hcPlusV(b).forEach(v => { add('w', v.hz, v.py, v.id, v.en, hcL('Pelengkap Bab ', 'Extra, Ch. ') + b, { wi: v.wid }); add('s', v.ex.zh, v.ex.py, v.ex.id, v.ex.en, hcL('Pelengkap Bab ', 'Extra, Ch. ') + b); }));
  hcTIndex(add);
  const inv = new Map(); D.forEach((d, i) => { const tk = [...new Set(hcTok(d.zh + ' ' + d.id + ' ' + d.en))]; d.len = tk.length; tk.forEach(x => { let l = inv.get(x); if (!l) inv.set(x, l = []); l.push(i); }); }); return (HC_IX = { D, inv, pb: !!PBD });
}
function hcFind(q, kinds, lim = 5, boost) {
  if (HC_IX && !HC_IX.pb && PBD) HC_IX = null; const { D, inv } = hcIndex(); const sc = new Map(); const tk = [...new Set(hcTok(q))]; if (!tk.length) return []; let max = 0;
  tk.forEach(x => { let l = inv.get(x); let f = 1; if (!l && x.length > 4 && !isHan(x[0])) { const y = [...inv.keys()].find(z => z.length > 3 && (z.startsWith(x.slice(0, -1)) || x.startsWith(z) && z.length > 4)); if (y) { l = inv.get(y); f = 0.7; } } const idf = Math.log(1 + D.length / (1 + (l ? l.length : 0))); max += idf; (l || []).forEach(i => sc.set(i, (sc.get(i) || 0) + idf * f)); });
  return [...sc].filter(([i]) => !kinds || kinds.includes(D[i].k)).map(([i, s]) => [D[i], s / max * (1.25 - Math.min(0.45, D[i].len / 60)) * (boost ? boost(D[i]) : 1)]).sort((a, b) => b[1] - a[1]).slice(0, lim);
}
const hcRow = d => hcSent(d.zh, d.py, hcL(d.id, d.en)) + `<div class="hc-src">${esc(d.src || '')}</div>`;
function hcFindVoc(hz) { for (const L of [...hcLs(), ...KLS]) { const v = L.vocab.find(x => x.hz === hz); if (v) return [L.n, v]; } return null; }
function hcWordAns(hz) {
  const f = hcFindVoc(hz); if (f) return hcWordHTML(f[0], f[1], 1); const wi = pbWi(hz); if (wi < 0) return ''; const w = W[wi]; const ex = hcFind(hz, ['s'], 12).map(x => x[0]).filter(d => d.zh.includes(hz)).slice(0, 2);
  return hcWordHTML(hcLs()[0].n, { hz: w.w, py: w.p, y: w.y, pos: w.o, id: w.m && w.m[0], en: w.m && w.m[1], tl: w.m && w.m[2] }, 1) + ex.map(hcRow).join('');
}
const hcAct = (l, a, v, n) => `<button class="btn sec small" data-a="${a}"${v !== undefined ? ` data-v="${esc(v)}"` : ''}${n !== undefined ? ` data-n="${n}"` : ''}>${esc(l)}</button>`;
function hcGramAns(d) {
  if (d.x && (d.x.xi !== undefined || (d.x.sd && HC_AJ[KL(d.x.n).num + '.' + d.x.gi]))) return hcAjAns(d); if (d.x && d.x.gi !== undefined) { const g = KL(d.x.n).grammar[d.x.gi]; const ex = g.ex.flatMap(hcSplitAB).slice(0, 2); return `<h3>${esc(hcTr(g.t))}</h3>${hcFormEx(g.form) ? '' : `<p><span class="hc-pat hz">${esc(hcFormT(g.form))}</span></p>`}<p>${esc(hcTr(g.note))}</p>${ex.map(x => hcSent(x.zh, x.py, x.tr, { parse: 1, max: 1 })).join('')}<div class="hc-src">${esc(d.src)}</div>${d.x.sd ? `<div class="hc-acts">${hcAct(hcL('Belajar pola ini', 'Study this pattern'), 'hcgo', 'g:' + d.x.gi, d.x.n)}</div>` : ''}`; }
  const g = GRAM2.find(x => x.k === d.x.b1); return `<h3 class="hz">${esc(g.form)}</h3><p>${esc(hcL(g.gloss[0], g.gloss[1]))}</p>${g.ex.slice(0, 2).map(e => hcSent(e[0], e[1], hcL(e[2], e[3]), { parse: 1, max: 1 })).join('')}`;
}
const hcVsHTML = x => `<h3 class="hz">${x[0].map(esc).join(' · ')}</h3><p>${esc(hcL(x[1], x[2]))}</p>${x.slice(3).map(e => hcSent(e[0], e[1] || hcPyOf(e[0]), hcL(e[2], e[3]))).join('')}`;
/* "kapan pakai 得?" → pola yang memuat kata itu, bukan sekadar kartu kata */
function hcGramWord(hs) {
  const c = [...new Set([...hs.join('')])]; const ps = HC_PAT.filter(p => { const k = [...p[1]].filter(isHan); return k.length && c.every(x => k.includes(x)); }); const gs = hcIndex().D.filter(d => d.k === 'g' && c.every(x => d.zh.includes(x) || d.id.split('. ')[0].includes(x))).sort((a, b) => (b.x && b.x.sd ? 2 : b.x && b.x.xi !== undefined ? 1 : 0) - (a.x && a.x.sd ? 2 : a.x && a.x.xi !== undefined ? 1 : 0) || new Set([...a.zh].filter(isHan)).size - new Set([...b.zh].filter(isHan)).size); if (!ps.length && !gs.length) return '';
  const vs = HC_VS.find(x => hs.length === 1 && x[0].includes(hs[0]));
  return `${gs[0] && gs[0].x && (gs[0].x.xi !== undefined || gs[0].x.sd) ? '' : `<h3 class="hz">${esc(hs.join(' … '))}</h3>`}${(gs.length ? [] : ps).slice(0, 3).map(p => `<p><span class="hc-pat hz">${esc(hcPt(p[1]))}</span> ${esc(hcL(p[3], p[4]))}</p>`).join('')}${gs[0] ? hcGramAns(gs[0]) : ''}${gs.length > 1 ? `<div class="hc-acts">${gs.slice(1, 4).filter(d => d.x && d.x.sd).map(d => hcAct(d.src + ': ' + hcTr(KL(d.x.n).grammar[d.x.gi].t).slice(0, 44), 'hcgo', 'g:' + d.x.gi, d.x.n)).join('')}</div>` : ''}${vs ? `<p class="hc-note">${hcL('Sering tertukar:', 'Often confused:')}</p>${hcVsHTML(vs)}` : ''}`;
}
function hcAsk(q0) {
  const q = String(q0 || '').trim().slice(0, 200); const l = q.toLowerCase(); const hz = (q.match(/[㐀-鿿]+/g) || []); const R = (h, ex, say) => ({ q, h, ex: ex || 'happy', say }); let m;
  const b = HC.v === 'kelas' ? hcBeat() : null; const ctx = b ? (b.say || (b.cue && b.zh) || b.zh || '') : '';
  if ((m = l.match(/(?:bab|lesson|pelajaran|chapter)\s*(\d{1,2})/)) && +m[1] >= 1 && +m[1] <= 15) { const L = hcLs().find(x => x.num === +m[1]); const st = hcChStat(L.n); return R(`<h3>${hcL('Bab', 'Chapter')} ${L.num} · <span class="hz">${esc(L.title.zh)}</span></h3><p>${esc(hcTr(L.title))}. ${esc(hcTr(L.goal))}</p><p>${hcL('Pola utama', 'Key patterns')}: ${L.grammar.map(g => esc(hcTr(g.t))).join('; ')}</p><div class="hc-acts">${st.next ? hcAct(hcL('Mulai: ', 'Start: ') + t(st.next.ti), 'hcgo', st.next.k, L.n) : ''}${hcAct(hcL('Lihat isi bab', 'See chapter'), 'hcbab', L.n)}</div>`, 'wave'); }
  if (hz.length && /(ingat|hafal|bentuk|huruf|hanzi|goresan|cerita|remember|memor|shape|character)/.test(l)) { const cs = [...new Set([...hz.join('')])].filter(c => HC_HZ[c] || charStory(c) || charParts(c).length).slice(0, 3); if (cs.length) return R(cs.map(c => hcShape(c)).join(''), 'think', cs.join('')); }
  if (/(beda|perbedaan|bedanya|difference|versus|\bvs\b|atau)/.test(l) && hz.length >= 2 && !HC_VS.some(x => hz.every(h => x[0].includes(h)))) { const tw = HC_KEMBAR.find(x => hz.every(h => h.length === 1 && x[0].includes(h))); if (tw) return R(`<p class="hc-core">${hcEm(hcL(tw[1], tw[2]))}</p>${hz.slice(0, 3).map(c => hcShape(c, { twin: false })).join('')}`, 'think', hz.join('')); }
  if (/(beda|perbedaan|bedanya|difference|versus|\bvs\b|atau)/.test(l) && hz.length >= 2) { const vs = HC_VS.map(x => [x, hz.filter(h => x[0].includes(h)).length]).filter(x => x[1] >= 2).sort((a, c) => c[1] - a[1])[0]; if (vs) return R(hcVsHTML(vs[0]), 'think', vs[0][3][0]); }
  if (/(beda|perbedaan|difference|versus|\bvs\b)/.test(l) && hz.length >= 2) { const [a, c] = hz; const wa = hcWordAns(a), wc = hcWordAns(c); const g = hcFind(a + ' ' + c, ['g'], 6).map(x => x[0]).find(d => d.zh.includes(a) && (d.zh.includes(c) || d.id.includes(c))) || hcFind(a + ' ' + c, ['g'], 1).map(x => x[0]).find(d => (d.zh + d.id).includes(a) && (d.zh + d.id).includes(c)); if (wa || wc) return R(`${g ? hcGramAns(g) : ''}<div class="hc-two"><div>${wa || esc(a)}</div><div>${wc || esc(c)}</div></div>`, 'think'); }
  if (b && !hz.length && /^(kenapa|mengapa|maksud|jelas|why|explain|bingung|nggak paham|gak paham|tidak paham|ga ngerti|belum paham)/.test(l) && ctx) { const full = b.w ? hcWordHTML(b.n, b.w, 1) : hcSent(ctx, b.py || '', b.tr || '', { parse: 1, num: hcNum(HC.n), max: 4 }); return R(`<p>${hcL('Kita lihat lagi dari dekat.', 'Let’s look closer.')}</p>${full}`, 'think', ctx); }
  if (hz.length && hz.join('').length <= 6 && /(kapan|pakai|dipakai|fungsi|guna|kenapa|mengapa|pola|rumus|aturan|grammar|when|why|use|how)/.test(l)) { const g = hcGramWord(hz); if (g) return R(g, 'think'); }
  if (hz.length) { const s = hz.join(''); const wi = pbWi(s); if (wi >= 0 || hcFindVoc(s)) return R(hcWordAns(s), 'happy', s); if ([...s].length <= 2) { const gm = hcFind(q, ['g'], 1)[0]; if (gm && gm[0].zh.includes(s)) return R(hcGramAns(gm[0]), 'happy', s); } const sg = q.match(/[㐀-鿿，。？！、…]+/)[0]; const hit = hcIndex().D.find(d => d.k === 's' && d.zh.replace(/[，。？！、]/g, '') === s); const ps = hcPats(sg, 99, 4); const ck = hit || [...s].length < 3 ? { errs: [], zh: sg } : hcCheck(sg); return R(`${hcCheckHTML(ck)}${hit ? hcSent(hit.zh, hit.py, hcL(hit.id, hit.en)) : `<div class="hc-sent">${hcSpk(sg)}<div class="hc-zh hz">${esc(sg)}</div></div>`}${hcParse(sg, { max: 4 })}${hit || ck.errs.length ? '' : `<p class="hc-note">${hcL('Aku tidak menemukan kesalahan yang umum di kalimat ini. Pemeriksaanku memakai aturan, jadi untuk nuansa halus tetap tanyakan ke gurumu.', 'I found none of the common mistakes here. My check is rule-based, so ask your teacher about finer nuance.')}</p>`}`, ck.errs.length ? 'think' : 'joy', ck.fix || sg); }
  if (/(rencana|hari ini|mulai dari|belajar apa|plan|today|what should)/.test(l)) { const P = hcPlan().slice(0, 3); return R(`<p>${hcL('Urutan yang kusarankan sekarang:', 'My suggested order right now:')}</p>${P.map((p, k) => hcPlanRow(p, k)).join('')}`, 'joy'); }
  if (/(lemah|kelemahan|salah terus|sering salah|weak|progres|kemajuan)/.test(l)) return R(hcReport(), 'think');
  if (/(gaul|slang|tren|trend|kekinian|viral)/.test(l)) { const c = hcNum(hcCur()) || 1, B = HC_BAB[c]; return R(`<p>${hcL('Yang dipakai orang Taiwan sekarang, cocok dengan Bab ', 'What people in Taiwan say now, matching Chapter ')}${c}:</p>${B.tw.map(x => hcSent(x[0], x[1], hcL(x[2] + '. ' + x[5], x[3] + '. ' + x[6]))).join('')}<div class="hc-acts">${hcAct('Slang Taiwan', 'goto', 'slang')}</div>`, 'joy'); }
  if (/^(buka|open|main|ke menu|menu)\b/.test(l)) { const w = l.replace(/^(buka|open|main|ke menu|menu)\s*/, ''); const r = ROUTES.find(x => w && (t(x[2]).toLowerCase().includes(w) || x[0] === w)) || ROUTES.find(x => w && t(ROUTE_DESC[x[0]] || '').toLowerCase().includes(w)); if (r) return R(`<p>${esc(t(r[2]))}: ${esc(t(ROUTE_DESC[r[0]] || ''))}</p><div class="hc-acts">${hcAct(hcL('Buka', 'Open'), 'goto', r[0])}</div>`, 'joy'); }
  const say = /(cara bilang|gimana bilang|bilang apa|mandarinnya|bahasa mandarin|how do (i|you) say|terjemah|artinya apa|kalau mau)/.test(l); const gr = /(kapan|pola|grammar|tata bahasa|rumus|aturan|pakai|when|rule|use)/.test(l); const body = l.replace(/(cara|gimana|bagaimana|bilang|mandarinnya|bahasa mandarin|dalam|how do (i|you) say|in chinese)/g, ' ');
  if (gr && !say) { const g = hcFind(body, ['g'], 1)[0]; if (g && g[1] > 0.4) return R(hcGramAns(g[0]), 'happy'); }
  const wd = hcFind(body, ['w'], 6).filter(x => hcTok(x[0].id + ' ' + x[0].en).length); const ex = wd.find(x => { const w = shortMean(hcL(x[0].id, x[0].en)).toLowerCase().split(/[,;/]\s*/); return hcTok(body).join(' ') === hcTok(w[0]).join(' ') || w.some(y => hcTok(y).join(' ') === hcTok(body).join(' ')); }); const ss = hcFind(body, ['s', 'sl'], 3).filter(x => x[1] > 0.42);
  if (ex) return R(hcWordAns(ex[0].zh) + (ss.length ? `<p class="hc-note">${hcL('Dipakai di kalimat:', 'In sentences:')}</p>${ss.slice(0, 2).map(x => hcRow(x[0])).join('')}` : ''), 'joy', ex[0].zh);
  if (ss.length) return R(`<p>${hcL('Yang paling mendekati di materimu:', 'Closest in your materials:')}</p>${ss.map(x => hcRow(x[0])).join('')}${hcParse(ss[0][0].zh, { max: 2 })}`, 'joy', ss[0][0].zh);
  const g2 = hcFind(body, ['g'], 1)[0]; if (g2 && g2[1] > 0.45) return R(hcGramAns(g2[0]), 'happy');
  if (wd[0] && wd[0][1] > 0.5) return R(hcWordAns(wd[0][0].zh), 'happy', wd[0][0].zh);
  return R(`<p>${hcL('Aku belum punya bahan tentang itu, jadi aku tidak mau mengarang. Coba tanya seperti ini:', 'I have nothing on that, and I won’t make it up. Try asking like this:')}</p><div class="hc-chips q">${hcSugs().map(s => `<button data-a="hcq" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>`, 'oops');
}
function hcSugs() { const L = KL(hcCur()); const k = L.grammar.map(g => [...new Set([...g.form].filter(isHan))].join('')).filter(x => x.length === 1)[0] || (HC_PAT.find(p => p[2] === L.num && [...p[1]].filter(isHan).length) || ['', ''])[1]; const v = L.vocab[Math.floor(L.vocab.length / 3)]; return [k ? hcL('Kapan pakai ' + k + '?', 'When do I use ' + k + '?') : '', hcL('Apa arti ' + v.hz + '?', 'What does ' + v.hz + ' mean?'), hcL('Cara ingat huruf ' + (HC_HZ[[...v.hz][0]] ? [...v.hz][0] : '請'), 'How to remember ' + (HC_HZ[[...v.hz][0]] ? [...v.hz][0] : '請')), hcL('Beda 不 dan 沒', 'Difference 不 vs 沒'), hcL('Cek kalimatku: 我是很忙', 'Check: 我是很忙'), hcL('Cara bilang “berapa harganya”', 'How do I say “how much”'), hcL('Bahasa gaul terbaru', 'Latest slang'), hcL('Aku lemah di apa?', 'What am I weak at?')].filter(Boolean); }
function hcReport() {
  const kc = hcS().kc; const e = Object.entries(kc).filter(x => x[1][1] >= 1 && x[1][0] < 0.85); const w = e.filter(x => x[0][0] === 'w').sort((a, b) => a[1][0] - b[1][0]).slice(0, 6), g = e.filter(x => x[0][0] === 'g').sort((a, b) => a[1][0] - b[1][0]).slice(0, 3); const tc = toneConfusion(), wt = weakestType(); const pc = x => Math.round(x * 100) + '%'; const P = [];
  if (g.length) P.push(`<p><b>${hcL('Pola yang masih goyah', 'Shaky patterns')}</b></p>${g.map(([k, v]) => { const [, n, i] = k.split(':'); const G0 = KL(+n) && KL(+n).grammar[+i]; return G0 ? `<div class="hc-bar"><span>${esc(hcTr(G0.t))}</span><i><u style="width:${pc(v[0])}"></u></i><b>${pc(v[0])}</b></div>` : ''; }).join('')}`);
  if (w.length) P.push(`<p><b>${hcL('Kata yang perlu diulang', 'Words to review')}</b></p><div class="hc-chips">${w.map(([k]) => `<button data-a="hcq" data-v="${esc(k.slice(2))}" class="hz">${esc(k.slice(2))}</button>`).join('')}</div>`);
  if (tc) P.push(`<p>${hcL(`Nada ${tc.a} sering kamu kira nada ${tc.b}.`, `You often hear tone ${tc.a} as tone ${tc.b}.`)}</p>`); if (wt && wt.acc < 0.85) P.push(`<p>${hcL('Jenis soal terlemah', 'Weakest question type')}: ${esc(t(TYPE_NAME[wt.k] || wt.k))} (${pc(typeAcc(wt.k) ?? wt.acc)}).</p>`);
  return P.length ? P.join('') : Object.keys(kc).length >= 12 ? `<p>${hcL('Sejauh ini tidak ada yang goyah. Semua kata dan pola yang kita bahas sudah di atas 85%.', 'Nothing shaky so far. Everything we covered is above 85%.')}</p>` : `<p>${hcL('Belum cukup data. Selesaikan satu bagian denganku dulu, nanti aku bisa membaca pola kesalahanmu.', 'Not enough data yet. Finish one part with me and I can read your error patterns.')}</p>`;
}

/* ---------- suara, bibir, gerak ---------- */
const hcSeq = zh => [...String(zh)].filter(isHan).map(c => { const b = finalOf(charBase(c) || 'a'); const v = b.replace(/[^aeiouü]/g, ''); return v.includes('a') ? 'a' : v.includes('o') ? 'o' : v.includes('ü') || v.includes('u') ? 'u' : v.includes('e') ? 'e' : 'i'; });
function hcSpeak(zh, slow) {
  const s = String(zh || '').trim(); if (!s) return; const rate = slow ? 0.55 : S.settings.rate || 0.85; const sq = hcSeq(s); const hv = HC.h3 && sq.length && HV.dur(s, rate); if (hv) HV.hook(s, ms => { if (HC.h3) HC.h3.talk((ms || sq.length * 235 / rate) + 80, sq); }); try { TTS.speak(s, rate); } catch (e) {} clearInterval(HC.tk); if (HC.h3 && sq.length) { if (!hv) HC.h3.talk(sq.length * 235 / rate + 150, sq); let seen = 0, k = 0; HC.tk = setInterval(() => { k++; const on = TTS.ok && speechSynthesis.speaking; if (on) seen = 1; if ((seen && !on) || k > 60) { clearInterval(HC.tk); if (seen && HC.h3) HC.h3.hush(); } }, 200); }
}
const hcGest = g => { if (HC.h3) HC.h3.gest(g); };
function hcMount() {
  const st = document.getElementById('hc3'); if (!st) return; const flat = () => { st.innerHTML = `<div class="hc-2d">${mascot(HC.expr, 190)}</div>`; };
  if (HC.fail) return flat(); if (HC.h3) { if (HC.cv.parentNode !== st) { st.innerHTML = ''; st.appendChild(HC.cv); } HC.h3.set(HC.expr); return; } flat();
  if (window.HC3D) { try { const cv = document.createElement('canvas'); cv.className = 'hc-cv'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Hacimi'); st.innerHTML = ''; st.appendChild(cv); const h = HC3D.mount(cv, { mascot, expr: HC.expr, fit: 84, onTap: hcTap, onBad: () => { HC.h3 = null; HC.cv = null; HC.fail = 1; console.warn('hacimi 3d: warna GPU tidak sesuai, pakai gambar asli'); if (ROUTE === 'hacimi') hcMount(); }, onLost: () => { HC.h3 = null; HC.cv = null; setTimeout(() => { if (ROUTE === 'hacimi') hcMount(); }, 400); } }); if (!h.ok) throw new Error('webgl'); HC.h3 = h; HC.cv = cv; } catch (e) { HC.fail = 1; console.warn('hacimi 3d', e); flat(); } return; }
  if (HC.ld) return; HC.ld = 1; const s = document.createElement('script'); s.src = 'hacimi3d.js?v=k170'; s.onload = () => { HC.ld = 0; if (ROUTE === 'hacimi') hcMount(); }; s.onerror = () => { HC.ld = 0; HC.fail = 1; s.remove(); }; document.head.appendChild(s);
}
function hcTap() { FX.play('tap'); hcGest(['jump', 'wave', 'nod', 'spin'][Math.floor(Math.random() * 4)]); HC.bub = esc(t(POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)])); const b = document.querySelector('.hc-bub'); if (b) { b.innerHTML = HC.bub; b.hidden = false; } }

/* ---------- tampilan ---------- */
const hcPlanRow = (p, k) => `<button class="hc-pl${k === 0 ? ' top' : ''}" data-a="${p.a}"${p.v ? ` data-v="${esc(p.v)}"` : ''}${p.n ? ` data-n="${p.n}"` : ''}>${TILE(p.ic, 'tint c' + (k + 1))}<span class="grow"><b>${esc(t(p.ti))}</b>${p.sub ? `<em class="${/[一-鿿]/.test(p.sub) ? 'hz' : ''}">${esc(p.sub)}</em>` : ''}<small>${esc(p.why)}</small></span><i>±${p.min}′</i></button>`;
function hcHome() {
  const g = hcGoal(), nw = !g && !hcS().tp; return `${nw ? hcPetaCard() : ''}${hcSesiCard()}${nw ? '' : hcPetaCard()}${typeof hcSuaraCard === 'function' ? hcSuaraCard() : ''}${hcSiapCard()}${hcCatatCard()}${hcAskBox()}${hcMateri()}${hcMenus()}`;
}
const hcAskBox = () => `<section class="card glass hc-c hc-ask"><h2>${hcL('Tanya Hacimi', 'Ask Hacimi')}</h2><form class="hc-f" data-hcf="1"><input class="inp" id="hcq" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${esc(hcL('Kata, kalimat, atau tata bahasa…', 'A word, sentence or grammar…'))}"><button class="btn pri" type="submit" aria-label="${esc(hcL('Kirim', 'Send'))}">${ICON('chevron')}</button></form>${HC.qa.length ? '' : `<div class="hc-chips q">${hcSugs().slice(0, HC.v === 'home' ? 6 : 2).map(s => `<button data-a="hcq" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}<div class="hc-qa" aria-live="polite">${HC.qa.map(x => `<div class="hc-qx"><p class="me">${esc(x.q)}</p><div class="an">${x.h}</div></div>`).join('')}</div></section>`;
function hcBabV() {
  const L = KL(HC.n), s = hcChStat(HC.n), B = L.T ? null : HC_BAB[L.num], T = L.T, sk = !T && (hcS().skip || {})[L.n] && !s.khatam; const ujian = T ? '' : `<button class="btn ${s.next ? 'sec wide' : 'pri big wide'}" data-a="hcexam" data-n="${L.n}">${ICON('crown')} ${s.next ? hcL('Sudah bisa? Langsung ujian bab', 'Know it already? Take the test') : hcL('Ujian bab', 'Chapter test')}</button>`;
  const sub = u => (u.opt ? hcL('Bonus di luar buku: ', 'Bonus beyond the book: ') + esc(hcPlusV(L.num, u.opt).map(v => v.hz).join('、')) : u.vi ? esc(u.vi.map(i => L.vocab[i].hz).join('、')) : u.gi !== undefined && !hcFormEx(L.grammar[u.gi].form) ? `<span class="hz">${esc(hcFormT(L.grammar[u.gi].form))}</span>` : u.xi !== undefined ? `<span class="hz">${esc(HC_AJX[u.xi].f)}</span>` : '');
  return `<section class="card glass hc-c"><button class="btn ghost small" data-a="hchome">‹ Hacimi</button><h1><small>${T ? hcL('Tema', 'Theme') + ' ' + T.id : hcL('Bab', 'Chapter') + ' ' + L.num}</small><span class="hz">${esc(L.title.zh)}</span></h1><p class="hc-py2">${esc(L.title.py)} · ${esc(hcTr(L.title))}</p><p>${T ? esc(hcL(...T.h)) : B ? esc(hcL(...B.hook)) : ''}</p>${sk ? `<p class="hc-note">${hcL('Menurut tes awal kamu sudah menguasai bab ini. Kalau ragu, buka saja bagian mana pun.', 'The placement test says you know this chapter. Open any part if unsure.')}</p>` : ''}<div class="bar" style="height:8px"><i style="width:${Math.round(s.pct * 100)}%"></i></div><p class="small muted">${s.d}/${s.n} ${hcL('bagian selesai', 'parts done')}${s.khatam ? ' · ' + (T ? hcL('tema selesai', 'theme completed') : hcL('sudah khatam', 'completed')) : ''}</p>${s.next ? `<button class="btn pri big wide" data-a="hcgo" data-v="${s.next.k}" data-n="${L.n}">${ICON('play')} ${s.d ? hcL('Lanjut belajar', 'Continue') : hcL('Mulai', 'Start')}: ${esc(t(s.next.ti))}</button>` : ujian}</section>
  <section class="card glass hc-c">${hcReList(HC.n).length ? `<button class="hc-u on" data-a="hcgo" data-v="re" data-n="${L.n}" style="margin-bottom:8px"><span class="n">${ICON('refresh')}</span><span class="grow"><b>${esc(t('Perbaiki yang goyah'))}</b><small>${hcReList(HC.n).length} ${hcL('hal dijelaskan ulang dengan cara lain', 'items explained another way')}</small></span><i>±5′</i></button>` : ''}<div class="hc-us">${s.U.map((u, k) => { const d = hcUDone(HC.n, u), sc = hcUScore(HC.n, u); return `<button class="hc-u${d ? ' ok' : ''}${s.next && s.next.k === u.k ? ' on' : ''}" data-a="hcgo" data-v="${u.k}" data-n="${L.n}"><span class="n">${d ? ICON('check') : k + 1}</span><span class="grow"><b>${hcMix(t(u.ti))}</b><small>${sub(u)}</small></span><i>${sc !== undefined ? sc + '%' : '±' + hcMin(u) + '′'}</i></button>`; }).join('')}</div>${s.next ? ujian : ''}</section>`;
}
function hcKelas() {
  const b = hcBeat(); if (!b) return ''; const L = KL(HC.n); const pr = Math.round(HC.i / HC.beats.length * 100); const A = HC.ans;
  const head = `<div class="hc-top"><button class="ibtn" data-a="hcout" aria-label="${esc(t('Tutup'))}">${ICON('close')}</button><div class="pb-bar"><i style="width:${pr}%"></i></div><small>${esc(hcLabS(L))}</small></div>${hcPhase(b)}`; let h = '', act = '';
  if (b.t === 'say') { h = (typeof b.h === 'function' ? b.h() : b.h) + (HC.more && b.more ? `<div class="hc-more">${b.more()}</div>` : '') + (HC.oth && b.other ? `<div class="hc-more">${b.other()}</div>` : ''); act = `<div class="hc-acts">${b.more && !HC.more ? hcAct(b.ml || hcL('Jelaskan lebih detail', 'Explain more'), 'hcmore') : ''}${b.other && !HC.oth ? hcAct(hcL('Contoh lain', 'Another example'), 'hcoth') : ''}</div><button class="btn pri big wide" data-a="hcnext">${hcL('Lanjut', 'Next')} ${ICON('chevron')}</button>`; }
  else if (b.t === 'q') { h = `<div class="q-kind">${b.fk ? `<span class="hc-fkb">${hcL('Titik lemahmu', 'Your weak spot')}</span> ` : ''}${b.redo ? hcL('Tadi sempat keliru, coba lagi', 'Missed earlier, try again') + ' · ' : ''}${esc(b.ask)}</div>${b.big ? `<div class="${b.bigc || 'hc-qbig'}">${b.big}</div>` : ''}<div class="hc-opts${b.opts.length === 2 && !b.col ? ' two' : ''}${!A && b.try === undefined && hcRush() ? ' wait' : ''}">${b.opts.map((o, k) => `<button class="hc-o${A ? (k === b.a ? ' ok' : k === A.k || k === b.try ? ' bad' : ' dim') : b.try === k ? ' bad' : ''}" data-a="hcans" data-v="${k}" ${A || b.try === k ? 'disabled' : ''}>${o}</button>`).join('')}</div>${!A && b.try !== undefined ? `<div class="hc-fb hint"><p><b>${hcL('Petunjuk', 'Hint')}:</b> ${hcMix((b.hint || b.diag)(b.try))}</p></div>` : ''}`; }
  else if (b.t === 'build') { h = `<div class="q-kind">${esc(b.ask)}</div><div class="hc-qbig sm">${b.big}</div><div class="hc-line${A ? (A.ok ? ' ok' : ' bad') : ''}">${b.pick.length ? b.pick.map((o, j) => `<button class="hz" data-a="hcun" data-v="${j}" ${A ? 'disabled' : ''}>${esc(o.x)}</button>`).join('') : `<span class="muted small">${hcL('Ketuk potongan kata sesuai urutan', 'Tap the pieces in order')}</span>`}</div><div class="hc-pool">${b.pool.map((o, j) => `<button class="hz" data-a="hcpk" data-v="${j}" ${A || b.pick.includes(o) ? 'disabled' : ''}>${esc(o.x)}</button>`).join('')}</div>`; if (!A) act = `<button class="btn pri big wide" data-a="hcchk" ${b.pick.length === b.ch.length ? '' : 'disabled'}>${hcL('Periksa', 'Check')}</button>`; }
  else if (b.t === 'free') { const q = b.q; h = `<div class="q-kind">${q.pr ? hcL('Giliranmu', 'Your turn') : hcL('Jawab dengan kalimatmu sendiri', 'Answer in your own words')}</div>${q.pr ? `<p class="hc-task">${hcMix(hcL(q.pr[0], q.pr[1]))}</p>` : hcSent(q.q, q.qpy, hcTr(q))}`;
    if (!A) { h += `<form class="hc-f" data-hcfree="1"><input class="inp hz" id="hcfree" maxlength="80" autocomplete="off" autocapitalize="off" enterkeyhint="send" placeholder="${esc(hcL('Tulis jawabanmu…', 'Your answer…'))}"><button class="btn sec hc-mic" type="button" data-a="hcmic" aria-label="${esc(hcL('Bicara', 'Speak'))}">${ICON('mic')}</button><button class="btn pri" type="submit" aria-label="${esc(hcL('Kirim', 'Send'))}">${ICON('chevron')}</button></form>${q.pr ? hcBank(q, HC.more) : ''}${hcErTip()}${HC.more && q.tpl ? `<p class="hc-note" style="margin-top:10px">${hcL('Rangkanya', 'Frame')}: <span class="hz">${esc(q.tpl)}</span> (${esc(q.tplpy)})</p>` : ''}`; act = `<div class="hc-acts">${HC.more ? '' : hcAct(hcL('Beri petunjuk', 'Give me a hint'), 'hcmore')}${hcAct(hcL('Lewati', 'Skip'), 'hcnext')}</div>`; }
    else { const c = b.said; h += `<div class="hc-me"><b class="hz">${esc(c.zh)}</b></div>${!c.errs.length && hcPyOf(c.zh) ? `<div class="hc-sent">${hcSpk(c.zh)}<div class="hc-zh">${hcRuby(c.zh, hcPyOf(c.zh))}</div></div>` : ''}${hcCheckHTML(c)}<div class="hc-fb ${A.ok ? 'ok' : 'bad'}">${A.ok ? `<p>${hcL('Bagus, polanya terpakai. Aku tidak menemukan kesalahan yang biasa terjadi.', 'Nice, you used the pattern. I found none of the usual mistakes.')}</p>` : !c.errs.length ? (q.pr ? `<p>${hcL('Kalimatnya bisa dimengerti, tapi pola yang kita latih belum muncul:', 'Understandable, but the pattern we practised is missing:')} <span class="hz">${esc((b.lack || []).join('、'))}</span></p>` : `<p>${hcL('Bisa dimengerti, tapi untuk pertanyaan ini lebih pas memakai rangka:', 'Understandable, but this frame fits the question better:')} <span class="hz">${esc(q.tpl)}</span> (${esc(q.tplpy)})</p>`) : ''}${q.md && c.zh !== q.md ? `<p class="hc-note">${hcL('Versi Hacimi', 'Hacimi’s version')}:</p>${hcSent(q.md, hcPyOf(q.md), '')}` : ''}${hcParse(c.fix || c.zh, { num: L.num, max: 2 })}</div>`; act = `<button class="btn pri big wide" data-a="hcnext">${hcL('Lanjut', 'Next')} ${ICON('chevron')}</button>`; } }
  else { h = `<div class="q-kind">${hcL('Ucapkan dengan suara keras', 'Say it out loud')}</div>${b.cue && b.cue.zh !== b.zh ? `<div class="hc-cue"><span class="hc-who hz">${esc(b.cue.sp)}</span>${hcSent(b.cue.zh, b.cue.py, hcTr(b.cue))}</div>` : ''}<div class="hc-spkb">${hcSent(b.zh, b.py, b.tr)}</div>${hcLadder(b.zh)}<p class="small muted">${hcL('Dengar, tirukan dua kali, lalu nilai sendiri dengan jujur.', 'Listen, repeat twice, then rate yourself honestly.')}</p>`; act = `<div class="hc-rate"><button class="btn sec" data-a="hcrate" data-v="0">${hcL('Masih sulit', 'Still hard')}</button><button class="btn pri" data-a="hcrate" data-v="1">${hcL('Sudah lancar', 'Got it')}</button></div>`; }
  if (A && b.guess) { h += `<div class="hc-fb ${A.ok ? 'ok' : 'hint'}"><p>${A.ok ? hcL('Tepat.', 'Right.') : `${hcL('Jawabannya', 'Answer')}: <b>${b.opts[b.a]}</b>.`} ${b.after ? b.after() : ''}</p></div>`; act = `<button class="btn pri big wide" data-a="hcnext">${hcL('Lihat kenapa', 'See why')} ${ICON('chevron')}</button>`; }
  else if (A && b.t !== 'say' && b.t !== 'speak' && b.t !== 'free') { h += `<div class="hc-fb ${A.ok ? 'ok' : 'bad'}">${A.ok ? '' : `<p><b>${hcL('Jawabannya', 'Answer')}:</b> ${b.t === 'build' ? `<span class="hz">${esc(b.ch.join('') + b.end)}</span>` : b.opts[b.a]}</p>${(x => (x ? `<p>${hcMix(x)}</p>` : ''))(b.t === 'build' ? b.diag(b.pick.map(o => o.x)) : b.diag(A.k))}`}${b.why()}${HC.note ? `<p class="hc-note">${esc(HC.note)}</p>` : ''}</div>`; act = `<button class="btn pri big wide" data-a="hcnext">${hcL('Lanjut', 'Next')} ${ICON('chevron')}</button>`; }
  return `<section class="card glass hc-c hc-les">${head}<div class="hc-bd">${h}</div>${act}</section>${hcAskBox()}`;
}
function hcUsai() {
  const F = HC.fin, L = KL(HC.n), X = HC.u.xi !== undefined && !L.T, mx = L.course === 'x'; const k2 = mx ? ['±' + Math.max(1, Math.round((HC.ms || 0) / 6e4)) + '′', hcL('waktu belajar', 'study time')] : X ? [HC_AJX.filter((_, i) => hcXDone(i)).length + '/' + HC_AJX.length, hcL('pola menuju A2', 'patterns to A2')] : [F.st.d + '/' + F.st.n, hcL('bagian ', 'parts of ') + hcLabS(L)]; const nx = HC.ses || mx ? null : X ? hcXNext() : F.st.next;
  const act = HC.ses || mx ? hcNextBtn() : `${nx ? `<button class="btn pri big wide" data-a="hcgo" data-v="${nx.k}" data-n="${HC.n}">${hcL('Lanjut', 'Next')}: ${esc(t(nx.ti))}</button>` : X || L.T ? '' : `<button class="btn pri big wide" data-a="hcexam" data-n="${HC.n}">${ICON('crown')} ${hcL('Ujian Bab ', 'Test Chapter ')}${L.num}</button>`}<button class="btn sec wide" data-a="hchome">${hcL('Kembali ke Hacimi', 'Back to Hacimi')}</button>`;
  return `<section class="card glass hc-c hc-fin">${L.T && F.st && F.st.khatam && F.fresh ? `<div class="hc-medal">${ICON('award')}</div><p class="hc-kick">${hcL('Tema selesai', 'Theme completed')}: <span class="hz">${esc(L.title.zh)}</span></p>` : ''}<h1>${hcMix(t(HC.u.ti))}</h1><div class="kpis"><div class="kpi"><b>${F.sc}%</b><span>${hcL('benar', 'correct')}</span></div><div class="kpi"><b>${k2[0]}</b><span>${k2[1]}</span></div></div>${F.weak.length ? `<p><b>${hcL('Yang masih goyah', 'Still shaky')}</b></p><div class="hc-chips">${F.weak.map(w => `<button ${w.g !== undefined ? `data-a="hcgo" data-v="g:${w.g}" data-n="${HC.n}"` : w.x !== undefined ? `data-a="hcgo" data-v="x:${w.x}" data-n="${HC.n}"` : `data-a="hcq" data-v="${esc(w.zh)}"`}>${hcMix(w.zh)}</button>`).join('')}</div><p class="small muted">${mx ? hcL('Sudah kucatat dan akan muncul lagi besok.', 'Noted. They’ll come back tomorrow.') : hcL('Sudah kucatat. Sebelum cek penguasaan, semuanya kujelaskan lagi dengan cara lain.', 'Noted. Before the mastery check I’ll explain them all again another way.')}</p>` : ''}${act}</section>${HC.qa.length ? hcAskBox() : ''}`;
}
const HC_VW = { kelas: () => hcKelas(), usai: () => hcUsai(), bab: () => hcBabV(), goal: () => hcGoalForm(), tes: () => (HC.tp ? hcTesV() : hcHome()), tesok: () => hcTesOkV(), cmok: () => (HC.cmr ? hcCmV() : hcHome()), catat: () => hcCatatV(), siap: () => hcSiapV() };
const hcBody = () => (HC_VW[HC.v] || hcHome)();
function vHacimi() {
  if (typeof pbLoad === 'function' && !PBD) pbLoad(() => {}); if (HC.v === 'home' || HC.v === 'bab') { const L = KL(HC.n); HC.expr = new Date().getHours() >= 22 ? 'sleepy' : 'wave'; HC.bub = HC.v !== 'bab' ? hcHi() : L && L.T ? hcL('Dengar dulu, baru kata-katanya. Nanti percakapannya kita simak lagi.', 'Listen first, then the words. We’ll replay the conversation later.') : esc(hcL(...((HC_BAB[hcNum(HC.n)] || {}).trap || ['', '']))); if (HC.v === 'home') HC.ses = 0; }
  if (HC.v === 'goal') { HC.expr = 'happy'; HC.bub = hcL('Jujur soal waktumu ya. Rencana yang realistis lebih sering selesai.', 'Be honest about your time. Realistic plans get finished.'); } else if (HC.v === 'catat') { HC.expr = 'think'; HC.bub = hcL('Ini yang kucatat tentang caramu belajar, lengkap dengan buktinya.', 'What I’ve noticed about how you learn, with the evidence.'); } else if (HC.v === 'siap') { HC.expr = 'happy'; HC.bub = hcL('Kuhitung dari yang benar-benar kamu kuasai, bukan dari yang sudah dibuka.', 'Based on what you actually know, not what you’ve opened.'); }
  return `<div class="hc${HC.v === 'kelas' ? ' cls' : ''}"><div class="hc-stage"><div id="hc3"></div><div class="hc-bub" ${HC.bub ? '' : 'hidden'}>${HC.bub || ''}</div></div><div id="hcb">${hcBody()}</div></div>`;
}
function hcPaint() { const r = document.querySelector('.hc'), b = document.getElementById('hcb'); if (!r || !b) return render(); r.classList.toggle('cls', HC.v === 'kelas'); b.innerHTML = hcBody(); const u = r.querySelector('.hc-bub'); if (u) { u.innerHTML = HC.bub || ''; u.hidden = !HC.bub; } hcMount(); hcReveal(); }
/* sesudah menjawab, pembahasan dan tombol lanjut harus terlihat tanpa menggulir sendiri */
function hcReveal() {
  const x = HC.v === 'kelas' && hcBeat(); if (!x || x.t === 'say' || !(HC.ans || x.try !== undefined)) return; const fb = document.querySelector('.hc-les .hc-fb'), bt = document.querySelector('.hc-les>.btn.big.wide,.hc-les>.hc-acts'); if (!fb) return;
  const lim = innerHeight - (innerWidth < 900 ? 92 : 24), top = fb.getBoundingClientRect().top, bot = (bt && HC.ans ? bt : fb).getBoundingClientRect().bottom; if (bot > lim) { try { window.scrollBy({ top: Math.min(bot - lim + 10, Math.max(0, top - 84)), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } catch (e) {} }
}
function hcRunQ(v) { v = String(v || '').trim(); if (!v) return; const a = hcAsk(v); HC.qa = [a, ...HC.qa].slice(0, 4); HC.expr = a.ex; hcPaint(); hcGest(a.ex === 'oops' ? 'shake' : 'nod'); const e = document.querySelector('.hc-ask'); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); if (a.say) setTimeout(() => hcSpeak(a.say), 350); }

/* ---------- aksi ---------- */
Object.assign(ACT, {
  hacimi: () => { HC.v = 'home'; go('hacimi'); }, hchome: () => { hushAll(); HC.v = 'home'; HC.qa = []; render(); window.scrollTo(0, 0); },
  hcbab: b => { hushAll(); HC.n = +b.dataset.v; HC.v = 'bab'; HC.qa = []; if (ROUTE !== 'hacimi') go('hacimi'); else render(); window.scrollTo(0, 0); },
  hcgo: b => { const n = +b.dataset.n || HC.n || hcCur(), k = b.dataset.v; closeModal(); if (ROUTE !== 'hacimi') { HC.v = 'home'; location.hash = 'hacimi'; setTimeout(() => hcStart(n, k), 60); } else hcStart(n, k); },
  hcexam: b => { hushAll(); kbRun(+b.dataset.n || HC.n, 'test'); }, hcnext: () => { FX.play('tap'); HC.oth = 0; hcNext(); },
  hcmore: () => { HC.more = 1; HC.expr = 'think'; hcPaint(); }, hcoth: () => { HC.oth = 1; hcPaint(); },
  hcans: b => hcPick(+b.dataset.v), hcput: b => { const i = document.getElementById('hcfree'); if (i) { i.value += b.dataset.v; FX.play('tap'); } }, hcdel: () => { const i = document.getElementById('hcfree'); if (i) i.value = ''; }, hcrate: b => { const ok = b.dataset.v === '1'; const x = hcBeat(); hcKc(x.kc, ok); addXP(3); hcGest(ok ? 'nod' : 'point'); if (!ok && !x.rn) { HC.beats.splice(Math.min(HC.beats.length, HC.i + 2), 0, Object.assign({}, x, { rn: 1, role: '' })); } hcNext(); },
  hcpk: b => { const x = hcBeat(), o = x.pool[+b.dataset.v]; if (!x.pick.includes(o)) x.pick.push(o); FX.play('tap'); hcPaint(); }, hcun: b => { hcBeat().pick.splice(+b.dataset.v, 1); hcPaint(); }, hcchk: () => { const x = hcBeat(); hcAnswer(x.pick.map(o => o.x).join('') === x.ch.join('')); },
  hcsay: (b, e) => { if (e) e.stopPropagation(); hcSpeak(b.dataset.v); }, hcslow: b => hcSpeak(b.dataset.v, 1), hcdlg: () => { const D = kbDlg(HC.n, HC.u.dk); hushAll(); kbPlayLines(D.lines.filter(x => x.sp), 0, {}); if (HC.h3) HC.h3.talk(D.lines.length * 2600); },
  hcmic: () => hcMic(), hcq: b => hcRunQ(b.dataset.v)
});
document.addEventListener('submit', e => { const f0 = e.target.closest && e.target.closest('[data-hcfree]'); if (f0) { e.preventDefault(); return hcFree(f0.querySelector('input').value); } const f = e.target.closest && e.target.closest('[data-hcf]'); if (!f) return; e.preventDefault(); const i = f.querySelector('input'); const v = i.value; i.blur(); hcRunQ(v); });

/* ---------- pemasangan ke app ---------- */
XVIEWS.hacimi = vHacimi;
if (!ROUTES.some(r => r[0] === 'hacimi')) ROUTES.splice(1, 0, ['hacimi', 'sparkle', 'Hacimi Guru']);
Object.assign(TAB_SHORT, { hacimi: 'Hacimi' }); Object.assign(ROUTE_DESC, { hacimi: 'Guru pribadi: Bab 1–15, tanya-jawab, semua menu' }); Object.assign(ROUTE_COLOR, { hacimi: 'c1' });
(function () { const g = U2_GROUPS.find(x => x[0] === 'Belajar'); if (g && !g[1].includes('hacimi')) g[1].unshift('hacimi'); if (!TABS.includes('hacimi')) TABS.splice(2, 0, 'hacimi'); })();
const hcRenderBase = render;
render = function () { const was = ROUTE; const r = hcRenderBase.apply(this, arguments); if (ROUTE === 'hacimi') hcMount(); else if (was === 'hacimi') { clearTimeout(HC.st); if (HC.h3) HC.h3.hush(); } return r; };
const hcHomeBase = vHome;
vHome = function () {
  const h = hcHomeBase.apply(this, arguments);
  try { const Z = hcSesi(), g = hcGoal(), D = g ? hcDiff(todayKey(), g.d) : null; return lgInsertAfter(h, 1, `<section class="card glass pb-entry hc-entry" data-a="hacimi" role="button" tabindex="0"><span class="hc-em">${mascot(Z.next ? 'wave' : 'joy', 62)}</span><div class="grow"><div class="u2-eyebrow">${t('Guru pribadi')}${D > 0 ? ' · ' + D + ' ' + hcL('hari lagi ke tes', 'days to the test') : ''}</div><b>${Z.next ? hcL('Sesi hari ini', 'Today’s session') + ` · ±${Z.min}′` : hcL('Sesi hari ini selesai', 'Today’s session is done')}</b><div class="small muted">${Z.next ? hcMix(hcStepT(Z.next)) + ' · ' + hcMix(hcStepS(Z.next)) : hcL('Sampai besok. Bonus tetap terbuka.', 'See you tomorrow. Bonus parts are open.')}</div></div>${ICON('chevron')}</section>`); } catch (e) { return h; }
};
Object.assign(I18N, {
  'Hacimi Guru': ['Hacimi Teacher', 'Gurong Hacimi'], 'Guru pribadi': ['Personal teacher', 'Sariling guro'], 'Belajar dengan Hacimi': ['Learn with Hacimi', 'Mag-aral kasama si Hacimi'], 'Guru pribadi: Bab 1–15, tanya-jawab, semua menu': ['Personal teacher: Chapters 1–15, Q&A, all menus', 'Sariling guro: Kabanata 1–15, tanong-sagot, lahat ng menu'],
  'Pemanasan & tujuan': ['Warm-up & goals', 'Warm-up at layunin'], 'Cek penguasaan': ['Mastery check', 'Pagsusuri'], 'Taiwan sekarang': ['Taiwan now', 'Taiwan ngayon'], 'Bacaan': ['Reading', 'Babasahin'], 'Ngobrol dengan Hacimi': ['Chat with Hacimi', 'Makipag-usap kay Hacimi'], 'Perbaiki yang goyah': ['Fix the shaky bits', 'Ayusin ang mahihina'], 'Kosakata pelengkap · 1': ['Extra vocabulary · 1', 'Dagdag na bokabularyo · 1'], 'Kosakata pelengkap · 2': ['Extra vocabulary · 2', 'Dagdag na bokabularyo · 2'], 'Selamatkan kata yang memudar': ['Save fading words', 'Iligtas ang mga nalilimutan'], 'Ulangan hari ini': ['Today’s reviews', 'Mga balik-aral ngayon'], 'Ulang bab lama (dicampur)': ['Mixed review of old chapters', 'Halong balik-aral'], 'Buku kesalahan': ['Mistake book', 'Aklat ng mali'], 'Ulang sebelum tidur': ['Bedtime review', 'Balik-aral bago matulog'], 'Main sambil belajar': ['Play and learn', 'Maglaro habang nag-aaral'], 'Latih': ['Practise', 'Sanayin']
});
[1, 2].forEach(j => { for (let k = 1; k <= 8; k++) I18N['Kata baru dialog ' + j + ' · ' + k] = [`New words, dialogue ${j} · ${k}`, `Bagong salita, diyalogo ${j} · ${k}`]; I18N['Dialog ' + j + ' dibedah'] = [`Dialogue ${j} explained`, `Diyalogo ${j}, ipinaliwanag`]; }); for (let k = 1; k <= 5; k++) I18N['Kata baru tambahan · ' + k] = [`Extra words · ${k}`, `Dagdag na salita · ${k}`];
Object.assign(I18N_VI, { 'Hacimi Guru': 'Cô giáo Hacimi', 'Guru pribadi': 'Gia sư riêng', 'Belajar dengan Hacimi': 'Học cùng Hacimi', 'Guru pribadi: Bab 1–15, tanya-jawab, semua menu': 'Gia sư riêng: Bài 1–15, hỏi đáp, mọi menu', 'Pemanasan & tujuan': 'Khởi động & mục tiêu', 'Cek penguasaan': 'Kiểm tra', 'Taiwan sekarang': 'Đài Loan hiện nay', 'Bacaan': 'Bài đọc', 'Ngobrol dengan Hacimi': 'Trò chuyện với Hacimi', 'Perbaiki yang goyah': 'Sửa chỗ còn yếu', 'Kosakata pelengkap · 1': 'Từ vựng bổ sung · 1', 'Kosakata pelengkap · 2': 'Từ vựng bổ sung · 2' });
