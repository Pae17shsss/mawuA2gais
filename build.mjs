// Xiaobu Kelas — build (Node, tanpa dependensi).
//
//   npm run build     merakit app.js dari src/app/*.js + cek sintaks
//   npm run cek       hanya memeriksa: app.js sama dengan src/app? sintaks sah?
//   npm run rilis     build + folder siap-unggah di rilis/, dengan versi cache dari isi file
//   paket.js          dirakit dari src/paket/*.json (Paket Harian) + daftar MP3 neural di audio/pk/ (bila ada)
//
// Versi cache: di sumber tertulis penanda tetap (k170). Saat rilis, penanda itu diganti
// "k" + 8 huruf hash dari isi semua file yang diunggah. Isi berubah → versi berubah sendiri,
// jadi pengguna PWA tidak mungkin lagi tertahan di file lama karena lupa menaikkan versi.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cekMock } from './tools/mocktest-cek.mjs';
import { cekPaketMock } from './tools/suara/mocktest-paket.mjs';
import { cekPaketGambar } from './tools/gambar/kemas.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2] || 'build';
const MARK = 'k170';
const DEPLOY = ['index.html', 'app.js', 'app.css', 'peak.js', 'peak.css', 'plus.js', 'plus.css', 'kompak.css', 'pasang-iphone.html', 'guru.html', 'guru.js', 'guru.css', 'guru.webmanifest', 'qr.js', 'data.js', 'sd.js', 'ctx.js', 'tocfl.js', 'mocktest.js', 'adaptif.js', 'mocktest.css', 'mocktest-suara.js', 'mocktest-gambar.js', 'hw.js', 'mdict.js', 'paket.js', 'paket.css', 'hacimi3d.js', 'hacimi.css', 'suara.js', 'LICENSES-suara.txt', 'sw.js',
  'manifest.webmanifest', 'netlify.toml', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'LICENSES-kamus.txt'];
const TEXT_STAMP = ['index.html', 'sw.js', 'app.js', 'peak.js', 'plus.js', 'guru.html', 'guru.js', 'pasang-iphone.html'];          // file yang memuat penanda versi

function assemble() {
  const dir = path.join(root, 'src', 'app');
  const parts = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
  if (!parts.length) throw new Error('src/app kosong');
  return { text: parts.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n'), n: parts.length };
}
function syntax(files) {
  for (const f of files) {
    try { execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' }); }
    catch (e) { throw new Error(`Sintaks salah di ${f}:\n${String(e.stderr || e.message).split('\n').slice(0, 6).join('\n')}`); }
  }
}

/* iPhone: Safari/Chrome di iOS sebelum 16.4 tidak mengenal regex lookbehind. Satu saja di sebuah file
   membuat seluruh file itu gagal dimuat (app jadi layar kosong), jadi build ditolak bila ada. */
function iosSafe(files) {
  const bad = files.filter(f => /\(\?<[=!]/.test(fs.readFileSync(path.join(root, f), 'utf8')));
  if (bad.length) throw new Error('Regex lookbehind (?<= / (?<!) tidak didukung iPhone lama — ganti di: ' + bad.join(', '));
}
const SHIP_JS = ['app.js', 'peak.js', 'plus.js', 'guru.js', 'sw.js', 'qr.js', 'data.js', 'sd.js', 'ctx.js', 'tocfl.js', 'mocktest.js', 'adaptif.js', 'mocktest-suara.js', 'mocktest-gambar.js', 'hw.js', 'mdict.js', 'paket.js', 'hacimi3d.js', 'suara.js'];

/* Mocktest Terverifikasi: bank soal harus lolos cek struktur (tools/mocktest-cek.mjs); kosakata dicek terpisah: npm run mock */
function mock() {
  const r = cekMock({ penuh: false });
  if (r.err.length) throw new Error('mocktest.js tidak lolos cek:\n' + r.err.slice(0, 8).join('\n'));
  console.log(`mocktest.js: ${r.soal} soal lolos cek struktur${r.warn.length ? `, ${r.warn.length} peringatan` : ''}`);
  const v = cekPaketMock(root);                                                // listening harus bisa diputar seluruhnya dari paket suara khusus mocktest
  if (!v.ok) throw new Error('paket suara mocktest: ' + v.alasan + ' (jalankan: node tools/suara/mocktest-paket.mjs)');
  console.log(`paket suara mocktest: ${v.n} klip, ${v.mb} MB${v.hilang.length ? `, ${v.hilang.length} ucapan tanpa klip` : ''}`);
  const g = cekPaketGambar(root);                                              // gambar: hanya yang berstatus disetujui, paket cocok dengan indeks
  if (!g.ok) throw new Error('paket gambar mocktest: ' + g.alasan + ' (jalankan: node tools/gambar/kemas.mjs)');
  console.log(g.n ? `paket gambar mocktest: ${g.n} gambar, ${g.mb} MB` : 'paket gambar mocktest: kosong, soal memakai SVG');
}

/* Paket Harian: gabungkan src/paket/*.json (file berawalan _ dilewati) + daftar audio neural pra-render */
function assemblePaket() {
  const dir = path.join(root, 'src', 'paket'); const packs = [];
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort()) {
    let a; try { a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { throw new Error('JSON rusak di src/paket/' + f + ': ' + e.message); }
    if (!Array.isArray(a)) throw new Error('src/paket/' + f + ' harus berisi array');
    packs.push(...a);
  }
  const au = {}; const ad = path.join(root, 'audio', 'pk');
  if (fs.existsSync(ad)) for (const f of fs.readdirSync(ad)) if (/^[0-9a-f]{8}\.mp3$/.test(f)) au[f.slice(0, 8)] = 1;
  return { text: '/* dibuat otomatis oleh build.mjs dari src/paket/*.json — jangan diedit langsung */\nwindow.XB_PAKET=' + JSON.stringify(packs) + ';\nwindow.XB_PAKET_AU=' + JSON.stringify(au) + ';\n', n: packs.length, au: Object.keys(au).length };
}

const { text, n } = assemble();
const PK = assemblePaket();
const pkTarget = path.join(root, 'paket.js');
const pkCurrent = fs.existsSync(pkTarget) ? fs.readFileSync(pkTarget, 'utf8') : '';
const target = path.join(root, 'app.js');
const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';

if (mode === 'cek') {
  if (current !== text) { console.error('BEDA: app.js tidak sama dengan src/app — jalankan: npm run build'); process.exit(1); }
  if (pkCurrent !== PK.text) { console.error('BEDA: paket.js tidak sama dengan src/paket — jalankan: npm run build'); process.exit(1); }
  syntax(['app.js', 'peak.js', 'plus.js', 'guru.js', 'sw.js', 'tes.js', 'paket.js', 'hacimi3d.js', 'mocktest.js', 'adaptif.js']); iosSafe(SHIP_JS); mock();
  console.log(`OK: paket.js = ${PK.n} paket; `);
  console.log(`OK: app.js = gabungan ${n} file; sintaks app.js, peak.js, sw.js, tes.js sah`);
  process.exit(0);
}

if (current !== text) fs.writeFileSync(target, text);
if (pkCurrent !== PK.text) fs.writeFileSync(pkTarget, PK.text);
syntax(['app.js', 'peak.js', 'plus.js', 'guru.js', 'sw.js', 'tes.js', 'paket.js', 'hacimi3d.js', 'mocktest.js', 'adaptif.js']); iosSafe(SHIP_JS); mock();
console.log(`paket.js: ${PK.n} paket, ${PK.au} file suara neural`);
console.log(`app.js dirakit dari ${n} file (${text.length.toLocaleString('id-ID')} karakter)${current === text ? ' — tidak berubah' : ''}; sintaks sah`);

if (mode === 'rilis') {
  const ver = (text.match(/const KLS_VER = 'V([0-9.]+)'/) || [])[1] || '0';
  const dest = path.join(root, 'rilis', `xiaobu-kelas-v${ver}-web`);
  fs.rmSync(dest, { recursive: true, force: true }); fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, '.nojekyll'), '');                      // GitHub Pages: sajikan file apa adanya
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `folder=${path.relative(root, dest).replace(/\\/g, '/')}\n`);
  const h = crypto.createHash('sha256');
  for (const f of DEPLOY) { const p = path.join(root, f); if (!fs.existsSync(p)) throw new Error('file rilis tidak ada: ' + f); h.update(f); h.update(fs.readFileSync(p)); }
  const stamp = 'k' + h.digest('hex').slice(0, 8);
  let hits = 0;
  for (const f of DEPLOY) {
    const src = path.join(root, f), out = path.join(dest, f);
    if (TEXT_STAMP.includes(f)) { const s = fs.readFileSync(src, 'utf8'); hits += s.split(MARK).length - 1; fs.writeFileSync(out, s.split(MARK).join(stamp)); }
    else fs.copyFileSync(src, out);
  }
  const ad = path.join(root, 'audio', 'pk');                                   // suara neural pra-render (opsional)
  if (fs.existsSync(ad)) { const od = path.join(dest, 'audio', 'pk'); fs.mkdirSync(od, { recursive: true }); for (const f of fs.readdirSync(ad)) if (f.endsWith('.mp3')) fs.copyFileSync(path.join(ad, f), path.join(od, f)); }
  const sd = path.join(root, 'suara');                                          // paket suara Hacimi
  if (fs.existsSync(sd)) { const od = path.join(dest, 'suara'); fs.mkdirSync(od, { recursive: true }); for (const f of fs.readdirSync(sd)) if (f.endsWith('.bin')) fs.copyFileSync(path.join(sd, f), path.join(od, f)); }
  const gd = path.join(root, 'gambar');                                         // paket gambar mocktest
  if (fs.existsSync(gd)) { const od = path.join(dest, 'gambar'); fs.mkdirSync(od, { recursive: true }); for (const f of fs.readdirSync(gd)) if (f.endsWith('.bin')) fs.copyFileSync(path.join(gd, f), path.join(od, f)); }
  if (hits < 10) throw new Error(`penanda ${MARK} hanya ditemukan ${hits}× — periksa index.html, sw.js, app.js`);
  syntax([path.relative(root, path.join(dest, 'app.js')), path.relative(root, path.join(dest, 'sw.js'))]);
  const size = DEPLOY.reduce((a, f) => a + fs.statSync(path.join(dest, f)).size, 0);
  console.log(`Folder siap-unggah: ${path.relative(root, dest)} — ${DEPLOY.length} file, ${(size / 1048576).toFixed(1)} MB, versi cache ${stamp} (${hits} penanda diganti)`);
}
