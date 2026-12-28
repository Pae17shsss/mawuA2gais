/* Menambah klip baru ke suara/*.bin + suara.js TANPA mengubah paket yang sudah ada.
   (kemas.py mengemas ulang SEMUA klip dari log lokal; kalau log lama tidak ada, paket lama ikut hilang.)

   node tools/suara/tambah.mjs <folder-kerja> [--izinkan id1,id2] [--coba]

   <folder-kerja> berisi teks.json, klip/*.mp3, dan log_*.jsonl dari render.py / ulang.py.
   Log yang lebih akhir menang: log_f/log_m (putaran 1) < log_u (ulang.py) < log_p (render paksa MeloTTS).
   Klip dipakai bila e ≤ 0.4 (kalimat ≥ 8 suku kata) atau e = 0, atau id-nya disebut di --izinkan
   (untuk salah dengar pengenal suara yang sudah dicek, mis. 您→你, 星期 xīng qí→新奇).
   Sidik jari = FNV-1a dari ('F'|'M') + teks kunci, sama dengan HV.hash di src/app/134-hacimi-suara.js. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const kerja = args.find(a => !a.startsWith('--'));
if (!kerja) { console.error('pakai: node tools/suara/tambah.mjs <folder-kerja> [--izinkan id,id] [--coba]'); process.exit(1); }
const coba = args.includes('--coba');
const iz = args.indexOf('--izinkan'); const izinkan = new Set(iz >= 0 && args[iz + 1] ? args[iz + 1].split(',') : []);
const MAKS = 360000;

const b36 = n => n.toString(36);
const fnv = s => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return b36(h); };
const md5 = s => crypto.createHash('md5').update(s, 'utf8').digest('hex').slice(0, 12);

/* paket yang sudah ada */
const fJs = path.join(root, 'suara.js'), dBin = path.join(root, 'suara');
const sb = { window: {} }; vm.runInNewContext(fs.readFileSync(fJs, 'utf8'), sb);
const X = sb.window.XB_SUARA; if (!X || !Array.isArray(X.p)) throw new Error('suara.js tidak berisi XB_SUARA');
const ada = new Set(); X.p.forEach(([, l]) => l.split(' ').forEach(e => ada.add(e.split('.')[0])));
X.p.forEach(([n]) => { if (!fs.existsSync(path.join(dBin, n + '.bin'))) throw new Error('paket hilang: suara/' + n + '.bin'); });

/* log: urutan prioritas, yang terakhir menang */
const prio = f => ({ f: 0, m: 0, u: 1, p: 2 })[f[4]];
const logs = fs.readdirSync(kerja).filter(f => /^log_[fmup]\d+\.jsonl$/.test(f)).sort((a, b) => prio(a) - prio(b) || a.localeCompare(b));
const R = {}; logs.forEach(f => fs.readFileSync(path.join(kerja, f), 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l); R[r.id] = r; }));

const T = JSON.parse(fs.readFileSync(path.join(kerja, 'teks.json'), 'utf8'));
const baru = [], H = new Map(); let gagal = [], sudah = 0;
for (const x of T) {
  const id = md5(x.v + x.k), r = R[id], p = path.join(kerja, 'klip', id + '.mp3');
  const h = fnv(x.v + x.k);
  if (ada.has(h)) { sudah++; continue; }
  if (!r || !fs.existsSync(p) || r.d == null) { gagal.push([id, x.v, x.k, 'belum dirender']); continue; }
  if (r.e > (x.n >= 8 ? 0.4 : 0) && !izinkan.has(id)) { gagal.push([id, x.v, x.k, 'e ' + r.e + ' ' + (r.g || '')]); continue; }
  if (H.has(h) && H.get(h) !== x.v + x.k) throw new Error('sidik jari bentrok ' + h);
  if (H.has(h)) continue; H.set(h, x.v + x.k);
  const b = fs.readFileSync(p); if (!(b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) throw new Error('bukan MP3: ' + p);
  baru.push({ h, d: r.d, b, g: x.g || '' });
}
baru.sort((a, b) => a.g.localeCompare(b.g));

/* kemas klip baru ke paket berikutnya: p197, p198, … */
let no = Math.max(0, ...X.p.map(([n]) => +(/^p(\d+)/.exec(n) || [0, 0])[1])); const P = []; let buf = [], len = 0, ls = [];
const tutup = () => { if (!len) return; const all = Buffer.concat(buf); const n = `p${String(++no).padStart(3, '0')}-${crypto.createHash('sha256').update(all).digest('hex').slice(0, 8)}`; P.push({ n, all, l: ls.join(' ') }); buf = []; len = 0; ls = []; };
for (const c of baru) { if (len + c.b.length > MAKS) tutup(); buf.push(c.b); len += c.b.length; ls.push(`${c.h}.${b36(Math.round(c.d * 10))}.${b36(c.b.length)}`); }
tutup();

console.log(`klip baru ${baru.length} · sudah ada ${sudah} · tidak dipakai ${gagal.length} · paket baru ${P.length}`);
gagal.forEach(g => console.log('  tidak dipakai', g.join(' ')));
if (coba || !P.length) { if (coba) console.log('(--coba: tidak ada file yang ditulis)'); process.exit(0); }
P.forEach(q => { fs.writeFileSync(path.join(dBin, q.n + '.bin'), q.all); X.p.push([q.n, q.l]); console.log('  +', q.n + '.bin', q.all.length, 'byte'); });
X.mb = Math.round(X.p.reduce((s, [n]) => s + fs.statSync(path.join(dBin, n + '.bin')).size, 0) / 1048576);
fs.writeFileSync(fJs, '/* dibuat otomatis oleh tools/suara/kemas.py (+ tambah.mjs untuk klip tambahan): paket → sidik jari teks, lama, panjang */\nwindow.XB_SUARA=' + JSON.stringify({ mb: X.mb, p: X.p }) + ';\n');
console.log(`suara.js: ${X.p.length} paket · ${X.mb} MB`);
