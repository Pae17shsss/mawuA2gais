// Cek gambar Mocktest sebelum dikemas: manifest segar, teks alt aman, master sesuai spesifikasi, dan opsi satu set sekeluarga.
// Jalankan: node tools/gambar/cek.mjs                 → gambar berstatus draf/disetujui di tools/gambar/master/
//           node tools/gambar/cek.mjs --master <dir> --semua   → semua master di folder lain (mis. master contoh)
// Ambang kemiripan masih perkiraan; kalibrasi setelah uji coba enam gambar (ART-BIBLE.md bagian 10).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { buatManifest, FILE } from './manifest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const AMBANG = { mirip: 0.015, jauh: 0.22, pojok: 0.09 };   // beda rata-rata piksel abu-abu 0–1; simpangan pojok kanan atas

const cari = (dir, k) => ['.png', '.webp', '.jpg', '.jpeg'].map(x => path.join(dir, k + x)).find(p => fs.existsSync(p));

export async function cek({ master = path.join(ROOT, 'tools/gambar/master'), semua = false } = {}) {
  const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
  const err = [], warn = [], m = JSON.parse(fs.readFileSync(FILE, 'utf8')), baru = buatManifest();
  const a = Object.keys(m.slot).sort().join(), b = Object.keys(baru.slot).sort().join();
  if (a !== b || Object.keys(m.gambar).sort().join() !== Object.keys(baru.gambar).sort().join()) err.push('manifest.json tidak cocok dengan mocktest.js — jalankan node tools/gambar/manifest.mjs');
  for (const [k, g] of Object.entries(m.gambar)) {
    if (!g.alt || g.alt.length > 125) err.push(`${k}: teks alt kosong atau > 125 karakter`);
    if (/[\u3400-\u9fff]/.test(g.alt)) err.push(`${k}: teks alt memuat hanzi (membocorkan jawaban)`);
    if (!['svg', 'draf', 'disetujui'].includes(g.status)) err.push(`${k}: status "${g.status}" tidak dikenal (svg / draf / disetujui)`);
  }
  const periksa = Object.entries(m.gambar).filter(([k, g]) => semua ? cari(master, k) : g.status !== 'svg');
  const kecil = {};
  for (const [k, g] of periksa) {
    const p = cari(master, k); if (!p) { err.push(`${k}: status ${g.status} tetapi master tidak ada`); continue; }
    const meta = await sharp(p).metadata(), r = meta.width / meta.height;
    if (meta.width < 1152 || meta.height < 864) (semua ? warn : err).push(`${k}: ${meta.width}×${meta.height}, minimal 1152×864`);
    if (Math.abs(r - 4 / 3) > 0.02) err.push(`${k}: rasio ${r.toFixed(3)}, harus 4:3`);
    if (meta.hasAlpha) { const st = await sharp(p).extractChannel('alpha').stats(); if (st.channels[0].min < 255) err.push(`${k}: ada bagian transparan`); }
    kecil[k] = await sharp(p).resize(32, 24, { fit: 'fill' }).greyscale().raw().toBuffer();
    if (g.pakai.some(s => m.slot[s].b)) {                                     // badge di pojok kanan atas: area itu harus tenang
      const w = Math.round(meta.width * 0.3), h = Math.round(meta.height * 0.3);
      const st = await sharp(p).extract({ left: meta.width - w, top: 0, width: w, height: h }).greyscale().stats();
      if (st.channels[0].stdev / 255 > AMBANG.pojok) warn.push(`${k}: pojok kanan atas ramai (simpangan ${(st.channels[0].stdev / 255).toFixed(3)}); badge bisa menutupi detail`);
    }
  }
  for (const [id, s] of Object.entries(m.set)) {
    const ada = [...new Set(s.kunci)].filter(k => m.gambar[k].status !== 'svg' || (semua && kecil[k]));
    if (ada.length && ada.length < new Set(s.kunci).size) warn.push(`set ${id}: baru ${ada.length} dari ${new Set(s.kunci).size} opsi punya gambar; app memakai SVG untuk soal ini sampai lengkap`);
  }
  const beda = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return s / x.length / 255; };
  const hasil = {};
  for (const [id, s] of Object.entries(m.set)) {
    const ks = [...new Set(s.kunci)].filter(k => kecil[k]); if (ks.length < 2) continue;
    const d = []; for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) d.push([ks[i], ks[j], beda(kecil[ks[i]], kecil[ks[j]])]);
    hasil[id] = d.map(x => +x[2].toFixed(3));
    for (const [x, y, v] of d) {
      if (v < AMBANG.mirip) warn.push(`set ${id}: ${x} dan ${y} hampir sama (${v.toFixed(3)}); detail pembeda mungkin tak terlihat di layar kecil`);
      if (s.tipe === 'satu-detail' && v > AMBANG.jauh) warn.push(`set ${id}: ${x} dan ${y} terlalu berbeda (${v.toFixed(3)}) untuk set satu-detail; kamera, latar, atau tokoh bergeser`);
    }
  }
  return { err, warn, diperiksa: periksa.length, set: hasil };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf('--master');
  const r = await cek({ master: i >= 0 ? path.resolve(a[i + 1]) : undefined, semua: a.includes('--semua') });
  r.warn.forEach(w => console.warn('  peringatan: ' + w)); r.err.forEach(e => console.error('  GAGAL: ' + e));
  console.log(`cek gambar: ${r.diperiksa} master diperiksa, ${Object.keys(r.set).length} set dibandingkan, ${r.err.length} gagal, ${r.warn.length} peringatan`);
  process.exitCode = r.err.length ? 1 : 0;
}
