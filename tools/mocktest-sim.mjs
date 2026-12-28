// Uji mesin adaptif dengan murid simulasi di atas bank soal sungguhan. Pakai: node tools/mocktest-sim.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const w = {}; vm.runInNewContext(fs.readFileSync(new URL('../adaptif.js', import.meta.url), 'utf8'), { window: w, Math }); const X = w.XBA;
vm.runInNewContext(fs.readFileSync(new URL('../mocktest.js', import.meta.url), 'utf8'), { window: w }); const M = w.TF_MOCK.modul;
const mod = Object.fromEntries(Object.entries(M).map(([k, m]) => [k, m.flatMap(it => (it.qs || [it]).map(q => ({ id: q.id, b: q.b, n: q.opts.length, jb: q.jb, lv: q.lv, topik: it.topik })))]));
let s = 20261228; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
const kelas = th => X.CUT.filter(c => th >= c).length;
// kesulitan sebenarnya sengaja dibuat meleset (sd 0,6) karena level soal masih taksiran, belum dikalibrasi
const asli = {}; Object.values(mod).flat().forEach(q => { asli[q.id] = q.b + 0.6 * gauss(); });
const jawab = (th, q, buruk) => ({ b: q.b, n: q.n, jb: q.jb, ok: rnd() < X.peluang(th - (buruk && q.jb === buruk ? 1.5 : 0), asli[q.id], q.n) });
function tes(th, sec, buruk) { const a = mod[sec + '1'].map(q => jawab(th, q, buruk)); const r = []; for (const t of '23') { const k = X.rute(a); r.push(k); a.push(...mod[sec + t + k].map(q => jawab(th, q, buruk))); } return { a, r }; }

const N = 4000, H = { L: null, R: null };
for (const sec of 'LR') {
  const cm = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); let ex = 0, adj = 0, pasti = 0, pastiBenar = 0, ex2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i % 4, th = [-2.6, -0.6, 1.4, 3.4][t] + (rnd() - 0.5) * 2; const k = kelas(th); const A = tes(th, sec), L = X.level(A.a); cm[k][L.k]++;
    if (L.k === k) ex++; if (Math.abs(L.k - k) <= 1) adj++; if (L.pasti) { pasti++; if (L.k === k) pastiBenar++; }
    if (X.level(A.a.concat(tes(th, sec).a)).k === k) ex2++;
  }
  console.log(`${sec}: level tepat ${(ex / N * 100).toFixed(1)}% | selisih maks 1 level ${(adj / N * 100).toFixed(1)}% | diberi label pasti ${(pasti / N * 100).toFixed(0)}%, tepat ${(pastiBenar / pasti * 100).toFixed(1)}% | digabung 2 tes ${(ex2 / N * 100).toFixed(1)}%`);
  console.log('   baris = sebenarnya, kolom = hasil', X.LV.join(' ')); cm.forEach((r, i) => console.log('  ', X.LV[i].padEnd(7), r.map(x => String(Math.round(x / r.reduce((a, b) => a + b, 0) * 100)).padStart(4) + '%').join('')));
}
// menebak semua soal
let gl = [0, 0, 0, 0]; for (let i = 0; i < 2000; i++) { const f = q => ({ b: q.b, n: q.n, jb: q.jb, ok: rnd() < 1 / q.n }); const a = mod.L1.map(f); for (const t of '23') a.push(...mod['L' + t + X.rute(a)].map(f)); gl[X.level(a).k]++; }
console.log('menebak semua (listening):', gl.map((x, i) => X.LV[i] + ' ' + (x / 20).toFixed(1) + '%').join(', '));
// deteksi pola: murid A2 yang lemah khusus di jebakan "batal"
for (const n of [1, 2, 4, 6]) { let hit = 0, salah = 0, tot = 0; for (let i = 0; i < 1500; i++) { const a = []; for (let k = 0; k < n; k++) a.push(...tes(0.9, 'L', 'batal').a, ...tes(0.9, 'R', 'batal').a); const p = X.pola(a); if (p.find(x => x.jb === 'batal' && x.lemah)) hit++; p.filter(x => x.jb !== 'batal' && x.n >= 5).forEach(x => { tot++; if (x.lemah) salah++; }); } console.log(`pola "batal" terdeteksi setelah ${n} tes penuh (${n * 50} soal): ${(hit / 15).toFixed(0)}% | alarm palsu per jebakan lain ${(salah / tot * 100).toFixed(0)}%`); }
// mode latihan: peluang benar rata-rata harus dekat 70%
for (const [nm, th] of [['A1', -0.6], ['A2', 1.4], ['B1', 3.4]]) { const bank = Object.values(mod).flat(), a = [], seen = {}, tp = []; let ok = 0; const lv = {}; for (let i = 0; i < 60; i++) { const q = X.pilih(bank, a, { dilihat: seen, topik: tp.slice(-3), acak: rnd }); seen[q.id] = (seen[q.id] || 0) + 1; tp.push(q.topik); const r = jawab(th, q); a.push(r); if (i >= 10) { ok += r.ok; lv[q.lv] = (lv[q.lv] || 0) + 1; } } console.log(`latihan murid ${nm}: benar ${(ok / 50 * 100).toFixed(0)}% | level soal yang dipilih`, JSON.stringify(lv), '| soal unik', Object.keys(seen).length); }
