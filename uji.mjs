// Menjalankan tes.html di Microsoft Edge tanpa jendela, lalu melaporkan hasilnya.
//   npm run uji
// Memakai Edge yang sudah ada di Windows (tidak mengunduh browser) dan profil sementara,
// jadi progres di browser sehari-hari tidak tersentuh.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const EDGE = [process.env.XB_BROWSER, 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find(p => p && fs.existsSync(p));
if (!EDGE) { console.error('Edge/Chrome tidak ditemukan. Setel XB_BROWSER ke lokasi browser.'); process.exit(2); }

const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  const f = path.resolve(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
});

// Uji berjalan dalam "waktu virtual". Saat komputer sedang sibuk halaman kadang belum selesai di anggaran
// pertama, jadi kalau begitu dicoba sekali lagi dengan anggaran dua kali lipat sebelum dinyatakan gagal.
function run(port, budget, onDone) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'xb-uji-'));
  const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`,
    '--window-size=412,900', `--virtual-time-budget=${budget}`, '--dump-dom', `http://127.0.0.1:${port}/tes.html?cli=1`];
  const child = spawn(EDGE, args, { stdio: ['ignore', 'pipe', 'ignore'] });
  let dom = ''; child.stdout.on('data', d => { dom += d; });
  const kill = setTimeout(() => { child.kill(); }, budget * 2 + 100000);
  child.on('close', () => {
    clearTimeout(kill);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
    const sum = (dom.match(/id="tes-sum"[^>]*>([^<]*)</) || [])[1] || '';
    const items = [...dom.matchAll(/<li class="(ok|no)">([^<]*)<\/li>/g)].map(m => ({ ok: m[1] === 'ok', nama: m[2] }));
    onDone({ sum, items, done: items.length > 0 && !/Menjalankan/.test(sum) });
  });
}

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const finish = ({ sum, items, done }) => {
    server.close();
    if (!done) { console.error('Uji tidak selesai (halaman tidak sempat berjalan sampai akhir).' + (items.length ? ` Terakhir selesai (${items.length}): ${items[items.length - 1].nama}` : ' Tidak ada uji yang tercatat.')); process.exit(2); }
    const gagal = items.filter(x => !x.ok);
    gagal.forEach(x => console.error('GAGAL  ' + x.nama.replace(/&amp;/g, '&')));
    console.log(`${items.length - gagal.length} lolos, ${gagal.length} gagal — ${sum}`);
    process.exit(gagal.length ? 1 : 0);
  };
  run(port, 150000, r => {
    if (r.done) return finish(r);
    console.error('Uji belum selesai dalam anggaran pertama (komputer sibuk?) — mencoba sekali lagi dengan waktu lebih panjang…');
    run(port, 300000, finish);
  });
});
