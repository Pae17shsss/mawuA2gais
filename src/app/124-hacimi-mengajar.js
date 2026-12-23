/* ========== V2.4 hacimi-mengajar — cara Hacimi mengajar ==========
   Pola kalimat : dengar situasinya → tebak → inti + gambar → salah vs benar → latihan → kalimat sendiri → bawa pulang
   Kata         : dengar & arti → ingat bentuk hanzinya → soal campur (arti, cerita bentuk, bagian yang hilang) → 小本本
   Dialog       : telinga dulu → tangkap intinya → baris demi baris, artinya ditebak dulu → main peran
   Dasar: tebakan terpandu sebelum aturan, satu langkah kecil per layar, petunjuk sebelum jawaban, urutan Indonesia vs Mandarin
   dengan warna, dan gaya kelas: suara → bayangan → arti, contoh nyata dulu, bandingkan dengan kata yang mirip.              */

/* ---------- potongan tampilan ---------- */
const hcKick = (id, en) => `<div class="hc-kick">${hcL(id, en)}</div>`;
const hcAll = (s, re) => { const o = []; let m; const r = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); while ((m = r.exec(s))) o.push(m); return o; };
/* tanda warna untuk huruf kunci pola di dalam kalimat berpinyin */
const hcMark = (h, ks) => (ks ? h.replace(new RegExp('>([' + ks + '])<', 'g'), '><mark class="hc-k">$1</mark><') : h);
const hcToneSvg = n => `<svg class="hc-ct" viewBox="0 0 24 16" aria-hidden="true">${n === 5 ? '<circle cx="12" cy="9" r="2.4" fill="currentColor"/>' : `<path d="${['', 'M3 4H21', 'M4 13L20 3', 'M3 6C7 15 13 15 21 6', 'M4 3L20 13'][n]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`}</svg>`;
/* contoh 'hanzi|id|en' → objek kalimat */
const hcEx = e => { const [zh, id, en] = e.split('|'); return { zh, py: hcPyOf(zh), tr: hcL(id, en) }; };
/* blok urutan berwarna: baris bahasa murid di atas, Mandarin di bawah; * = blok yang pindah tempat */
function hcLane(b) {
  const row = s => s.split('|').map(x => { const m = x.match(/^(.*?)(\*?)(\d)$/); return m ? { t: m[1], mv: !!m[2], c: +m[3] } : { t: x, c: 0 }; });
  const top = row(hcL(b[0], b[2])), zh = row(b[1]); const mv = new Set([...top, ...zh].filter(x => x.mv).map(x => x.c));
  const cell = (x, z) => `<span class="hc-bk c${x.c}${mv.has(x.c) ? ' mv' : ''}">${z ? `<b class="hz">${esc(x.t)}</b><i>${esc(hcPyOf(x.t))}</i>` : `<b>${esc(x.t)}</b>`}</span>`;
  return `<div class="hc-lane"><small>${hcL('Indonesia', 'English')}</small><div>${top.map(x => cell(x)).join('')}</div><small>Mandarin</small><div>${zh.map(x => cell(x, 1)).join('')}</div>${mv.size ? `<p>${hcL('Blok bergaris tebal pindah tempat.', 'The block with the thick border moves.')}</p>` : `<p>${hcL('Urutannya sama.', 'Same order.')}</p>`}</div>`;
}
const HC_MWT = [['個', 'orang, kue, benda umum', 'people, general'], ['本', 'buku', 'books'], ['張', 'yang datar: meja, tiket', 'flat things'], ['杯', 'minuman segelas', 'cups'], ['件', 'baju, urusan', 'clothes, matters'], ['枝', 'yang panjang: pena', 'long things: pens'], ['隻', 'hewan', 'animals'], ['雙', 'yang berpasangan: sepatu', 'pairs: shoes']];
/* gambar bantu. Garis waktu memakai SVG supaya tajam di semua layar */
function hcVis(v) {
  const k = v[0]; const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${o}>${esc(s)}</text>`;
  if (k === 'grow') { let prev = ''; return `<div class="hc-grow">${v.slice(1).map((z, j) => { let i = 0; const h = [...z].map(c => { if (j && c !== prev[i]) return isHan(c) ? `<mark class="hc-k">${c}</mark>` : c; i++; return esc(c); }).join(''); prev = [...z].join(''); return `<button data-a="hcsay" data-v="${esc(z)}"><span class="hz">${h}</span><i>${esc(hcPyOf(z))}</i></button>`; }).join('')}</div>`; }
  if (k === 'steps') { const p = []; for (let i = 1; i < v.length; i += 2) p.push([v[i], v[i + 1]]); return `<div class="hc-steps">${p.map(x => `<span><b class="hz">${esc(x[0])}</b><em class="hz">${esc(x[1])}</em><i>${esc(hcPyOf(x[1]))}</i></span>`).join('')}</div>`; }
  if (k === 'mw') return `<div class="hc-mw">${HC_MWT.map(x => `<span><b class="hz">${x[0]}</b><i>${esc(hcPyOf(x[0]))}</i>${esc(hcL(x[1], x[2]))}</span>`).join('')}</div>`;
  if (k === 'wan') return `<div class="hc-wan">${[['1', '一萬'], ['10', '十萬'], ['35', '三十五萬'], ['100', '一百萬']].map(x => `<div><span><b>${x[0]}</b><u>0000</u></span><em class="hz">${x[1]}</em><i>${esc(hcPyOf(x[1]))}</i></div>`).join('')}</div>`;
  if (k === 'map') return `<div class="hc-mp"><span class="hz">${esc(v[1])}</span><svg viewBox="0 0 90 20" aria-hidden="true"><path d="M4 10H80M72 4l8 6-8 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="hz on">${esc(v[2])}</span></div>`;
  if (k === 'pos') return `<div class="hc-pos">${[['後面', 'belakang', 'behind'], ['上面', 'atas', 'on top'], ['外面', 'luar', 'outside'], ['左邊', 'kiri', 'left'], ['桌子', 'meja', 'table'], ['右邊', 'kanan', 'right'], ['前面', 'depan', 'in front'], ['下面', 'bawah', 'under'], ['裡面', 'dalam', 'inside']].map((x, j) => `<button class="${j === 4 ? 'on' : ''}" data-a="hcsay" data-v="${x[0]}"><b class="hz">${x[0]}</b><i>${esc(hcPyOf(x[0]))}</i>${esc(hcL(x[1], x[2]))}</button>`).join('')}</div>`;
  if (k === 'bar') { const m = Math.max(v[2], v[4]); return `<div class="hc-cmp">${[[v[1], v[2]], [v[3], v[4]]].map(x => `<div><b class="hz">${esc(x[0])}</b><span><u style="width:${Math.round(x[1] / m * 100)}%"></u></span></div>`).join('')}</div>`; }
  if (k === 'ptlen') return `<div class="hc-ptl"><div><small>${hcL('Jam berapa? Titik, di DEPAN', 'What time? A point, BEFORE')}</small><p class="hz"><mark class="hc-k">八點</mark>睡覺</p><svg viewBox="0 0 200 18"><path d="M6 9H194"/><circle cx="60" cy="9" r="6"/></svg></div><div><small>${hcL('Berapa lama? Panjang, di BELAKANG', 'How long? A length, AFTER')}</small><p class="hz">睡<mark class="hc-k">八個小時</mark></p><svg viewBox="0 0 200 18"><path d="M6 9H194"/><rect x="50" y="4" width="100" height="10" rx="5"/></svg></div></div>`;
  let g = '', lab = '';
  if (k === 'rng') { g = `<rect class="on" x="60" y="36" width="180" height="12" rx="6"/><circle class="dot" cx="60" cy="42" r="6"/><circle class="hol" cx="240" cy="42" r="6"/>`; lab = T(60, 70, v[1]) + T(240, 70, v[3]) + T(150, 24, v[2], 'class="b hz"'); lab = `<path class="ax" d="M20 42H284"/>` + g + lab; lab = lab + ''; return `<svg class="hc-tl" viewBox="0 0 300 82" role="img" aria-label="${esc(v[2])}">${lab}</svg>`; }
  if (k === 'jc') return `<svg class="hc-tl" viewBox="0 0 300 92" role="img" aria-label="就 / 才"><path class="ax" d="M16 46H284"/><circle class="hol" cx="150" cy="46" r="7"/><circle class="on" cx="70" cy="46" r="8"/><circle class="off" cx="230" cy="46" r="8"/>${T(70, 28, '就', 'class="b hz"')}${T(230, 28, '才', 'class="b hz"')}${T(150, 74, hcL('dugaan', 'expected'))}${T(70, 74, hcL('lebih cepat', 'earlier'))}${T(230, 74, hcL('lebih lambat', 'later'))}</svg>`;
  if (k === 'tl') {
    const t = v[1], a = v.length > 4 ? hcL(v[2], v[4]) : v[2], b = v.length > 4 ? hcL(v[3], v[5]) : v[3]; const now = (x, s) => `<path class="now" d="M${x} 22V62"/>${T(x, 80, s)}`; const ax = '<path class="ax" d="M12 44H286"/><path class="ax" d="M280 38l7 6-7 6"/>'; let s = '';
    if (t === 'chg') s = `<rect class="off" x="24" y="38" width="118" height="12" rx="6"/><rect class="on" x="158" y="38" width="116" height="12" rx="6"/>${T(150, 26, '了', 'class="b hz"')}<path class="now" d="M150 32V56"/>${T(83, 76, a)}${T(216, 76, b)}`;
    else if (t === 'soon' || t === 'will') s = `${now(t === 'soon' ? 120 : 80, a)}<path class="arc" d="M${t === 'soon' ? 120 : 80} 38Q${t === 'soon' ? 155 : 160} 8 ${t === 'soon' ? 190 : 238} 36"/><circle class="on" cx="${t === 'soon' ? 190 : 238}" cy="44" r="8"/>${T(t === 'soon' ? 200 : 238, 80, b)}`;
    else if (t === 'done') s = `<circle class="on" cx="105" cy="44" r="9"/>${T(105, 26, '了', 'class="b hz"')}${T(105, 80, a)}${now(225, b)}`;
    else if (t === 'yet') s = `${now(110, a)}<circle class="hol" cx="225" cy="44" r="9"/>${T(110, 14, '還沒', 'class="b hz"')}${T(225, 80, b)}`;
    else if (t === 'guo') s = `${[40, 78, 154].map(x => `<circle class="off" cx="${x}" cy="44" r="5"/>`).join('')}<circle class="on" cx="116" cy="44" r="9"/>${T(116, 26, '過', 'class="b hz"')}${T(105, 80, a)}${now(235, b)}`;
    else if (t === 'ba') s = `<rect class="off" x="24" y="38" width="112" height="12" rx="6"/><rect class="on" x="164" y="38" width="110" height="12" rx="6"/>${now(150, hcL('sekarang', 'now'))}${T(80, 28, a, 'class="b hz"')}${T(219, 28, b, 'class="b hz"')}`;
    else if (t === 'dur1') s = `<rect class="on" x="40" y="37" width="130" height="14" rx="7"/>${T(186, 28, '了', 'class="b hz"')}${T(105, 80, a)}${now(245, b)}`;
    else if (t === 'dur2') s = `<rect class="on" x="40" y="37" width="190" height="14" rx="7"/><rect class="soft" x="230" y="37" width="44" height="14" rx="7"/>${T(120, 28, '了 … 了', 'class="b hz"')}${T(115, 80, a)}${now(230, b)}`;
    else if (t === 'zhe') s = `<path class="wv" d="M30 44q12-16 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0"/>${T(110, 20, '著', 'class="b hz"')}${T(105, 80, a)}${now(200, b)}`;
    return `<svg class="hc-tl" viewBox="0 0 300 92" role="img" aria-label="${esc(a + ' · ' + b)}">${t === 'zhe' ? '' : ax}${s}</svg>`;
  }
  return '';
}

/* ---------- bentuk hanzi ---------- */
/* bagian dipakai sebagai petunjuk bunyi hanya kalau rimanya benar-benar mirip bacaan huruf utuhnya */
const hcRima = y => stripTone(String(y || '')).toLowerCase().replace(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/, '').replace(/^[iuü](?=[aeo])/, '');
const hcSndOK = (c, p) => { const a = charPy(c), b = charPy(p); return !!a && !!b && hcRima(a) === hcRima(b); };
const hcHzParts = c => hcHzParts0(c).map(o => (o.snd && o.p && !hcSndOK(c, o.p) ? Object.assign(o, { snd: false }) : o));
const hcHzParts0 = c => { const x = HC_HZ[c]; if (!x) return charParts(c).map(o => ({ p: o.p, m: partMean(o), snd: o.role === 'sound' })); return x[0].split('+').map(s => { const snd = s[0] === '~', q = (snd ? s.slice(1) : s), i = q.indexOf(' '); let p = q.slice(0, i); if (p === '𠂇') p = 'ナ'; else if (p.codePointAt(0) > 0xffff) p = ''; return { p, m: meanLang() === 'id' ? q.slice(i + 1) : (COMP[p] ? partMean({ p }) : '') || charMean(p) || '', snd }; }); };
const hcHzStory = c => String(meanLang() === 'id' && HC_HZ[c] ? HC_HZ[c][1] : charStory(c) || (HC_HZ[c] ? HC_HZ[c][1] : '')).replace(/ ?[（(]𠂇[)）]/g, '');
const hcTwin = c => HC_KEMBAR.find(x => x[0].includes(c));
/* penekanan dalam penjelasan: KATA KAPITAL (4 huruf ke atas) jadi tebal */
const hcEm = s => hcMix(s).replace(/(^|[^A-Za-zÀ-ÿ])([A-Z]{4,}(?:[ ,/-]+[A-Z]{2,})*)(?![A-Za-z])/g, (m, a, w, i, all) => { if (/^(TOCFL|LINE|KTV)/.test(w)) return m; const st = /(^|[.!?:]\s*)$/.test(all.slice(0, i) + a); const lo = w.toLowerCase(); return a + '<b>' + (st ? lo[0].toUpperCase() + lo.slice(1) : lo) + '</b>'; });
const hcCaps = s => hcMix(s).replace(/([A-ZÀ-Ý]{2,}(?:[ ,/-]+[A-ZÀ-Ý]{2,})*)/g, '<b>$1</b>');
function hcShape(c, o = {}) {
  const ps = hcHzParts(c), pic = ps.length === 1 && /gambar/.test(ps[0].m) || !ps.length; const y = o.y || charPy(c) || hcPyOf(c), tw = o.twin === false ? null : hcTwin(c); const snd = ps.find(x => x.snd), sy = snd ? charPy(snd.p) || (COMP[snd.p] ? COMP[snd.p][0] : '') : '';
  return `<div class="hc-shape"><div class="hc-sh"><button class="hc-shc hz" data-a="char" data-v="${c}" aria-label="${esc(hcL('Lihat urutan goresan ', 'See stroke order of ') + c)}">${c}</button><div><b class="py t${toneOfPy(y)}">${esc(y)}</b> ${hcSpk(c)}<p>${esc(charMean(c) || '')}</p></div><button class="hc-gor" data-a="char" data-v="${c}">${ICON('write')}<span>${hcL('Goresan', 'Strokes')}</span></button></div>
  ${pic ? '' : `<div class="hc-pt">${ps.map(x => `<span class="${x.snd ? 'snd' : ''}">${x.p ? `<b class="hz">${esc(x.p)}</b>` : ''}<em>${esc(x.m)}</em>${x.snd ? `<i>${hcL('petunjuk bunyi', 'sound clue')}</i>` : ''}</span>`).join('<u>+</u>')}</div>`}
  <p class="hc-story">${hcCaps(hcHzStory(c))}</p>
  ${snd && sy && y ? `<p class="hc-note">${hcL('Bunyinya', 'Sound')}: <span class="hz">${esc(snd.p)}</span> ${esc(sy)} → <span class="hz">${c}</span> ${esc(y)}${stripTone(sy) === stripTone(y) ? hcL(', sama persis, tinggal cek nadanya.', ', the same, just check the tone.') : hcL(', mirip.', ', similar.')}</p>` : ''}
  ${tw ? `<p class="hc-tw"><b>${hcL('Jangan tertukar', 'Don’t mix up')}</b> <span class="hz">${esc([...tw[0]].filter(isHan).join(' '))}</span>. ${hcEm(hcL(tw[1], tw[2]))}</p>` : ''}${o.fam ? hcFam(c, ps) : ''}</div>`;
}
/* huruf lain yang sudah dipelajari dan memakai bagian yang sama: yang diingat jadi keluarga, bukan huruf lepas */
function hcFam(c, ps) {
  const sh = hcSeenHz(); let best = null; ps.forEach(x => { if (!x.p || x.p === c) return; const l = Object.keys(sh).filter(k => k !== c && HC_HZ[k] && hcHzParts(k).some(a => a.p === x.p)); if (l.length && (!best || l.length > best[1].length)) best = [x, l]; });
  return best ? `<p class="hc-fam">${hcL('Kamu sudah kenal', 'You already know')} <b class="hz">${esc(best[0].p)}</b> ${hcL('dari', 'from')} ${best[1].slice(-4).map(k => `<button class="hz" data-a="char" data-v="${k}">${k}</button>`).join('')}</p>` : '';
}
/* soal bentuk: cerita → huruf, atau bagian yang hilang. Jawabannya huruf, jadi yang diingat memang bentuknya */
function hcQShape(n, v, c) {
  const L = KL(n), ps = hcHzParts(c).filter(x => [...x.p].length === 1), all = [...new Set(L.vocab.flatMap(x => [...x.hz].filter(isHan)))].filter(x => x !== c); const tw = hcTwin(c); const near = [...new Set([...(tw ? [...tw[0]].filter(x => isHan(x) && x !== c) : []), ...shuffle(all.filter(x => hcHzParts(x).some(a => ps.some(b => a.p === b.p)))), ...shuffle(all)])].slice(0, 2);
  const kc = 'w:' + v.hz, why = () => hcShape(c, { twin: true }); const miss = ps.length >= 2 && Math.random() < 0.45 ? ps[Math.floor(Math.random() * ps.length)] : null;
  if (miss) { const pool = shuffle([...new Set(all.flatMap(x => hcHzParts(x).map(a => a.p)))].filter(p => [...p].length === 1 && !ps.some(a => a.p === p) && p !== c)).slice(0, 2); if (pool.length === 2) { const o = shuffle([miss.p, ...pool]); return { t: 'q', kc, ty: 'mc_hanzi', col: 0, ask: hcL(`Bagian apa yang hilang dari huruf “${charMean(c)}” (${charPy(c)})?`, `Which part is missing from “${charMean(c)}” (${charPy(c)})?`), big: `<span class="hz hc-miss">${ps.map(x => (x === miss ? '<u>?</u>' : esc(x.p))).join('<small>+</small>')}</span>`, opts: o.map(x => `<span class="hz">${esc(x)}</span>`), a: o.indexOf(miss.p), say: v.hz, why, hint: () => hcL(`Bagian itu melambangkan “${miss.m}”.`, `That part stands for “${miss.m}”.`), diag: () => '' }; } }
  const o = shuffle([c, ...near]); const st = hcHzStory(c).replace(/[（(][^）)]*[)）]/g, '').replace(new RegExp('[㐀-鿿𠀀-𮯯]', 'gu'), '…').replace(/\s+([,.:!])/g, '$1');
  return { t: 'q', kc, ty: 'mc_hanzi', ask: hcL('Cerita ini milik huruf yang mana?', 'Which character does this story describe?'), big: `<span class="hc-stq">${esc(st)}</span>`, opts: o.map(x => `<span class="hz">${esc(x)}</span>`), a: o.indexOf(c), say: v.hz, why, hint: k => hcL(`${o[k]} artinya ${charMean(o[k])}. Cari yang ada bagian ${ps.map(x => x.p).slice(0, 2).join(' dan ')}.`, `${o[k]} means ${charMean(o[k])}. Look for ${ps.map(x => x.p).slice(0, 2).join(' and ')}.`), diag: k => hcL(`${o[k]} artinya ${charMean(o[k])}.`, `${o[k]} means ${charMean(o[k])}.`) };
}

/* ---------- kata ---------- */
/* tebak arti dari kalimat dan terjemahannya: murid memetakan sendiri kata ke artinya */
function hcQGuessW(n, v) {
  if (!v.ex || !v.ex.zh.includes(v.hz) || [...v.ex.zh].filter(isHan).length > 14) return null; const L = KL(n); const tr = hcTr(v.ex);
  const near = shuffle(L.vocab.filter(x => x.hz !== v.hz && hcTr(x) !== hcTr(v) && !v.ex.zh.includes(x.hz))).filter((x, i, y) => y.findIndex(z => hcTr(z) === hcTr(x)) === i).slice(0, 2); if (near.length < 2) return null; const o = shuffle([v, ...near]);
  return { t: 'q', guess: 1, kc: 'w:' + v.hz, ask: hcL('Belum diajarkan, tebak saja. Kata yang diwarnai artinya apa?', 'Not taught yet, just guess. What does the coloured word mean?'), bigc: 'hc-exs', big: `<div class="hc-sent">${hcSpk(v.ex.zh)}<div><div class="hc-zh">${hcMark(hcRuby(v.ex.zh, v.ex.py), v.hz)}</div><div class="hc-tr">${esc(tr)}</div></div></div>`, auto: v.ex.zh, opts: o.map(x => esc(hcTr(x))), a: o.indexOf(v), say: v.hz };
}
const hcSeenHz = () => { const h = hcS(); return h.hz && typeof h.hz === 'object' ? h.hz : (h.hz = {}); };
const HC_ASKU = [['聽得懂嗎？', 'tīng de dǒng ma', 'Paham?', 'Did you get that?'], ['有沒有問題？', 'yǒu méi yǒu wèn tí', 'Ada pertanyaan?', 'Any questions?'], ['看好了嗎？', 'kàn hǎo le ma', 'Sudah lihat baik-baik?', 'Had a good look?']];
const hcAskU = i => { const x = HC_ASKU[(+i || 0) % HC_ASKU.length]; return `<span class="hz">${x[0]}</span> <small>${x[1]}</small> ${hcL(x[2], x[3])}`; };
/* kata yang tidak punya contoh di buku dicarikan kalimat pendek dari seluruh isi app; yang tetap tidak ada memakai HC_CTH */
const HC_EXC = {};
/* contoh buku yang terdiri dari beberapa kalimat dipotong: cukup kalimat yang memuat katanya */
function hcClip(e, hz) {
  if (!e || [...e.zh].filter(isHan).length < 10) return e; const cut = x => (String(x || '').match(/[^。？！.?!]+[。？！.?!]*/g) || []).map(z => z.trim()).filter(z => /[^\s。？！.?!”"]/.test(z)); const Z = cut(e.zh), P = cut(e.py), I = cut(e.id), E = cut(e.en); if (Z.length < 2 || P.length !== Z.length || I.length !== Z.length || (E.length !== Z.length && meanLang() !== 'id')) return e;
  const k = Z.findIndex(z => z.includes(hz) && [...z].filter(isHan).length > 3); return k < 0 ? e : { zh: Z[k], py: P[k], id: I[k], en: E.length === Z.length ? E[k] : e.en };
}
function hcWithEx(v) {
  if (v.ex) { const c = hcClip(v.ex, v.hz); return c === v.ex ? v : Object.assign(Object.create(v), { ex: c }); } if (HC_TEX[v.hz]) return Object.assign(Object.create(v), { ex: HC_TEX[v.hz] }); if (!(v.hz in HC_EXC)) { const c = HC_CTH[v.hz]; let b = c ? { zh: c[0], py: hcPyOf(c[0]), id: c[1], en: c[2] } : null; if (!b) { let sc = 99; hcIndex().D.forEach(d => { if (d.k !== 's' || !d.py || !d.zh.includes(v.hz) || /[A-Za-z＿]/.test(d.zh)) return; const l = [...d.zh].filter(isHan).length; if (l < 4 || l > 13) return; if (!pbSeg(d.zh).some(x => x.t === v.hz)) return; const z = Math.abs(l - 7) + (/[，、]/.test(d.zh) ? 2 : 0); if (z < sc) { sc = z; b = { zh: d.zh, py: d.py, id: d.id, en: d.en }; } }); } HC_EXC[v.hz] = b; }
  return HC_EXC[v.hz] ? Object.assign(Object.create(v), { ex: HC_EXC[v.hz] }) : v;
}
/* 'hanzi: [contoh, id, en]' untuk kata tanpa contoh yang layak */
const HC_CTH = {
  "中國": ["他是中國人。", "Dia orang Tiongkok.", "He is Chinese."],
  "美國": ["她是美國人。", "Dia orang Amerika.", "She is American."],
  "姓名": ["請寫你的姓名。", "Tolong tulis namamu.", "Please write your name."],
  "上午": ["我上午有課。", "Aku ada kelas pagi menjelang siang.", "I have class in the morning."],
  "再見": ["老師，再見！", "Sampai jumpa, Bu/Pak Guru!", "Goodbye, teacher!"],
  "午飯": ["你吃午飯了嗎？", "Kamu sudah makan siang?", "Have you had lunch?"],
  "渴": ["我很渴，想喝水。", "Aku haus, mau minum air.", "I'm thirsty and want some water."],
  "飯館": ["這家飯館很好吃。", "Rumah makan ini enak.", "This eatery is tasty."],
  "瓶子": ["瓶子裡有水。", "Di dalam botol ada air.", "There is water in the bottle."],
  "女": ["她是我的女朋友。", "Dia pacarku.", "She is my girlfriend."],
  "綠色": ["我喜歡綠色。", "Aku suka warna hijau.", "I like green."],
  "秋天": ["秋天很舒服。", "Musim gugur itu nyaman.", "Autumn is comfortable."],
  "太陽": ["今天太陽很大。", "Hari ini mataharinya terik.", "The sun is strong today."],
  "地鐵": ["我坐地鐵去學校。", "Aku ke kampus naik kereta bawah tanah.", "I take the subway to school."],
  "車子": ["他的車子很新。", "Mobilnya baru.", "His car is new."],
  "上車": ["公車來了，我們上車吧！", "Busnya datang, ayo naik!", "The bus is here, let's get on!"],
  "信封": ["信封上有我的名字。", "Di amplop ada namaku.", "My name is on the envelope."],
  "藍": ["天很藍。", "Langitnya biru.", "The sky is blue."],
  "架": ["我看到一架飛機。", "Aku melihat sebuah pesawat.", "I saw a plane."],
  "高": ["他比我高。", "Dia lebih tinggi dariku.", "He is taller than me."],
  "襪子": ["這雙襪子多少錢？", "Kaus kaki ini berapa harganya?", "How much are these socks?"],
  "年輕": ["我們老師很年輕。", "Guru kami masih muda.", "Our teacher is young."],
  "雜誌": ["他在看雜誌。", "Dia sedang membaca majalah.", "He is reading a magazine."],
  "嘴巴": ["她的嘴巴很小。", "Mulutnya kecil.", "Her mouth is small."],
  "耳朵": ["貓的耳朵很可愛。", "Telinga kucing itu lucu.", "Cat ears are cute."],
  "電話": ["你的電話是多少？", "Nomor teleponmu berapa?", "What is your phone number?"],
  "照片": ["這張照片很漂亮。", "Foto ini bagus.", "This photo is pretty."],
  "老板": ["老板，這個多少錢？", "Bos, ini berapa?", "Boss, how much is this?"],
  "鐘頭": ["我等了一個鐘頭。", "Aku menunggu satu jam.", "I waited for an hour."],
  "兒子": ["他有一個兒子。", "Dia punya satu anak laki-laki.", "He has a son."],
  "結婚": ["他們明年要結婚。", "Mereka mau menikah tahun depan.", "They will marry next year."],
  "冷氣機": ["我的房間沒有冷氣機。", "Kamarku tidak ada AC.", "My room has no air conditioner."],
  "左邊": ["銀行在學校的左邊。", "Bank ada di sebelah kiri sekolah.", "The bank is to the left of the school."],
  "第": ["今天是第一天。", "Hari ini hari pertama.", "Today is the first day."],
  "城市": ["高雄是一個大城市。", "Kaohsiung itu kota besar.", "Kaohsiung is a big city."],
  "打開": ["請打開書。", "Tolong buka bukunya.", "Please open the book."],
  "菜": ["媽媽做的菜很好吃。", "Masakan Ibu enak.", "Mum's cooking is delicious."],
};
const hcShapeB = i => [hcL('Lihat bagiannya, bayangkan kejadiannya.', 'See the parts, picture the scene.'), hcL('Tulis sekali di telapak tangan sambil sebut bagiannya.', 'Trace it on your palm while naming the parts.'), hcL('Tutup mata, bayangkan hurufnya, lalu buka lagi.', 'Close your eyes, picture it, then look again.')][i % 3];
function hcTeachWords(n, L, u, out) {
  const V = (u.plus ? u.plus : u.vi.map(i => L.vocab[i])).map(hcWithEx); const grp = HC.pc === 'pelan' ? 2 : 3; const sh = hcSeenHz(); const done = new Set();
  out.push(hcSay(`${hcKick(u.plus ? 'Di luar buku, tapi sering dipakai' : 'Bagian ini', u.plus ? 'Beyond the book, but common' : 'This part')}<div class="hc-chips">${V.map(v => `<span class="hz">${esc(v.hz)}</span>`).join('')}</div><p>${hcL('Caranya: dengar, tangkap artinya, lalu ingat bentuk hurufnya lewat cerita.', 'The way: listen, catch the meaning, then remember the shape through a story.')}</p>`, { ex: 'happy', b: hcL(V.length + ' kata, pelan-pelan saja.', V.length + ' words, no rush.') }));
  let gs = 0;
  for (let a = 0; a < V.length; a += grp) {
    const g = V.slice(a, a + grp); const sq = [];
    g.forEach((v, j) => {
      const kn = hcKc('w:' + v.hz) > 0.8; if (kn && HC.pc === 'ringkas') return;
      if (j === 1 && !kn) { const q = hcQGuessW(n, v); if (q) { out.push(q); gs++; } }
      out.push(hcSay(hcWordHTML(n, v), { w: v, n, say: v.hz, ex: ['happy', 'joy', 'wow'][(a + j) % 3], g: j === 0 ? 'point' : 'nod', b: hcL('Dengar, lalu tirukan: ', 'Listen, then repeat: ') + v.hz, more: () => hcWordHTML(n, v, 1) + hcSoundTip(v.y && v.y.length ? v.y : hcSylls(v.py)) }));
      const nw = [...new Set([...v.hz].filter(isHan))].filter(c => !done.has(c) && !sh[c] && (HC_HZ[c] || charStory(c))); nw.forEach(c => done.add(c));
      const ys = v.y && v.y.length ? v.y : hcSylls(v.py), hs = [...v.hz]; nw.forEach((c, m) => { const y = ys.length === hs.length ? ys[hs.indexOf(c)] : ''; out.push(hcSay(() => `${hcKick('Ingat bentuknya', 'Remember the shape')}${hs.length > 1 ? `<div class="hc-inw hz">${hs.map(x => (x === c ? `<b>${x}</b>` : `<span>${x}</span>`)).join('')}</div>` : ''}${hcShape(c, { y, fam: 1 })}`, { ex: 'think', hz: [c], b: hcShapeB(a + j + m) })); }); if (nw.length) sq.push([v, nw[Math.floor(Math.random() * nw.length)]]);
    });
    shuffle(g).forEach((v, j) => { const s = sq.find(x => x[0] === v); out.push(s && j < 2 ? hcQShape(n, v, s[1]) : hcQWord(n, v, hcKc('w:' + v.hz) < 0.45 ? (j % 2 && voiceOK() ? 'hear' : 'mean') : undefined)); });
  }
  shuffle(V).slice(0, Math.min(HC.pc === 'pelan' ? 4 : 3, V.length)).forEach(v => out.push(hcQWord(n, v, v.ex && v.ex.zh.includes(v.hz) ? 'cloze' : 'hz')));
  const b = shuffle(V).map(v => v.ex && hcQBuild(n, v.ex.zh, v.ex.py, hcTr(v.ex), 'w:' + v.hz)).find(Boolean); if (b) out.push(b);
  out.push(hcSay(`${hcKick('Catat di 小本本 (xiǎo běn běn, buku kecil)', 'For your 小本本 (xiǎo běn běn, little notebook)')}<div class="hc-nb">${V.map(v => `<button data-a="hcsay" data-v="${esc(v.hz)}"><b class="hz">${esc(v.hz)}</b><i>${esc(v.py)}</i><span>${esc(hcTr(v))}</span></button>`).join('')}</div>`, { ex: 'joy', g: 'jump', b: hcL('Tutup artinya dengan tangan, lalu baca lagi dari atas.', 'Cover the meanings and read them again.') }));
}
function hcSoundTip(ys) { const s = new Set(); const l = []; ys.map(y => stripTone(String(y || '')).toLowerCase()).forEach(b => HC_LAFAL.forEach(t => { if (t[0].test(b) && !s.has(t)) { s.add(t); l.push(t); } })); return l.length ? `<p class="hc-note"><b>${hcL('Lafal', 'Pronunciation')}:</b> ${l.slice(0, 2).map(t => esc(hcL(t[1], t[2]))).join(' ')}</p>` : ''; }
const hcPlusV = (num, half) => (HC_PLUS[num] || '').split('\n').filter(Boolean).filter((_, i) => !half || (half === 1 ? i < 5 : i >= 5)).map(l => { const [hz, id, en, zh, xi, xe] = l.split('|'); const py = hcPyOf(hz); const wi = pbWi(hz); return { hz, py, y: py.split(' '), id, en, pos: '', g: 'plus', wid: wi >= 0 ? wi : undefined, ex: { zh, py: hcPyOf(zh), id: xi, en: xe } }; });

/* ---------- pola kalimat ---------- */
const hcAj = (n, gi) => HC_AJ[(KL(n) || {}).num + '.' + gi];
function hcQTrap(n, gi, A = hcAj(n, gi), kc = 'g:' + n + ':' + gi) {
  if (!A || !A.x) return null; const X = A.x, o = shuffle([X[1], X[0]]); const hit = A.e.map(hcEx).find(e => e.zh === X[1]);
  return { t: 'q', kc, ty: 'cloze', col: 1, ask: X[4] ? hcL(X[4], X[5]) : hcL('Mana yang benar?', 'Which one is right?'), big: hit ? `<small class="hc-tr">${esc(hit.tr)}</small>` : '', bigc: 'hc-sub', opts: o.map(x => `<span class="hz">${esc(x)}</span>`), a: o.indexOf(X[1]), say: X[1], why: () => `<p>${hcMix(hcL(X[2], X[3]))}</p>${hcSent(X[1], hcPyOf(X[1]), hit ? hit.tr : '')}`, diag: () => '' };
}
function hcKeys(A, form) { const f = [...new Set([...String(form || '').replace(/[（(].*?[)）]/g, '')].filter(isHan))]; const q = !form || hcFormEx(form) || f.length > 5 ? [...(A.y[3] || '')].filter(isHan) : f; if (q.length) return q.join(''); const m = A.b && A.b[1].split('|').find(x => /\*\d$/.test(x)); return m ? m.replace(/\*?\d$/, '') : ''; }
/* istilah buku yang tidak menolong pemula diganti kata biasa */
const hcTi = s => String(s).replace(/\bVaux\b/g, hcL('Kata bantu', 'Helper verb')).replace(/ ?\(Vst?\)/g, '').replace(/\bVst\b/g, hcL('kata kerja keadaan', 'state verb'));
function hcTeachGram(n, L, gi, out, A = hcAj(n, gi), kc = 'g:' + n + ':' + gi) {
  const g = gi === null ? null : L.grammar[gi]; const E = A.e.map(hcEx); const ks = hcKeys(A, g ? g.form : A.f); const ti = g ? hcTi(hcTr(g.t)) : hcL(...A.t);
  const row = e => `<div class="hc-sent">${hcSpk(e.zh)}<div><div class="hc-zh">${hcMark(hcRuby(e.zh, e.py), ks)}</div><div class="hc-tr">${esc(e.tr)}</div></div></div>`;
  /* 1. suara → bayangan → arti */
  out.push(hcSay(`${hcKick('Bayangkan', 'Picture this')}<p class="hc-task">${hcMix(hcL(...A.s))}</p><p class="hc-note">${hcL('Dengar dulu tanpa membaca. Bayangkan kejadiannya.', 'Listen first without reading. Picture the scene.')}</p><div class="hc-ear">${hcSpk(E[0].zh, 'xl')}</div><details class="hc-det"><summary>${hcL('Lihat kalimatnya', 'Show the sentence')}</summary>${row(E[0])}</details>`, { say: E[0].zh, ex: 'happy', g: 'wave', b: hcL('Telinga dulu, mata belakangan.', 'Ears first, eyes later.') }));
  /* 2. tebak dari contoh */
  const Q = A.q, ix = shuffle(Q[2].map((_, i) => i)); const zh = x => (/^[㐀-鿿]+$/.test(x) ? `<span class="hz">${esc(x)}</span>` : hcMix(x));
  out.push({ t: 'q', guess: 1, kc, ask: hcL('Tebak dulu, tidak dinilai. ', 'Just guess, it is not graded. ') + hcL(Q[0], Q[1]), bigc: 'hc-exs', big: E.map(row).join(''), opts: ix.map(i => zh(hcL(Q[2][i], Q[3][i]))), a: ix.indexOf(Q[4]), col: 1 });
  /* 3. inti + gambar */
  const vis1 = A.b ? hcLane(A.b) : A.v ? hcVis(A.v) : ''; const book = () => `${g ? `${hcFormEx(g.form) ? '' : `<p class="hc-note"><b>${hcL('Rumus di buku', 'Formula in the book')}</b></p><div class="hc-form">${hcForm(g.form.replace(/^A\.\s+/, ''))}</div>`}<p>${hcMix(hcTr(g.note))}</p>` : `<p class="hz">${esc(A.f)}</p>`}${hcSent(E[E.length - 1].zh, E[E.length - 1].py, E[E.length - 1].tr, { parse: 1, num: L.num, max: 1 })}`;
  out.push(hcSay(`<h3>${hcMix(ti)}</h3><p class="hc-core">${hcEm(hcL(...A.a))}</p>${!A.b && A.v && /^(tl|jc|rng|bar|map)$/.test(A.v[0]) ? row(E[0]) : ''}${vis1 || E.slice(0, 2).map(row).join('')}<p class="hc-rule">${hcMix(hcL(...A.m))}</p>`, { ex: 'wow', g: 'point', b: hcAskU((gi || 0) + (L.num || 0)), more: book }));
  if (A.b && A.v) out.push(hcSay(`${hcKick(A.v[0] === 'grow' ? 'Kalimatnya tumbuh' : 'Lihat gambarnya', A.v[0] === 'grow' ? 'Watch it grow' : 'See it')}${hcVis(A.v)}${A.v[0] === 'grow' ? `<p class="hc-note">${hcL('Ketuk tiap baris, ulangi keras-keras dari atas ke bawah.', 'Tap each line and repeat aloud, top to bottom.')}</p>` : ''}`, { ex: 'joy', say: A.v[0] === 'grow' ? A.v[A.v.length - 1] : '', b: A.v[0] === 'grow' ? hcL('Mulai pendek, tambah satu per satu.', 'Start short, add one piece at a time.') : hcL('Sekarang lihat bedanya.', 'Now see the difference.') }));
  /* 4. salah vs benar, lalu latihan dari mudah ke sulit */
  const tr = hcQTrap(n, gi, A, kc); if (tr) out.push(tr);
  const bs = E.slice().reverse().map(e => hcQBuild(n, e.zh, e.py, e.tr, kc)).filter(Boolean); const qs = g ? hcGramQs(n, gi) : []; const mc = qs.filter(q => q.t === 'q'), bk = qs.filter(q => q.t === 'build'); const need = HC.pc === 'ringkas' ? 1 : HC.pc === 'pelan' ? 4 : 3; const P = []; [bs[0], mc[0], bk[0], bs[1], mc[1]].forEach(q => { if (q && P.length < need) P.push(q); }); out.push(...P);
  /* 5. kalimat sendiri */
  out.push({ t: 'free', kc, ty: 'recall', q: { pr: A.y.slice(0, 2), md: A.y[2], need: A.y[3].split(' ').filter(Boolean), m: A.m } });
  /* 6. bawa pulang */
  const vs = HC_VS.find(z => z[0].some(q => ks && q.length <= 2 && [...q].every(c => ks.includes(c)) && [...q].length === [...ks].length)); out.push(hcSay(`${hcKick('Bawa pulang', 'Take home')}<p class="hc-rule big">${hcMix(hcL(...A.m))}</p>${row(E[0])}${A.r ? `<p class="hc-tw"><b>${hcL('Di Taiwan', 'In Taiwan')}</b> ${hcMix(hcL(...A.r))}</p>` : ''}`, { ex: 'joy', g: 'jump', say: E[0].zh, b: hcL('Satu kalimat ini saja yang perlu diingat.', 'This one line is all you need to keep.'), more: vs ? () => `<p class="hc-note">${hcL('Sering tertukar', 'Often confused')}:</p>${hcVsHTML(vs)}` : undefined }));
}
/* diajarkan ulang: sudut lain (salahnya di mana, gambar lain, contoh lain), bukan mengulang layar yang sama */
function hcTeachAgain(n, L, gi, out) {
  const A = hcAj(n, gi), g = L.grammar[gi]; if (!A) return; const E = A.e.map(hcEx), x = E[E.length - 1];
  out.push(hcSay(`<h3>${hcMix(hcTr(g.t))}</h3><p class="hc-x"><s class="hz">${esc(A.x[0])}</s><b class="hz">${esc(A.x[1])}</b></p><p class="hc-core">${hcEm(hcL(A.x[2], A.x[3]))}</p>${A.v ? hcVis(A.v) : A.b ? hcLane(A.b) : ''}<p class="hc-rule">${hcMix(hcL(...A.m))}</p>`, { say: A.x[1], ex: 'think', g: 'point', b: hcL('Kali ini kita mulai dari salahnya.', 'This time we start from the mistake.'), more: () => hcSent(x.zh, x.py, x.tr, { parse: 1, num: L.num, max: 1 }) }));
  const ks = [...new Set([...g.form].filter(isHan))], vs = HC_VS.find(z => z[0].some(q => q.length <= 2 && ks.length && ks.length <= 3 && [...q].every(c => ks.includes(c)))); if (vs) out.push(hcSay(hcVsHTML(vs), { ex: 'wow', b: hcL('Ini pasangan yang paling sering tertukar.', 'This is the pair people mix up most.') }));
  const t = hcQTrap(n, gi); if (t) out.push(t); const b = shuffle([...E.map(e => hcQBuild(n, e.zh, e.py, e.tr, 'g:' + n + ':' + gi)), ...hcGramQs(n, gi)].filter(Boolean))[0]; if (b) out.push(b);
}
/* pembuka bab: sasaran nyata + satu tebakan pembuka */
function hcTeachOpen(n, L, B, out, nm) {
  out.push(hcSay(`<h3><span class="hz">${esc(L.title.zh)}</span></h3><p class="hc-py2">${esc(L.title.py)} · ${esc(hcTr(L.title))}</p><p class="hc-core">${B ? esc(hcL(...B.hook)) : ''}</p><p><b>${hcL('Sesudah bab ini', 'After this chapter')}:</b> ${esc(hcTr(L.goal).replace(/^(Setelah (pelajaran|lesson) ini,?|After this lesson,?)\s*/i, ''))}</p>`, { ex: 'wave', g: 'wave', b: hcL(`Halo${nm}! Bab ${L.num} kita mulai pelan-pelan ya.`, `Hi${nm}! Let’s start Chapter ${L.num}.`), say: L.title.zh }));
  const w = hcWarm(n, 3); if (w.length) { out.push(hcSay(`<p>${hcL('Tiga pertanyaan dari bab sebelumnya dulu. Mengingat ulang sebentar membuat pelajaran baru lebih mudah menempel.', 'Three questions from earlier chapters first. A quick recall makes new material stick.')}</p>`, { ex: 'think', b: hcL('Pemanasan dulu!', 'Warm-up first!') })); out.push(...w); }
  const ls = L.dialog.filter(x => { const l = [...x.zh].filter(isHan).length; return l >= 5 && l <= 14; }).slice(1, 3); if (ls.length) out.push(hcSay(`${hcKick('Di akhir bab kamu bisa bilang ini', 'By the end you can say this')}${ls.map(x => hcSent(x.zh, x.py, hcTr(x))).join('')}`, { ex: 'joy', say: ls[0].zh, b: hcL('Belum paham? Memang belum waktunya. Dengarkan dulu.', 'Not clear yet? That’s fine. Just listen.') }));
  const gi = Math.floor(Math.random() * L.grammar.length), q = hcQTrap(n, gi); if (q) out.push(Object.assign(q, { guess: 1, ask: hcL('Tes kecil, boleh salah. ', 'A tiny pretest, mistakes are fine. ') + q.ask, after: () => `${hcMix(hcL(L.grammar[gi] && hcAj(n, gi).x[2] || '', hcAj(n, gi).x[3] || ''))}` }));
  if (B) out.push(hcSay(`<h3>${hcL('Jebakan bab ini', 'Watch out for this')}</h3><p class="hc-core">${hcEm(hcL(...B.trap))}</p><p class="hc-note">${hcL('Kesalahan yang paling sering dibuat orang Indonesia di bab ini.', 'The most common slip in this chapter.')}</p>`, { ex: 'wow', g: 'point', b: hcL('Simpan ini baik-baik.', 'Keep this in mind.') }));
}

/* ---------- dialog ---------- */
function hcQGist(n, dk, ls) {
  const c = ls.filter(x => { const l = [...x.zh].filter(isHan).length; return l >= 4 && l <= 18; }); const r = shuffle(c)[0]; if (!r) return null; const mine = new Set(ls.map(x => hcTr(x))); const oth = shuffle(hcLs().filter(L => L.n !== n).flatMap(L => L.dialog).filter(x => { const l = [...x.zh].filter(isHan).length; return l >= 4 && l <= 18 && !mine.has(hcTr(x)); })).slice(0, 2); const o = shuffle([r, ...oth]);
  const kw = pbSeg(r.zh).filter(x => x.han && x.wi >= 0 && /^(N|V|Vs|Vst|Vi|V-sep)/.test(W[x.wi].o || '')).sort((a, b) => b.t.length - a.t.length).slice(0, 2);
  return { t: 'q', kc: 'd:' + n + ':' + dk, ty: 'listen', col: 1, ask: hcL('Yang mana dibicarakan di dialog tadi?', 'Which of these was in the dialogue?'), big: `<button class="btn sec" data-a="hcdlg">${ICON('headphone')} ${hcL('Dengar lagi', 'Listen again')}</button>`, bigc: 'hc-sub', opts: o.map(x => esc(hcTr(x))), a: o.indexOf(r), say: r.zh, hint: () => hcL(`Tangkap kata kuncinya: ${kw.map(x => x.t + ' (' + shortMean(wMean(W[x.wi])) + ')').join(', ')}.`, `Catch the keywords: ${kw.map(x => x.t + ' (' + shortMean(wMean(W[x.wi])) + ')').join(', ')}.`), why: () => `${hcSent(r.zh, r.py, hcTr(r))}<p class="hc-note">${hcL('Saat tes listening, tidak perlu menangkap semua kata. Cukup kata kuncinya, lalu rangkai jadi cerita.', 'In a listening test you don’t need every word. Catch the keywords and build the story.')}</p>`, diag: () => hcL('Itu dari cerita lain.', 'That is from another story.') };
}
const hcLine = (x, L, seen) => `<div class="hc-who hz">${esc(x.sp)}</div><div class="hc-sent">${hcSpk(x.zh)}<div class="hc-zh">${hcRuby(x.zh, x.py)}</div></div><details class="hc-det hc-gs"><summary>${hcL('Tebak artinya, lalu buka', 'Guess, then open')}</summary><p class="hc-trb">${esc(hcTr(x))}</p>${hcParse(x.zh, { num: L.num, max: 1, seen })}</details>`;

/* ---------- kalimat sendiri: bank kata untuk yang belum lancar mengetik hanzi ---------- */
function hcBank(q, on) {
  if (!on && HC.pc !== 'pelan') return ''; if (!q.bk) { const m = hcSeg(q.md).filter(x => x.han).map(x => x.t); const ex = shuffle(['我', '不', '很', '在', '也', '的', '了', '去', '你', '是'].filter(x => !m.includes(x))).slice(0, 2); q.bk = shuffle([...new Set([...m, ...ex])]); }
  return `<div class="hc-bank"><small>${hcL('Bank kata: ketuk untuk memasukkan', 'Word bank: tap to insert')}</small><div>${q.bk.map(x => `<button class="hz" type="button" data-a="hcput" data-v="${esc(x)}">${esc(x)}<i>${esc(hcPyOf(x))}</i></button>`).join('')}<button type="button" data-a="hcdel">${hcL('Hapus', 'Clear')}</button></div>${q.m ? `<p class="hc-note">${hcMix(hcL(...q.m))}</p>` : ''}</div>`;
}
/* ulang bertahap untuk bicara. Kalimat panjang: per anak kalimat. Satu kalimat: dirangkai dari belakang (同學 → 新同學 → 她是新同學), supaya iramanya tetap utuh. */
function hcLadder(zh) {
  const whole = zh.replace(/[。！？!?.，、,\s]+$/, ''), cl = whole.split(/[。！？!?，,；]/).map(x => x.trim()).filter(x => [...x].filter(isHan).length > 1); let u = [];
  if (cl.length > 1) u = [...cl.slice(0, 3), whole]; else { const w = pbSeg(whole).filter(x => x.t.trim()); if (w.filter(x => x.han).length < 3) return ''; const k = Math.min(3, w.length - 1); for (let i = k; i > 0; i--) u.push(w.slice(Math.round(w.length * i / (k + 1))).map(x => x.t).join('')); u.push(whole); }
  u = [...new Set(u)].filter(x => [...x].filter(isHan).length > 1); if (u.length < 2) return '';
  return `<div class="hc-lad"><small>${hcL('Ulangi bertahap, ketuk satu per satu', 'Build it up, tap one by one')}</small>${u.map(x => `<button class="hz" data-a="hcsay" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
}

/* ---------- jawaban "Tanya Hacimi" memakai naskah yang sama ---------- */
function hcAjAns(d) {
  const x = d.x, A = x.xi !== undefined ? HC_AJX[x.xi] : hcAj(x.n, x.gi); const ti = x.xi !== undefined ? hcL(...A.t) : hcTi(hcTr(KL(x.n).grammar[x.gi].t));
  return `<h3>${hcMix(ti)}</h3><p class="hc-core">${hcEm(hcL(...A.a))}</p>${A.b ? hcLane(A.b) : A.v ? hcVis(A.v) : ''}<p class="hc-x"><s class="hz">${esc(A.x[0])}</s><b class="hz">${esc(A.x[1])}</b></p><p class="hc-note">${hcMix(hcL(A.x[2], A.x[3]))}</p>${A.e.slice(0, 2).map(hcEx).map(e => hcSent(e.zh, e.py, e.tr)).join('')}<p class="hc-rule">${hcMix(hcL(...A.m))}</p><div class="hc-src">${esc(d.src || '')}</div><div class="hc-acts">${hcAct(hcL('Belajar pola ini', 'Study this pattern'), 'hcgo', x.xi !== undefined ? 'x:' + x.xi : 'g:' + x.gi, x.xi !== undefined ? hcLs()[14].n : x.n)}</div>`;
}

/* ---------- pola lanjutan (Bab 16 dan seterusnya, menuju A2) ---------- */
const hcXUnit = i => ({ k: 'x:' + i, ti: hcL(...HC_AJX[i].t), ic: 'grammar', min: 5, xi: i });
const hcXDone = i => { const c = hcS().ch[hcLs()[14].n]; return c && c['x:' + i] !== undefined; };
const hcXNext = () => { const i = HC_AJX.findIndex((_, k) => !hcXDone(k)); return i < 0 ? null : hcXUnit(i); };
function hcXCard() {
  const n = hcLs()[14].n, d = HC_AJX.filter((_, i) => hcXDone(i)).length;
  return `<section class="card glass hc-c"><div class="hc-hd"><h2>${hcL('Sesudah Bab 15: pola menuju A2', 'After Chapter 15: patterns towards A2')}</h2><b>${d}/${HC_AJX.length}</b></div><p class="small muted">${hcL('Pola Bab 16 dan yang sering muncul di kelas dan tes TOCFL.', 'Chapter 16 patterns and others common in class and TOCFL tests.')}</p><details class="hc-det"><summary>${hcL('Lihat daftarnya', 'Show the list')}</summary><div class="hc-us">${HC_AJX.map((A, i) => `<button class="hc-u${hcXDone(i) ? ' ok' : ''}" data-a="hcgo" data-v="x:${i}" data-n="${n}"><span class="n">${hcXDone(i) ? ICON('check') : i + 1}</span><span class="grow"><b>${hcMix(hcL(...A.t))}</b></span><i>5′</i></button>`).join('')}</div></details></section>`;
}
