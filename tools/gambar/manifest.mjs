// Manifest gambar Mocktest: satu entri per lukisan unik, dihitung dari bank soal mocktest.js.
// Jalankan: node tools/gambar/manifest.mjs   (menulis tools/gambar/manifest.json dan tools/gambar/PROMPT.md)
// Kolom yang diisi manusia (status, overlay, catatan, altTetap+alt) dipertahankan saat manifest dibuat ulang.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { IKON, alt, adegan } from './kamus.mjs';
import { GAYA, POLOS, TOKOH } from './gaya.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const FILE = path.join(ROOT, 'tools/gambar/manifest.json');

/* kunci lukisan = latar + ikon berurutan; badge (jam, harga, hari) tidak ikut karena digambar kode di atas lukisan.
   Fungsi yang sama dipakai app (src/app/136-mocktest-gambar.js), jadi keduanya harus tetap identik. */
export const kunci = spec => (spec.bg || 'polos') + '__' + (spec.i || []).join('+');

export function bacaBank(root = ROOT) {
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'mocktest.js'), 'utf8'), { window: w });
  return Object.values(w.TF_MOCK.modul).flat();
}

/* jenis set tiga opsi: overlay (lukisan sama, beda badge), satu-detail (beda satu ikon atau latar), kategori (tiga adegan berbeda) */
function jenisSet(opts) {
  const ks = opts.map(kunci);
  if (new Set(ks).size === 1) return { tipe: 'overlay', beda: 'badge: ' + opts.map(o => o.b || '–').join(' / ') };
  const bgSama = new Set(opts.map(o => o.bg || 'polos')).size === 1;
  const n = opts[0].i.length, panjangSama = opts.every(o => o.i.length === n);
  if (panjangSama) {
    const posBeda = [...Array(n).keys()].filter(p => new Set(opts.map(o => o.i[p])).size > 1);
    if (bgSama && posBeda.length === 1) return { tipe: 'satu-detail', beda: 'ikon ke-' + (posBeda[0] + 1) + ': ' + opts.map(o => o.i[posBeda[0]]).join(' / ') };
    if (!bgSama && posBeda.length === 0) return { tipe: 'satu-detail', beda: 'latar: ' + opts.map(o => o.bg || 'polos').join(' / ') };
  }
  return { tipe: 'kategori', beda: opts.map(o => (o.i || []).join('+')).join(' / ') };
}

export function buatManifest(root = ROOT) {
  const lama = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { gambar: {} };
  const G = {}, SET = {}, SLOT = {}, hilang = new Set();
  const tambah = (spec, slot, ukuran, info) => {
    (spec.i || []).forEach(n => { if (!IKON[n]) hilang.add(n); });
    const k = kunci(spec), o = lama.gambar[k] || {};
    const g = G[k] || (G[k] = {
      spec: { i: spec.i || [], bg: spec.bg || 'polos' },
      alt: o.altTetap ? o.alt : alt(spec), adegan: adegan(spec), pakai: [], ukuran: [],
      set: null, tipe: 'tunggal', metode: 'ai-baru',
      status: o.status || 'svg', overlay: o.overlay || {}, catatan: o.catatan || ''
    });
    if (o.altTetap) g.altTetap = true;
    g.pakai.push(slot); if (!g.ukuran.includes(ukuran)) g.ukuran.push(ukuran);
    if (info) Object.assign(g, info);
    SLOT[slot] = spec.b ? { k, b: String(spec.b) } : { k };
  };
  for (const it of bacaBank(root)) {
    if (it.pic) tambah(it.pic, it.id, 'b');
    if ((it.type === 'Lpic' || it.type === 'Rpic') && it.opts) {
      const j = jenisSet(it.opts), ks = it.opts.map(kunci);
      SET[it.id] = { tipe: j.tipe, beda: j.beda, kunci: ks };
      it.opts.forEach((o, n) => tambah(o, it.id + '#' + n, 'k', {
        set: it.id, tipe: j.tipe,
        metode: j.tipe === 'satu-detail' && n > 0 && ks[n] !== ks[0] ? 'ai-sunting:' + ks[0] : 'ai-baru'
      }));
    }
  }
  return { versi: 1, dibuat: 'node tools/gambar/manifest.mjs', gambar: G, set: SET, slot: SLOT, hilang: [...hilang] };
}

/* lembar prompt untuk dibuat di aplikasi Gemini / API: tokoh dulu, lalu gambar tunggal, lalu per set */
function tulisPrompt(m) {
  const baris = ['# Prompt gambar Mocktest', '', 'Dibuat otomatis dari `manifest.json`. Baca `ART-BIBLE.md` dulu. Urutan kerja: lembar tokoh → gambar dasar set → suntingan satu detail.', '',
    'Setiap prompt diawali gaya baku di bawah. Lampirkan lembar tokoh yang dipakai sebagai gambar referensi.', '', '```', GAYA, '```', ''];
  const satu = (k, g) => {
    const plat = POLOS(g.spec.i), tk = g.spec.i.filter(n => TOKOH[n]).map(n => TOKOH[n]);
    if (g.spec.i.includes('family')) ['man', 'woman', 'boy', 'girl'].forEach(n => tk.push(TOKOH[n]));
    baris.push(`### \`${k}\``, '', `Alt: ${g.alt}. Dipakai: ${g.pakai.join(', ')}. Ukuran: ${g.ukuran.join('+')}. Status: ${g.status}.`, '',
      '```', `${g.adegan}.${plat ? ' ' + plat : ''}${tk.length ? ' Characters: ' + tk.join('; ') + '.' : ''}`, '```', '');
  };
  baris.push('## Gambar tunggal (soal satu gambar)', '');
  Object.entries(m.gambar).filter(([, g]) => !g.set).forEach(([k, g]) => satu(k, g));
  for (const [id, s] of Object.entries(m.set)) {
    baris.push(`## Set ${id} — ${s.tipe}`, '', `Beda: ${s.beda}.` + (s.tipe === 'satu-detail' ? ` Buat \`${s.kunci[0]}\` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.` : s.tipe === 'overlay' ? ' Cukup satu lukisan; jam/harga/hari digambar kode.' : ' Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.'), '');
    [...new Set(s.kunci)].forEach(k => { const g = m.gambar[k]; if (g.set === id) satu(k, g); else baris.push(`- \`${k}\` sudah ada di set ${g.set}`, ''); });
  }
  return baris.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const m = buatManifest();
  fs.writeFileSync(FILE, JSON.stringify(m, null, 1) + '\n');
  fs.writeFileSync(path.join(ROOT, 'tools/gambar/PROMPT.md'), tulisPrompt(m));
  const n = Object.keys(m.gambar).length, tipe = {};
  Object.values(m.set).forEach(s => tipe[s.tipe] = (tipe[s.tipe] || 0) + 1);
  const st = {}; Object.values(m.gambar).forEach(g => st[g.status] = (st[g.status] || 0) + 1);
  console.log(`manifest: ${Object.keys(m.slot).length} slot gambar → ${n} lukisan unik; set: ${JSON.stringify(tipe)}; status: ${JSON.stringify(st)}`);
  if (m.hilang.length) { console.error('ikon tanpa entri kamus: ' + m.hilang.join(' ')); process.exitCode = 1; }
}
