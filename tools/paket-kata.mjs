// Xiaobu — daftar kata target untuk Paket Harian.
// Menulis tools/paket-kata.json: per topik TOCFL, kata A2 (level 0–3) beserta berapa kali muncul
// di semua teks kalimat/dialog app. Kata "yatim" (0 kali) diprioritaskan sebagai target paket baru.
//   node tools/paket-kata.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), box);
const W = box.window.XB_DATA.words;
// korpus kalimat: modul app kecuali data kata, + ctx.js + sd.js + paket yang sudah ada
const skip = new Set(['005-data-vix.js', '006-data-ch-t.js']);
let corpus = '';
for (const f of fs.readdirSync(path.join(root, 'src/app'))) if (!skip.has(f)) corpus += fs.readFileSync(path.join(root, 'src/app', f), 'utf8');
for (const f of ['ctx.js', 'sd.js']) corpus += fs.readFileSync(path.join(root, f), 'utf8');
const pk = path.join(root, 'src/paket');
if (fs.existsSync(pk)) for (const f of fs.readdirSync(pk)) if (f.endsWith('.json')) corpus += fs.readFileSync(path.join(pk, f), 'utf8');
const han = corpus.match(/[\u3400-\u9fff]+/g).join('|');
// "筷(子)" → ["筷子","筷"]: bentuk lengkap dulu; bentuk pendek hanya dihitung kalau ≥2 huruf (hindari huruf tunggal yang ada di mana-mana)
const forms = w => { const full = w.replace(/[()（）]/g, ''); const short = w.replace(/[(（][^)）]*[)）]/g, ''); return full === short || [...short].length < 2 ? [full] : [full, short]; };
const count = w => { let n = 0, k = -1; while ((k = han.indexOf(w, k + 1)) >= 0 && n < 50) n++; return n; };
const out = {};
for (const w of W) {
  if (w.l > 3 || w.dom === 'ee' || w.dom === 'semi') continue;
  const c = w.c || '其他';
  (out[c] = out[c] || []).push({ hz: w.w, py: w.p, id: w.m[0], lv: w.l, pos: w.o, n: Math.max(...forms(w.w).map(count)) });
}
const sum = {};
for (const c in out) { out[c].sort((a, b) => a.n - b.n || a.lv - b.lv); sum[c] = { all: out[c].length, yatim: out[c].filter(x => x.n === 0).length, jarang: out[c].filter(x => x.n > 0 && x.n < 3).length }; }
fs.writeFileSync(path.join(root, 'tools/paket-kata.json'), JSON.stringify(out));
console.log(JSON.stringify(sum, null, 1));
