// Xiaobu — pemeriksa data Paket Harian (src/paket/*.json).
//   node tools/paket-cek.mjs [file.json ...]     tanpa argumen: semua file
// Gagal (exit 1) bila ada KESALAHAN; PERINGATAN tetap dicetak tapi tidak menggagalkan.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), box);
const W = box.window.XB_DATA.words;
const LV = new Map();                                     // bentuk → level terendah
const forms = f => { const a = [f]; if (/[()（）]/.test(f)) { a.push(f.replace(/[()（）]/g, '')); a.push(f.replace(/[(（][^)）]*[)）]/g, '')); } return a.filter(x => x && /^[\u3400-\u9fff]+$/.test(x)); };
for (const w of W) for (const f of [w.w, ...(w.v || [])].flatMap(forms)) if (!LV.has(f) || LV.get(f) > w.l) LV.set(f, w.l);
const md = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'mdict.js'), 'utf8'), md);
const SIMP = new Set(); { const s = md.window.XB_MD.s.split(/\s|=/)[0]; const a = [...s]; for (let i = 0; i + 1 < a.length; i += 2) if (a[i] !== a[i + 1]) SIMP.add(a[i]); }
['台', '只', '面', '干', '于', '余', '么', '准', '周', '才', '志', '松', '升', '咸', '系', '里', '谷', '范', '朴', '冲', '游'].forEach(c => SIMP.delete(c));
const GK = new Set();
for (const f of ['031-grammar.js', '095-data-gram2.js']) { const s = fs.readFileSync(path.join(root, 'src/app', f), 'utf8'); for (const m of s.matchAll(/k["']?\s*:\s*["']([a-z0-9_]+)["']/g)) GK.add(m[1]); }
const ICONS = new Set(fs.readFileSync(path.join(root, 'src/app/008-icons-inline-svg-stroke-currentcolor.js'), 'utf8').match(/^\s*([a-z0-9]+)\s*:/gm).map(x => x.trim().replace(':', '')));
for (const f of fs.readdirSync(path.join(root, 'src/app'))) for (const m of fs.readFileSync(path.join(root, 'src/app', f), 'utf8').matchAll(/ICON_PATHS\.([a-zA-Z0-9]+)\s*=/g)) ICONS.add(m[1]);
for (const f of ['009-v0-7-ikon-kaca-modern-semua-emoji-digant.js', '089-v1-0-huruf-kembar-bergerak-ui-menu-di-da.js']) { const t = fs.readFileSync(path.join(root, 'src/app', f), 'utf8'); const a = t.indexOf('Object.assign(ICON_PATHS'); if (a >= 0) for (const m of t.slice(a, t.indexOf('});', a)).matchAll(/^\s*([a-z0-9]+)\s*:/gm)) ICONS.add(m[1]); }
const isHan = c => /[\u3400-\u9fff]/.test(c);
const sylls = py => String(py || '').replace(/[^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ\s]/g, ' ').split(/\s+/).filter(Boolean);
function seg(zh, names) {                                  // penggal rakus maks 4 huruf, utamakan nama tokoh
  const h = [...zh].filter(isHan).join(''); const out = [];
  for (let i = 0; i < h.length;) {
    let L = Math.min(4, h.length - i), hit = 0;
    for (; L >= 1; L--) { const f = h.substr(i, L); if (names.has(f) || LV.has(f)) { hit = 1; break; } }
    if (!hit) L = 1; out.push(h.substr(i, Math.max(1, L))); i += Math.max(1, L);
  }
  return out;
}
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'src/paket')).filter(f => f.endsWith('.json')).map(f => path.join(root, 'src/paket', f));
let errs = 0, warns = 0; const seenId = new Map(), seenT = new Map(); let nPack = 0; const allT = new Set();
for (const file of files) {
  let packs; try { packs = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.log(`✗ ${file}: JSON rusak — ${e.message}`); errs++; continue; }
  if (!Array.isArray(packs)) { console.log(`✗ ${file}: isi harus array paket`); errs++; continue; }
  for (const p of packs) {
    nPack++; const E = [], Wn = []; const tag = `${path.basename(file)} › ${p.id || '?'}`;
    for (const k of ['id', 'topic', 'lv', 'title', 'place', 'icon', 'cast', 'targets', 'grammar', 'lines', 'read', 'q']) if (p[k] === undefined) E.push(`field "${k}" tidak ada`);
    if (E.length) { console.log(`✗ ${tag}\n   - ${E.join('\n   - ')}`); errs += E.length; continue; }
    if (seenId.has(p.id)) E.push(`id ganda dengan ${seenId.get(p.id)}`); seenId.set(p.id, tag);
    if (!p.title.zh || !p.title.id || !p.place.zh || !p.place.id) E.push('title/place butuh zh & id');
    if (!ICONS.has(p.icon)) E.push(`icon "${p.icon}" tidak dikenal (pakai salah satu: ${[...ICONS].slice(0, 40).join(', ')}…)`);
    const names = new Set(Object.values(p.cast).map(c => c.name));
    for (const [k, c] of Object.entries(p.cast)) { if (!/^[A-D]$/.test(k)) E.push(`cast "${k}" harus A–D`); if (!c.name || !/^[FM]$/.test(c.g || '')) E.push(`cast ${k} butuh name & g (F/M)`); }
    const texts = [];                                       // [label, zh, py]
    if (!Array.isArray(p.lines) || p.lines.length < 8 || p.lines.length > 16) E.push(`lines harus 8–16 baris (sekarang ${p.lines.length})`);
    p.lines.forEach((l, j) => { if (!p.cast[l.sp]) E.push(`baris ${j}: sp "${l.sp}" tidak ada di cast`); if (!l.id) E.push(`baris ${j}: arti id kosong`); texts.push([`baris ${j}`, l.zh, l.py]); });
    if (!p.read.zh || !p.read.py || !p.read.id) E.push('read butuh zh, py, id'); else texts.push(['read', p.read.zh, p.read.py]);
    for (const [lab, zh, py] of texts) {
      const h = [...String(zh)].filter(isHan), y = sylls(py);
      if (h.length !== y.length) E.push(`${lab}: ${h.length} hanzi ≠ ${y.length} suku kata pinyin — "${zh}"`);
      if (/[a-z]\d/i.test(py)) E.push(`${lab}: pinyin pakai angka nada, harus tanda nada`);
      const sc = h.filter(c => SIMP.has(c)); if (sc.length) E.push(`${lab}: huruf SEDERHANA ${[...new Set(sc)].join('')} — wajib tradisional`);
    }
    // cakupan kata: token ≤ A2 (level 0–3) / nama tokoh
    let tot = 0, known = 0; const unk = new Map(), hi = new Map();
    for (const [, zh] of texts) for (const tk of seg(zh, names)) { tot++; if (names.has(tk)) { known++; continue; } const l = LV.get(tk); if (l !== undefined && l <= 3) known++; else if (l !== undefined) hi.set(tk, l); else unk.set(tk, 1); }
    const cov = tot ? known / tot : 0;
    if (cov < 0.9) E.push(`cakupan kata ≤A2 hanya ${(cov * 100).toFixed(1)}% (min 90%). Di atas A2: ${[...hi.keys()].join(' ')} | tak dikenal: ${[...unk.keys()].join(' ')}`);
    else if (cov < 0.94) Wn.push(`cakupan ${(cov * 100).toFixed(1)}% (ideal ≥94%). Di atas A2: ${[...hi.keys()].join(' ')} | tak dikenal: ${[...unk.keys()].join(' ')}`);
    // target
    if (!Array.isArray(p.targets) || p.targets.length < 8 || p.targets.length > 14) E.push(`targets harus 8–14 kata (sekarang ${(p.targets || []).length})`);
    const lineTxt = p.lines.map(l => l.zh).join('|'), all = lineTxt + '|' + p.read.zh;
    for (const t of p.targets) {
      const l = LV.get(t);
      if (l === undefined) E.push(`target "${t}" tidak ada di kamus app (data.js)`); else if (l > 3) E.push(`target "${t}" level ${l} (> A2)`);
      if (!lineTxt.includes(t)) E.push(`target "${t}" tidak muncul di dialog`);
      else if (all.split(t).length - 1 < 2) Wn.push(`target "${t}" hanya muncul 1× (ideal ≥2: dialog + bacaan)`);
      if (seenT.has(t)) Wn.push(`target "${t}" juga dipakai di ${seenT.get(t)}`); else seenT.set(t, p.id);
      allT.add(t);
    }
    // tata bahasa
    if (!Array.isArray(p.grammar) || !p.grammar.length || p.grammar.length > 2) E.push('grammar harus 1–2 butir');
    for (const g of p.grammar || []) {
      if (g.k && !GK.has(g.k)) E.push(`grammar.k "${g.k}" tidak dikenal (kosongkan "" bila pola baru)`);
      if (!g.form || !g.id) E.push('grammar butuh form & id');
      if (typeof g.line !== 'number' || !p.lines[g.line]) E.push(`grammar.line ${g.line} tidak menunjuk baris dialog`);
    }
    // soal pemahaman
    if (!Array.isArray(p.q) || p.q.length < 3) E.push('q minimal 3 soal');
    (p.q || []).forEach((q, j) => {
      if (!q.q || !q.id || !Array.isArray(q.opts) || q.opts.length < 3 || q.opts.length > 4) E.push(`q ${j}: butuh q, id, opts (3–4)`);
      else if (!(q.a >= 0 && q.a < q.opts.length)) E.push(`q ${j}: indeks a salah`);
      else if (new Set(q.opts).size !== q.opts.length) E.push(`q ${j}: pilihan ganda kembar`);
      const sc = [...(q.q + q.opts.join(''))].filter(c => SIMP.has(c)); if (sc.length) E.push(`q ${j}: huruf sederhana ${sc.join('')}`);
    });
    if (E.length) { console.log(`✗ ${tag}\n   - ${E.join('\n   - ')}`); errs += E.length; }
    if (Wn.length) { console.log(`! ${tag}\n   - ${Wn.join('\n   - ')}`); warns += Wn.length; }
    if (!E.length && !Wn.length) console.log(`✓ ${tag} (cakupan ${(cov * 100).toFixed(1)}%)`);
  }
}
console.log(`\n${nPack} paket, ${allT.size} kata target unik — ${errs} kesalahan, ${warns} peringatan`);
process.exit(errs ? 1 : 0);
