// Lembar kontak untuk meninjau gambar Mocktest seperti di HP: kolom 390 px, opsi 3 kolom (~110 px), tema terang dan gelap.
// Jalankan: node tools/gambar/lembar.mjs [--master <dir>]   → tools/gambar/out/lembar.html (berdiri sendiri, gambar tertanam)
// Buka filenya di browser atau di HP. Gambar tanpa master ditandai "SVG lama".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const cari = (dir, k) => ['.png', '.webp', '.jpg', '.jpeg'].map(x => path.join(dir, k + x)).find(p => fs.existsSync(p));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function badge(b) {
  if (!b) return '';
  const bw = b.length * 12.4 + 16;
  return `<svg viewBox="0 0 160 120"><g class="tf-badge"><rect x="${154 - bw}" y="5" width="${bw}" height="32" rx="10"/><text x="${154 - bw / 2}" y="28" text-anchor="middle">${esc(b)}</text></g></svg>`;
}

export async function lembar({ master = path.join(ROOT, 'tools/gambar/master') } = {}) {
  const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/gambar/manifest.json'), 'utf8'));
  const uri = {};
  for (const k of Object.keys(m.gambar)) {
    const p = cari(master, k); if (!p) continue;
    uri[k] = 'data:image/webp;base64,' + (await sharp(p).resize(440, 330, { fit: 'cover' }).webp({ quality: 78 }).toBuffer()).toString('base64');
  }
  const kartu = (slot, besar) => {
    const s = m.slot[slot], g = m.gambar[s.k], src = uri[s.k];
    const isi = src ? `<img src="${src}" alt="">${badge(s.b)}` : `<span class="kosong">SVG lama</span>`;
    return `<figure class="${besar ? 'b' : 'k'} st-${g.status}"><div class="pic">${isi}</div><figcaption>${esc(g.alt)}${s.b ? ' · ' + esc(s.b) : ''}<br><code>${esc(s.k)}</code> <b>${g.status}</b></figcaption></figure>`;
  };
  const blok = [];
  const tunggal = Object.keys(m.slot).filter(s => !s.includes('#'));
  blok.push(`<h2>Gambar tunggal</h2>` + tunggal.map(s => `<section><h3>${esc(s)}</h3>${kartu(s, true)}</section>`).join(''));
  for (const [id, st] of Object.entries(m.set)) {
    blok.push(`<section><h3>${esc(id)} <small>${st.tipe} — ${esc(st.beda)}</small></h3><div class="tiga">${[0, 1, 2].map(n => kartu(id + '#' + n)).join('')}</div></section>`);
  }
  const ada = Object.keys(uri).length;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lembar kontak gambar Mocktest</title><style>
body{margin:0;font:14px/1.4 system-ui,sans-serif;background:#e7e9ef;color:#1d2433}
header{padding:16px 20px}h1{font-size:18px;margin:0 0 4px}
.kolom{display:flex;gap:20px;padding:0 20px 40px;align-items:flex-start;flex-wrap:wrap}
.hp{width:390px;padding:12px;border-radius:24px;background:#f6f7fb;box-shadow:0 8px 30px -18px #000}
.hp.gelap{background:#151a26;color:#e6e9f2}.hp h2{font-size:15px;margin:10px 4px}
section{margin:0 0 14px}h3{font-size:13px;margin:0 4px 6px}h3 small{font-weight:400;opacity:.7}
.tiga{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
figure{margin:0}figure.b .pic{max-width:366px}
.pic{position:relative;aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:#fbf8f2;border:1px solid #d8dbe6}
.pic img{display:block;width:100%;height:auto}.pic svg{position:absolute;inset:0;width:100%;height:100%}
.tf-badge rect{fill:#16356e}.tf-badge text{fill:#fff;font:900 21px system-ui,sans-serif}
.kosong{position:absolute;inset:0;display:grid;place-items:center;color:#8a90a2;font-size:12px}
figcaption{font-size:11px;margin:4px 2px 0;opacity:.85}code{font-size:10px}
.st-draf .pic{outline:3px solid #e8a33d}.st-disetujui .pic{outline:3px solid #2f9e6b}
</style></head><body><header><h1>Lembar kontak gambar Mocktest</h1>
<div>${ada} dari ${Object.keys(m.gambar).length} lukisan punya master. Bingkai oranye = draf, hijau = disetujui. Tinjau dengan daftar di ART-BIBLE.md bagian 11.</div></header>
<div class="kolom"><div class="hp">${blok.join('')}</div><div class="hp gelap">${blok.join('')}</div></div></body></html>`;
  const out = path.join(ROOT, 'tools/gambar/out'); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'lembar.html'), html);
  return { ada, file: path.join(out, 'lembar.html') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), i = a.indexOf('--master');
  const r = await lembar({ master: i >= 0 ? path.resolve(a[i + 1]) : undefined });
  console.log(`lembar kontak: ${r.ada} gambar → ${path.relative(ROOT, r.file)}`);
}
