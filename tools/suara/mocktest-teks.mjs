// Kalimat listening Mocktest Terverifikasi → teks.json untuk render.py (suara Hacimi).
// Pakai: node tools/suara/mocktest-teks.mjs <keluaran.json> [suara.js yang sudah ada]
// Satu entri = { k, v, t, py, p, s, n, g } seperti keluaran ekspor.mjs. v = F (guru/narator) atau M (lawan bicara pria).
// Kalimat panjang juga dipecah per kalimat, karena HV.find (134-hacimi-suara.js) bisa menyusun klip dari kalimat-kalimatnya.
// Klip yang sidik jarinya sudah ada di suara.js tidak dimasukkan lagi.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'mocktest.js'), 'utf8'), { window: w });
const ada = new Set(); const sj = process.argv[3] || path.join(ROOT, 'suara.js');
if (fs.existsSync(sj)) { vm.runInNewContext(fs.readFileSync(sj, 'utf8'), { window: w }); (w.XB_SUARA.p || []).forEach(([, l]) => l.split(' ').forEach(x => ada.add(x.split('.')[0]))); }

const han = c => /[㐀-鿿]/.test(c);
const key = t => [...String(t)].filter(c => /[㐀-鿿A-Za-z0-9]/.test(c)).join('');                // sama dengan HV.key
const fnv = s => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };   // sama dengan HV.hash
const suku = py => String(py || '').normalize('NFC').split(/[\s,.;:!?，。、！？；：“”"'()（）*…—\-/]+/).filter(x => /\p{L}/u.test(x)).map(x => x.toLowerCase());
const potong = t => (String(t).match(/[^。！？!?\n]+[。！？!?\n]*/g) || []).flatMap(x => x.split(/\s+/)).filter(x => key(x));   // sama dengan HV.find

const M = new Map(), lewat = [], sudah = { n: 0 };
function add(t, py, v) {
  t = String(t || '').trim(); const k = key(t); if (!k || /[A-Za-z0-9]/.test(k)) return lewat.push(t);   // angka/latin: HV memakai suara HP
  const y = suku(py), n = [...k].length; if (y.length !== n) return lewat.push(t + ' (pinyin ' + y.length + '≠' + n + ')');
  if (ada.has(fnv(v + k))) { sudah.n++; return; }
  if (!M.has(v + k)) M.set(v + k, { k, v, t, py: y.join(' '), p: 1, s: 'mt', n, g: 'mt' });
}
/* satu ucapan: utuh bila pendek, dan selalu juga per kalimat supaya ada cadangan */
function ucap(t, py, v) {
  const p = potong(t); const y = suku(py); let at = 0;
  if (p.length < 2 || [...key(t)].length <= 30) add(t, py, v);
  if (p.length >= 2) p.forEach(x => { const n = [...x].filter(han).length; add(x, y.slice(at, at + n).join(' '), v); at += n; });
}
for (const [kode, m] of Object.entries(w.TF_MOCK.modul)) {
  if (kode[0] !== 'L') continue;
  m.forEach(it => {
    if (it.type === 'L1') it.opts.forEach(o => { ucap(o.zh, o.py, 'F'); ucap(o.zh, o.py, 'M'); });
    else { it.dlg.forEach(l => ucap(l.zh, l.py, l.sp === 'M' ? 'M' : 'F')); ucap('問：' + it.q.zh, 'wèn ' + it.q.py, 'F'); }
  });
}
const L = [...M.values()]; fs.writeFileSync(process.argv[2] || 'teks.json', JSON.stringify(L));
console.log(`${L.length} klip baru (F ${L.filter(x => x.v === 'F').length}, M ${L.filter(x => x.v === 'M').length}), ${sudah.n} sudah ada di suara.js, ${lewat.length} memakai suara HP`); lewat.forEach(x => console.log('  lewat:', x));
