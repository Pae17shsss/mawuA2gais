// Master contoh untuk menguji pipa gambar: merender komposisi SVG lama (ikon + latar) menjadi PNG 1440×1080.
// Hasilnya BUKAN gambar baru, hanya pengganti sementara agar kemas → paket → app → lembar kontak bisa diuji.
// Jalankan: node tools/gambar/contoh.mjs <folder-keluaran> [kunci ...]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function bahan() {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'tocfl.js'), 'utf8'), { window: w });
  const src = fs.readFileSync(path.join(ROOT, 'src/app/063-kelas-v0-4-simulasi-tocfl-band-a.js'), 'utf8');
  const a = src.indexOf('const TF_BG = {'), b = src.indexOf('\n};', a);
  const bg = vm.runInNewContext('(' + src.slice(a + 'const TF_BG = '.length, b + 2) + ')');
  const css = fs.readFileSync(path.join(ROOT, 'app.css'), 'utf8').split('\n').filter(l => l.startsWith('.tfp .')).join('\n');
  return { icons: w.TF_ICONS, bg, css };
}
/* sama dengan tfPic() di 063, tanpa badge (badge digambar app di atas gambar) */
function svg(spec, B) {
  const ic = (spec.i || []).slice(0, 3).filter(n => B.icons[n]), n = ic.length;
  const place = n === 1 ? [[34, 16, 92]] : n === 2 ? [[6, 24, 76], [78, 24, 76]] : [[2, 34, 58], [51, 34, 58], [100, 34, 58]];
  const icons = ic.map((name, k) => { const [x, y, s] = place[k]; return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 96 96">${B.icons[name]}</svg>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="tfp" viewBox="0 0 160 120" width="1440" height="1080"><style>${B.css}</style><g class="tfp">${B.bg[spec.bg] || B.bg.none}${icons}</g></svg>`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [out, ...pilih] = process.argv.slice(2);
  if (!out) { console.error('pakai: node tools/gambar/contoh.mjs <folder-keluaran> [kunci ...]'); process.exit(1); }
  const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/gambar/manifest.json'), 'utf8')), B = bahan();
  fs.mkdirSync(out, { recursive: true }); let n = 0;
  for (const [k, g] of Object.entries(m.gambar)) {
    if (pilih.length && !pilih.includes(k)) continue;
    await sharp(Buffer.from(svg(g.spec, B))).flatten({ background: '#ffffff' }).png().toFile(path.join(out, k + '.png')); n++;
  }
  console.log(`${n} master contoh ditulis ke ${out}`);
}
