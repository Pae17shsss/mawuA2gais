// Memasukkan arti kata B2/C1 dari bahan/arti-b2c1/*.tsv ke data.js.
//   node bahan/gabung-arti.mjs          → tulis ke data.js
//   node bahan/gabung-arti.mjs --cek    → hanya laporan, tidak menulis
// Format tiap baris tsv:  i ⇥ arti Indonesia [⇥ arti Inggris]
// Arti Inggris yang tidak ditulis diambil dari CC-CEDICT (mdict.js), diringkas ke dua makna pertama.
// Hanya kata yang BELUM punya arti yang diisi; nomor kata (i) dan semua isi lain tidak disentuh,
// jadi progres belajar yang tersimpan per nomor kata tetap aman.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cekSaja = process.argv.includes('--cek');
const PRE = 'window.XB_DATA=';
const src = fs.readFileSync(path.join(root, 'data.js'), 'utf8');
if (!src.startsWith(PRE)) throw new Error('data.js tidak diawali window.XB_DATA=');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(src, ctx); vm.runInContext(fs.readFileSync(path.join(root, 'mdict.js'), 'utf8'), ctx);
const D = ctx.window.XB_DATA; const W = D.words;
if (src !== PRE + JSON.stringify(D) + ';') throw new Error('data.js tidak bisa ditulis ulang persis sama — periksa formatnya dulu');

const MD = new Map();
for (const ln of ctx.window.XB_MD.w.split('\n')) { const [h, p, e] = ln.split('\t'); if (h && e) { if (!MD.has(h)) MD.set(h, []); MD.get(h).push({ p, e }); } }
const norm = s => String(s || '').normalize('NFC').replace(/\s+/g, '').toLowerCase();
function cedict(w) {
  const c = MD.get(w.w) || MD.get(w.s) || []; const m = c.find(x => norm(x.p) === norm(w.p)) || c[0]; if (!m) return '';
  const parts = m.e.split(/;\s*/).map(x => x.replace(/CL:[^;]*/g, '').replace(/\[[^\]]*\]/g, '').replace(/\((PRC|Tw|coll\.|lit\.|fig\.)\)/g, '').replace(/\s+/g, ' ').trim())
    .filter(x => x && !/^(see |also written|also pr\.|variant of|old variant|abbr\. for|surname )/i.test(x));
  const full = parts.filter(x => !x.endsWith('…'));
  return (full.length ? full : parts.map(rapikan)).filter(Boolean).slice(0, 2).join('; ');
}
// makna yang terpotong di tengah ("sleeveless garment (vest, waistcoat,…"): buang kurung yang tidak tertutup
// dan kata sambung yang menggantung di ujung
function rapikan(x) {
  x = x.replace(/…$/, '');
  if ((x.match(/\(/g) || []).length > (x.match(/\)/g) || []).length) x = x.slice(0, x.lastIndexOf('('));
  let y; do { y = x; x = x.replace(/[\s,;:]+$/, '').replace(/\s+(or|and|a|an|the|of|by|to|in|on|for|with|from|at|as|etc|sb|sth)$/i, ''); } while (x !== y);
  return x.trim();
}

const dir = path.join(root, 'bahan', 'arti-b2c1');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsv')).sort();
const arti = new Map(); const masalah = [];
for (const f of files) {
  fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).forEach((ln, k) => {
    if (!ln.trim()) return; const [i, id, en] = ln.split('\t');
    const w = W[+i];
    if (!w || String(w.i) !== i) return masalah.push(`${f}:${k + 1} nomor ${i} tidak ada`);
    if (!id || !id.trim()) return masalah.push(`${f}:${k + 1} ${w.w} arti Indonesia kosong`);
    if (arti.has(+i)) masalah.push(`${f}:${k + 1} ${w.w} ganda`);
    arti.set(+i, [id.trim(), (en || '').trim()]);
  });
}
let isi = 0, lewati = 0, tanpaEn = [];
const sebelum = W.map(w => JSON.stringify(Object.assign({}, w, { m: undefined })));
for (const [i, [id, en0]] of arti) {
  const w = W[i]; if (w.m && w.m[0]) { lewati++; continue; }
  const en = en0 || cedict(w); if (!en) tanpaEn.push(w.w);
  w.m = [id, en || id]; isi++;
}
// pemeriksaan: hanya field m yang boleh berubah, jumlah dan urutan kata tetap
W.forEach((w, k) => { if (JSON.stringify(Object.assign({}, w, { m: undefined })) !== sebelum[k]) masalah.push('isi lain berubah pada nomor ' + k); });
const sisa = W.filter(w => !(w.m && w.m[0])).length;
console.log(`${files.length} file, ${arti.size} arti terbaca → diisi ${isi}, dilewati (sudah berarti) ${lewati}; kata tanpa arti tersisa: ${sisa}`);
if (tanpaEn.length) console.log(`Tanpa arti Inggris (${tanpaEn.length}), Inggris diisi teks Indonesia: ${tanpaEn.join(' ')}`);
if (masalah.length) { console.log('MASALAH:\n  ' + masalah.slice(0, 30).join('\n  ')); process.exit(1); }
if (!cekSaja) { fs.writeFileSync(path.join(root, 'data.js'), PRE + JSON.stringify(D) + ';'); console.log('data.js ditulis.'); }
