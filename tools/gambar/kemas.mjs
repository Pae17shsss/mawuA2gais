// Kemas gambar Mocktest berstatus "disetujui" menjadi dua paket berindeks: AVIF (utama) dan WebP (cadangan).
// Jalankan: node tools/gambar/kemas.mjs            → gambar/mt-a-<sidik>.bin, gambar/mt-w-<sidik>.bin, mocktest-gambar.js
//           node tools/gambar/kemas.mjs --cek      → hanya memeriksa paket yang ada (dipakai build.mjs)
//           node tools/gambar/kemas.mjs --contoh <folder>  → uji lokal dengan master dari folder lain, status diabaikan.
//                                                    Build menolak paket seperti ini, jadi jalankan kemas.mjs biasa sesudahnya.
// Master: tools/gambar/master/<kunci>.png|webp|jpg (4:3, ≥ 1440×1080). Lihat ART-BIBLE.md.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = path.join(ROOT, 'tools/gambar/manifest.json');
const INDEX = path.join(ROOT, 'mocktest-gambar.js');
const DIR = path.join(ROOT, 'gambar');
export const UKURAN = { b: [720, 540], k: [360, 270] };                 // b = gambar soal (lebar tampil ≤ 420 px), k = opsi 3 kolom
export const ANGGARAN = { b: 60 * 1024, k: 15 * 1024 };                 // batas per gambar AVIF; WebP boleh 2×
const MIN_MASTER = [1440, 1080];

export function bacaIndeks(root = ROOT) {
  const p = path.join(root, 'mocktest-gambar.js'); if (!fs.existsSync(p)) return null;
  const s = fs.readFileSync(p, 'utf8'), a = s.indexOf('{'); return JSON.parse(s.slice(a, s.lastIndexOf('}') + 1));
}
function cariMaster(dir, k) {
  for (const x of ['.png', '.webp', '.jpg', '.jpeg']) { const p = path.join(dir, k + x); if (fs.existsSync(p)) return p; }
  return null;
}

export async function kemas({ contoh = null } = {}) {
  const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
  const m = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const dirMaster = contoh ? path.resolve(contoh) : path.join(ROOT, 'tools/gambar/master');
  const pilih = Object.entries(m.gambar).filter(([k, g]) => contoh ? cariMaster(dirMaster, k) : g.status === 'disetujui');
  const err = [], warn = [], A = [], W = [], G = {}; let oa = 0, ow = 0;
  for (const [k, g] of pilih) {
    const src = cariMaster(dirMaster, k);
    if (!src) { err.push(`${k}: status disetujui tetapi master tidak ada di ${path.relative(ROOT, dirMaster)}`); continue; }
    const meta = await sharp(src).metadata();
    if (!contoh && (meta.width < MIN_MASTER[0] || meta.height < MIN_MASTER[1])) err.push(`${k}: master ${meta.width}×${meta.height}, minimal ${MIN_MASTER.join('×')}`);
    if (Math.abs(meta.width / meta.height - 4 / 3) > 0.02) warn.push(`${k}: rasio ${(meta.width / meta.height).toFixed(3)}, bukan 4:3 (dipotong di tengah)`);
    const e = G[k] = { t: g.alt };
    if (g.overlay && g.overlay.jam) e.j = [g.overlay.jam.x, g.overlay.jam.y, g.overlay.jam.r];
    for (const u of g.ukuran) {
      const [w, h] = UKURAN[u];
      const base = sharp(src).rotate().resize(w, h, { fit: 'cover', position: 'centre' }).flatten({ background: '#fbf8f2' }).toColourspace('srgb');
      const av = await base.clone().avif({ quality: 56, effort: 7, chromaSubsampling: '4:4:4' }).toBuffer();
      const wp = await base.clone().webp({ quality: 80, effort: 6, smartSubsample: true, preset: 'picture' }).toBuffer();
      if (av.length > ANGGARAN[u]) warn.push(`${k} [${u}]: AVIF ${(av.length / 1024).toFixed(1)} KB > ${ANGGARAN[u] / 1024} KB`);
      e[u] = [oa, av.length, ow, wp.length]; A.push(av); W.push(wp); oa += av.length; ow += wp.length;
    }
  }
  if (err.length) throw new Error('kemas gagal:\n' + err.join('\n'));
  fs.mkdirSync(DIR, { recursive: true });
  for (const f of fs.readdirSync(DIR)) if (/^mt-[aw]-[0-9a-f]{8}\.bin$/.test(f)) fs.rmSync(path.join(DIR, f));
  const n = Object.keys(G).length; let idx = { n: 0 };
  if (n) {
    const ba = Buffer.concat(A), bw = Buffer.concat(W);
    const sidik = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
    const fa = 'mt-a-' + sidik(ba), fw = 'mt-w-' + sidik(bw);
    fs.writeFileSync(path.join(DIR, fa + '.bin'), ba); fs.writeFileSync(path.join(DIR, fw + '.bin'), bw);
    const mb = b => Math.round(b.length / 104857.6) / 10;
    idx = { n, a: { f: fa, z: ba.length, mb: mb(ba) }, w: { f: fw, z: bw.length, mb: mb(bw) }, g: G };
    if (contoh) idx.contoh = 1;
  }
  fs.writeFileSync(INDEX, '/* dibuat oleh tools/gambar/kemas.mjs — jangan diedit */\nwindow.XB_GAMBAR_MT = ' + JSON.stringify(idx) + ';\n');
  return { n, idx, warn };
}

/* dipakai build.mjs: indeks dan paket harus cocok, dan hanya memuat gambar berstatus disetujui */
export function cekPaketGambar(root = ROOT) {
  const idx = bacaIndeks(root); if (!idx) return { ok: false, alasan: 'mocktest-gambar.js tidak ada' };
  if (!idx.n) return { ok: true, n: 0, mb: 0 };
  if (idx.contoh) return { ok: false, alasan: 'paket berisi gambar contoh untuk uji lokal' };
  const m = JSON.parse(fs.readFileSync(path.join(root, 'tools/gambar/manifest.json'), 'utf8'));
  for (const [x, p] of [['a', idx.a], ['w', idx.w]]) {
    const f = path.join(root, 'gambar', p.f + '.bin');
    if (!fs.existsSync(f)) return { ok: false, alasan: `gambar/${p.f}.bin tidak ada` };
    if (fs.statSync(f).size !== p.z) return { ok: false, alasan: `gambar/${p.f}.bin ukurannya tidak cocok (${x})` };
  }
  const tolak = Object.keys(idx.g).filter(k => !m.gambar[k] || m.gambar[k].status !== 'disetujui');
  if (tolak.length) return { ok: false, alasan: 'gambar belum disetujui di paket: ' + tolak.slice(0, 5).join(', ') };
  const kurang = Object.entries(m.gambar).filter(([k, g]) => g.status === 'disetujui' && !idx.g[k]).map(([k]) => k);
  if (kurang.length) return { ok: false, alasan: 'gambar disetujui belum dikemas: ' + kurang.slice(0, 5).join(', ') };
  return { ok: true, n: idx.n, mb: idx.a.mb };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  if (a.includes('--cek')) { const v = cekPaketGambar(); console.log(v.ok ? `paket gambar mocktest: ${v.n} gambar, ${v.mb} MB` : 'paket gambar: ' + v.alasan); process.exitCode = v.ok ? 0 : 1; }
  else {
    const i = a.indexOf('--contoh'), r = await kemas({ contoh: i >= 0 ? a[i + 1] : null });
    r.warn.forEach(w => console.warn('  peringatan: ' + w));
    console.log(r.n ? `paket gambar: ${r.n} lukisan, AVIF ${r.idx.a.mb} MB, WebP ${r.idx.w.mb} MB${r.idx.contoh ? ' — CONTOH, jangan di-commit' : ''}` : 'paket gambar: kosong (belum ada gambar berstatus disetujui); app memakai SVG');
  }
}
