// Paket suara khusus Mocktest: semua klip yang diputar listening mocktest dikumpulkan jadi SATU file
// (suara/mt-<sidik>.bin) supaya bisa disimpan utuh di HP sebelum tes dan diputar dari memori, tanpa unduhan di tengah tes.
// Klipnya disalin dari paket Hacimi yang sudah ada (suara.js + suara/p*.bin); tidak ada render baru.
// Pakai:  node tools/suara/mocktest-paket.mjs          → tulis suara/mt-*.bin + mocktest-suara.js
//         node tools/suara/mocktest-paket.mjs --cek    → hanya periksa paket yang ada masih cocok dengan bank soal
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath, pathToFileURL } from 'node:url';

const key = t => [...String(t)].filter(c => /[㐀-鿿A-Za-z0-9]/.test(c)).join('');                                    // = HV.key
const fnv = s => { let h = 0x811c9dc5; for (const b of Buffer.from(s, 'utf8')) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };   // = HV.hash
const ZD = '零一二三四五六七八九';
const numZh = n => n < 10 ? ZD[n] : n < 20 ? '十' + (n % 10 ? ZD[n % 10] : '') : ZD[Math.floor(n / 10)] + '十' + (n % 10 ? ZD[n % 10] : '');   // = numZh (054) sampai 99

/* semua ucapan yang bisa diputar mocktest: [teks, suara]; sama dengan mqSeq, mqSeqDengar, dan mqTesSuara di 135 */
export function ucapanMock(TF_MOCK) {
  const out = []; for (let n = 1; n <= 25; n++) out.push(['第' + numZh(n) + '題。', 'N']);
  for (const [kode, m] of Object.entries(TF_MOCK.modul)) {
    if (kode[0] !== 'L') continue;
    m.forEach(it => {
      if (it.type === 'L1') it.opts.forEach(o => { out.push([o.zh, 'F'], [o.zh, 'M']); });        // urutan pilihan diacak → dua suara
      else { it.dlg.forEach(l => out.push([l.zh, l.sp === 'M' ? 'M' : 'F'])); out.push(['問：' + it.q.zh, 'N']); }
    });
  }
  return out;
}

function muat(root) {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'mocktest.js'), 'utf8'), { window: w });
  vm.runInNewContext(fs.readFileSync(path.join(root, 'suara.js'), 'utf8'), { window: w });
  const map = new Map(), packs = [];
  w.XB_SUARA.p.forEach(([f, l], i) => { let o = 0; packs[i] = f; l.split(' ').forEach(tok => { const [h, , n] = tok.split('.'); const b = parseInt(n, 36); map.set(h, { i, o, b, tok }); o += b; }); });
  return { mock: w.TF_MOCK, map, packs };
}
/* = HV.find: utuh dulu, kalau tidak ada disusun per kalimat */
function cari(map, text, who) {
  const pre = who === 'M' ? 'M' : 'F', one = k => k ? map.get(fnv(pre + k)) : null;
  const t0 = String(text || '').replace(/[()（）＿]/g, ''); if (/[A-Za-z0-9]/.test(t0) || !/[㐀-鿿]/.test(t0)) return null;
  const a = one(key(t0)); if (a) return [a];
  const p = (t0.match(/[^。！？!?\n]+[。！？!?\n]*/g) || []).flatMap(x => x.split(/\s+/)).filter(x => key(x)); if (p.length < 2 || p.length > 24) return null;
  const r = p.map(x => one(key(x))); return r.every(Boolean) ? r : null;
}
function kumpul(root) {
  const { mock, map, packs } = muat(root); const pakai = new Map(), hilang = [];
  for (const [t, who] of ucapanMock(mock)) { const r = cari(map, t, who); if (!r) hilang.push(who + ': ' + t); else r.forEach(c => pakai.set(c.tok.split('.')[0], c)); }
  return { klip: [...pakai.values()], hilang, packs };
}

export function tulisPaketMock(root) {
  const { klip, hilang, packs } = kumpul(root); const buf = {};
  const isi = Buffer.concat(klip.map(c => { const p = buf[c.i] || (buf[c.i] = fs.readFileSync(path.join(root, 'suara', packs[c.i] + '.bin'))); return p.subarray(c.o, c.o + c.b); }));
  const f = 'mt-' + crypto.createHash('sha256').update(isi).digest('hex').slice(0, 8), sd = path.join(root, 'suara');
  for (const x of fs.readdirSync(sd)) if (/^mt-[0-9a-f]+\.bin$/.test(x) && x !== f + '.bin') fs.unlinkSync(path.join(sd, x));
  fs.writeFileSync(path.join(sd, f + '.bin'), isi);
  const mb = Math.round(isi.length / 1048576 * 10) / 10;
  fs.writeFileSync(path.join(root, 'mocktest-suara.js'), `/* Paket suara khusus Mocktest (dibuat oleh tools/suara/mocktest-paket.mjs; jangan disunting). l = sidik.lama.bait seperti suara.js */\nwindow.XB_SUARA_MT = ${JSON.stringify({ f, n: klip.length, mb, l: klip.map(c => c.tok).join(' ') })};\n`);
  return { f, n: klip.length, mb, hilang };
}
/* untuk build: paket yang ada harus memuat semua klip yang sekarang dibutuhkan, dan filenya utuh */
export function cekPaketMock(root) {
  const jf = path.join(root, 'mocktest-suara.js'); if (!fs.existsSync(jf)) return { ok: false, alasan: 'mocktest-suara.js belum ada' };
  const w = {}; vm.runInNewContext(fs.readFileSync(jf, 'utf8'), { window: w }); const X = w.XB_SUARA_MT;
  const toks = X.l.split(' '), ada = new Set(toks.map(x => x.split('.')[0])), bait = toks.reduce((s, x) => s + parseInt(x.split('.')[2], 36), 0);
  const bin = path.join(root, 'suara', X.f + '.bin'); if (!fs.existsSync(bin) || fs.statSync(bin).size !== bait) return { ok: false, alasan: 'suara/' + X.f + '.bin hilang atau ukurannya tidak cocok' };
  const { klip, hilang } = kumpul(root); const kurang = klip.filter(c => !ada.has(c.tok.split('.')[0])).length;
  return kurang ? { ok: false, alasan: kurang + ' klip mocktest belum masuk paket' } : { ok: true, n: X.n, mb: X.mb, hilang };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  if (process.argv.includes('--cek')) { const r = cekPaketMock(root); console.log(r.ok ? `OK: paket suara mocktest ${r.n} klip, ${r.mb} MB` : 'GAGAL: ' + r.alasan); process.exit(r.ok ? 0 : 1); }
  const r = tulisPaketMock(root);
  console.log(`suara/${r.f}.bin: ${r.n} klip, ${r.mb} MB; ${r.hilang.length} ucapan tanpa klip (memakai suara HP)`); r.hilang.forEach(x => console.log('  tanpa klip:', x));
}
