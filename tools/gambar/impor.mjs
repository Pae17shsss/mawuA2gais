// Masukkan gambar hasil generator (mis. 16:9 dari vidIQ/Gemini) sebagai master: potong ke 4:3, simpan PNG, status → draf.
// Jalankan: node tools/gambar/impor.mjs <file-gambar> <kunci> [--x 0.5]
//   --x  posisi potongan mendatar 0–1 (0 = ambil sisi kiri, 0.5 = tengah, 1 = sisi kanan)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = path.join(ROOT, 'tools/gambar/manifest.json');

export async function impor(file, kunci, { x = 0.5 } = {}) {
  const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
  const m = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  if (!m.gambar[kunci]) throw new Error(`kunci "${kunci}" tidak ada di manifest.json`);
  const meta = await sharp(file).metadata();
  let w = meta.width, h = Math.round(w * 3 / 4);
  if (h > meta.height) { h = meta.height; w = Math.round(h * 4 / 3); }
  const left = Math.round((meta.width - w) * Math.min(1, Math.max(0, x))), top = Math.round((meta.height - h) / 2);
  const out = path.join(ROOT, 'tools/gambar/master', kunci + '.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(file).rotate().extract({ left, top, width: w, height: h }).flatten({ background: '#fbf8f2' }).toColourspace('srgb').png().toFile(out);
  if (m.gambar[kunci].status === 'svg') { m.gambar[kunci].status = 'draf'; fs.writeFileSync(MANIFEST, JSON.stringify(m, null, 1) + '\n'); }
  return { out, w, h, status: m.gambar[kunci].status };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf('--x');
  if (a.length < 2) { console.error('pakai: node tools/gambar/impor.mjs <file-gambar> <kunci> [--x 0.5]'); process.exit(1); }
  const r = await impor(path.resolve(a[0]), a[1], { x: i >= 0 ? +a[i + 1] : 0.5 });
  console.log(`${a[1]}: ${r.w}×${r.h} → ${path.relative(ROOT, r.out)} (status ${r.status})`);
}
