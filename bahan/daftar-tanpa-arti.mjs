// Menyusun daftar kata di data.js yang belum punya arti (m), lengkap dengan arti CC-CEDICT dari mdict.js.
//   node bahan/daftar-tanpa-arti.mjs [folder-keluaran] [ukuran-potongan]
// Keluaran: potongan-NN.tsv berisi  i ⇥ hanzi ⇥ pinyin ⇥ kelas-kata ⇥ arti CEDICT (diringkas)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(root, 'bahan', 'potongan');
const size = +process.argv[3] || 350;
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'mdict.js'), 'utf8'), ctx);
const W = ctx.window.XB_DATA.words;
const MD = new Map();
for (const ln of ctx.window.XB_MD.w.split('\n')) { const [h, p, e] = ln.split('\t'); if (!h || !e) continue; if (!MD.has(h)) MD.set(h, []); MD.get(h).push({ p, e }); }
const norm = s => String(s || '').normalize('NFC').replace(/\s+/g, '').toLowerCase();
// arti CEDICT diringkas: buang penggolong (CL:...), rujukan pinyin [..], dan batasi panjangnya
function clean(e) {
  return e.split(/;\s*/).map(x => x.replace(/CL:[^;]*/g, '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim()).filter(x => x && !/^(also written|also pr\.|variant of|old variant)/i.test(x)).slice(0, 4).join('; ').slice(0, 90);
}
const todo = W.filter(w => !(w.m && w.m[0]) && !w.semi);
fs.mkdirSync(out, { recursive: true });
let n = 0, hit = 0;
for (let k = 0; k < todo.length; k += size) {
  const rows = todo.slice(k, k + size).map(w => {
    const c = MD.get(w.w) || MD.get(w.s) || [];
    const m = c.find(x => norm(x.p) === norm(w.p)) || c[0];
    if (m) hit++;
    return [w.i, w.w, w.p, w.o || '', m ? clean(m.e) : ''].join('\t');
  });
  fs.writeFileSync(path.join(out, `potongan-${String(++n).padStart(2, '0')}.tsv`), rows.join('\n') + '\n');
}
console.log(`${todo.length} kata tanpa arti → ${n} potongan di ${out}; ${hit} punya arti CEDICT, ${todo.length - hit} tidak`);
const lv = {}; todo.forEach(w => { lv[w.l] = (lv[w.l] || 0) + 1; }); console.log('per level:', JSON.stringify(lv));
