// Pemeriksa bank Mocktest Terverifikasi (blueprint MEMORI_MOCKTEST bagian 10).
//   node tools/mocktest-cek.mjs            cek struktur: jumlah 10/8/7, kunci, ikon, pinyin, bacaan Taiwan
//   node tools/mocktest-cek.mjs --penuh    + cakupan kosakata per level (memuat data.js, ±2 detik)
// Galat = soal tidak boleh masuk bank. Peringatan = perlu ditinjau manusia.
// Syarat "tidak ada potongan ≥ 7 hanzi yang sama dengan soal resmi" tidak bisa dicek otomatis (teks resmi tidak disimpan).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JB = ['kata', 'angka', 'siapa', 'batal', 'urutan', 'negasi', 'mutlak', 'gema', 'ide', 'tersirat', 'parafrase', 'pola'];
const BG = ['none', 'home', 'street', 'school', 'shop', 'park', 'rain', 'night', 'sea', 'office', 'hospital'];
const N_OPT = { L1: 3, Lpic: 3, Ltxt: 4, Rpic: 3, Rfill: 3, Rcomp: 4 };
const TAHAP = { 1: 10, 2: 8, 3: 7 };
const MAXL = { A1: 2, A2: 3, B1: 4 };                      // level kata maksimum (0 N1 … 4 B1)
const TW = [['垃圾', 'lè sè'], ['星期', 'xīng qí'], ['研究', 'yán jiù']];
const han = c => /[㐀-鿿]/.test(c);

function muat(file, names) {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), { window: w, Math, console });
  return names.map(n => w[n]);
}
/* suku kata pinyin: token huruf saja; angka, (1), * dan tanda baca dilewati */
const suku = py => String(py || '').normalize('NFC').split(/[\s,.;:!?，。、！？；：“”"'()（）*…—\-/]+/).filter(x => /\p{L}/u.test(x) && !/^[0-9]+$/.test(x)).map(x => x.toLowerCase());

/* semua pasangan teks → pinyin di satu butir soal, dengan nama letaknya */
function pasangan(it) {
  const P = [], add = (zh, py, at) => { if (zh) P.push({ zh, py, at }); };
  (it.dlg || []).forEach((l, k) => add(l.zh, l.py, 'dlg' + k));
  if (it.q) add(it.q.zh, it.q.py, 'q');
  if (it.type === 'Rpic' || it.type === 'Rfill' || it.type === 'Rcomp') add(it.zh, it.py, 'teks');
  if (Array.isArray(it.opts)) it.opts.forEach((o, k) => { if (o && o.zh) add(o.zh, o.py, 'opsi' + k); else if (typeof o === 'string') add(o, (it.optsPy || [])[k], 'opsi' + k); });
  (it.qs || []).forEach(q => { add(q.zh, q.py, q.id + '.tanya'); q.opts.forEach((o, k) => add(o, (q.optsPy || [])[k], q.id + '.opsi' + k)); });
  return P;
}

export function cekMock({ penuh = false } = {}) {
  const err = [], warn = [], info = [];
  const [M] = muat('mocktest.js', ['TF_MOCK']); const [ICONS] = muat('tocfl.js', ['TF_ICONS']);
  if (!M || !M.modul) return { err: ['mocktest.js tidak berisi window.TF_MOCK.modul'], warn, info };
  const ids = new Set(), soal = [], pos = {}, panjang = { n: 0, k: 0 };
  for (const sec of ['L', 'R']) for (const t of [1, 2, 3]) for (const lv of t === 1 ? [''] : ['A1', 'A2', 'B1']) {
    const kode = sec + t + lv, m = M.modul[kode];
    if (!Array.isArray(m)) { err.push(`${kode}: modul tidak ada`); continue; }
    const n = m.reduce((a, it) => a + (it.qs ? it.qs.length : 1), 0);
    if (n !== TAHAP[t]) err.push(`${kode}: berisi ${n} soal, seharusnya ${TAHAP[t]}`);
    m.forEach((it, k) => {
      const nama = `${kode}[${k}] ${it.id || (it.qs && it.qs[0] && it.qs[0].id) || ''}`;
      if (!N_OPT[it.type]) return err.push(`${nama}: tipe ${it.type} tidak dikenal`);
      if (!it.tr || !it.tr.id) err.push(`${nama}: terjemahan tr.id kosong`);
      if (it.pic) cekPic(it.pic, nama);
      if (it.type === 'Lpic' || it.type === 'Rpic') it.opts.forEach((o, j) => cekPic(o, nama + ' opsi ' + j));
      if (it.grup) { const g = m.filter(x => x.grup === it.grup); const at = m.indexOf(g[0]); if (g.some((x, j) => m[at + j] !== x)) err.push(`${nama}: anggota grup ${it.grup} tidak berurutan`); if (g.some(x => JSON.stringify(x.dlg) !== JSON.stringify(g[0].dlg))) err.push(`${nama}: grup ${it.grup} memakai audio berbeda`); }
      const qs = it.qs ? it.qs.map(q => Object.assign({ type: it.type }, q)) : [it];
      qs.forEach(q => {
        const nm = `${kode} ${q.id}`; if (!q.id) return err.push(`${nama}: soal tanpa id`);
        if (ids.has(q.id)) err.push(`${nm}: id ganda`); ids.add(q.id);
        if (!MAXL[q.lv]) err.push(`${nm}: lv "${q.lv}" bukan A1/A2/B1`);
        if (typeof q.b !== 'number') err.push(`${nm}: b (kesulitan) bukan angka`);
        if (!JB.includes(q.jb)) err.push(`${nm}: jebakan "${q.jb}" tidak dikenal`);
        if (!q.exp || !q.exp.id) err.push(`${nm}: pembahasan exp.id kosong`);
        if (!Array.isArray(q.opts) || q.opts.length !== N_OPT[it.type]) err.push(`${nm}: harus ${N_OPT[it.type]} pilihan`);
        else {
          if (!(q.a >= 0 && q.a < q.opts.length)) err.push(`${nm}: kunci a=${q.a} di luar pilihan`);
          const key = q.opts.map(o => JSON.stringify(o && o.zh ? o.zh : o)); if (new Set(key).size !== key.length) err.push(`${nm}: ada dua pilihan yang sama`);
          const tx = q.opts.map(o => (typeof o === 'string' ? o : o && o.zh) || '');
          if (tx.every(Boolean)) { const L = tx.map(x => [...x].filter(han).length), mx = Math.max(...L); panjang.n++; if (L[q.a] === mx && L.filter(x => x === mx).length === 1) panjang.k++; }
          const g = sec + ':' + it.type; (pos[g] = pos[g] || Array(q.opts.length).fill(0))[q.a]++;
        }
        soal.push({ q, it, kode, sec });
      });
      pasangan(it).forEach(({ zh, py, at }) => {
        const h = [...zh].filter(han), y = suku(py);
        if (h.length !== y.length) return err.push(`${nama} ${at}: ${h.length} hanzi ≠ ${y.length} suku kata pinyin — ${zh}`);
        TW.forEach(([w, r]) => { let i = zh.indexOf(w); while (i >= 0) { const s = [...zh.slice(0, i)].filter(han).length, got = y.slice(s, s + w.length).join(' '); if (got.normalize('NFC') !== r) err.push(`${nama} ${at}: ${w} harus dibaca ${r} (bacaan Taiwan), tertulis ${got}`); i = zh.indexOf(w, i + 1); } });
      });
    });
  }
  function cekPic(p, nama) {
    (p.i || []).forEach(x => { if (!ICONS[x]) err.push(`${nama}: ikon "${x}" tidak ada di TF_ICONS`); });
    if (!(p.i || []).length) err.push(`${nama}: gambar tanpa ikon`);
    if (p.b && [...String(p.b)].length > 9) err.push(`${nama}: label gambar "${p.b}" lebih dari 9 karakter`);
    if (p.bg && !BG.includes(p.bg)) err.push(`${nama}: latar "${p.bg}" tidak dikenal`);
  }
  if (panjang.n && panjang.k / panjang.n > 0.3) warn.push(`pilihan benar adalah satu-satunya yang terpanjang di ${Math.round(panjang.k / panjang.n * 100)}% soal berpilihan teks (batas 30%)`);
  info.push(`pilihan benar terpanjang sendiri: ${panjang.k}/${panjang.n} soal`);
  Object.entries(pos).forEach(([g, c]) => { const n = c.reduce((a, b) => a + b, 0), mx = Math.max(...c); info.push(`posisi kunci ${g}: ${c.map((x, k) => 'ABCD'[k] + x).join(' ')}`); if (n >= 8 && mx / n > 0.5) warn.push(`posisi kunci ${g} tidak tersebar: ${c.join('/')}`); });
  if (penuh) cekKata(soal, warn, info);
  info.push(`${soal.length} soal, ${ids.size} id unik`);
  return { err, warn, info, soal: soal.length };
}

/* cakupan kosakata: kata terpanjang di XB_DATA.words, ≥ 90% token harus berlevel ≤ level soal */
function cekKata(soal, warn, info) {
  const [D] = muat('data.js', ['XB_DATA']); const lv = new Map();
  D.words.forEach(w => [w.w, w.s].concat(w.v || []).forEach(f => { if (f && (!lv.has(f) || lv.get(f) > w.l)) lv.set(f, w.l); }));
  const token = s => { const out = []; const z = [...String(s)]; for (let i = 0; i < z.length;) { if (!han(z[i])) { i++; continue; } let L = 1; for (let k = 4; k > 1; k--) if (z.slice(i, i + k).every(han) && lv.has(z.slice(i, i + k).join(''))) { L = k; break; } const w = z.slice(i, i + L).join(''); out.push([w, lv.has(w) ? lv.get(w) : 9]); i += L; } return out; };
  let rendah = 0; const per = {};
  soal.forEach(({ q, it, kode }) => {
    const teks = [it.zh, ...(it.dlg || []).map(l => l.zh), q.zh, q.q && q.q.zh, ...(q.opts || []).map(o => (typeof o === 'string' ? o : o && o.zh) || '')].filter(Boolean).join('');
    const tk = token(teks).filter(([w]) => w.length > 1 || lv.has(w)), ok = tk.filter(([, l]) => l <= MAXL[q.lv]).length, r = tk.length ? ok / tk.length : 1;
    (per[q.lv] = per[q.lv] || []).push(r);
    if (r < 0.9) { rendah++; warn.push(`${kode} ${q.id} (${q.lv}): kosakata sesuai level ${Math.round(r * 100)}% — di atas level: ${[...new Set(tk.filter(([, l]) => l > MAXL[q.lv]).map(([w, l]) => w + (l === 9 ? '?' : '·' + ['N1', 'N2', 'A1', 'A2', 'B1', 'B2', 'C1'][l])))].slice(0, 6).join(' ')}`); }
  });
  Object.entries(per).forEach(([k, a]) => info.push(`kosakata ${k}: rata-rata ${Math.round(a.reduce((x, y) => x + y, 0) / a.length * 100)}% kata sesuai level (${a.length} soal)`));
  info.push(`${rendah} soal di bawah 90% cakupan kosakata`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = cekMock({ penuh: process.argv.includes('--penuh') });
  r.info.forEach(x => console.log('  ' + x)); r.warn.forEach(x => console.log('PERINGATAN ' + x)); r.err.forEach(x => console.error('GALAT ' + x));
  console.log(r.err.length ? `\n${r.err.length} galat — bank belum boleh dirilis` : `\nOK: bank Mocktest lolos (${r.warn.length} peringatan untuk ditinjau)`);
  process.exit(r.err.length ? 1 : 0);
}
