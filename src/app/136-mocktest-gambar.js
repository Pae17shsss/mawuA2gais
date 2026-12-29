/* ===== V2.6.2 — Gambar Mocktest: lukisan berindeks yang disimpan di HP, SVG lama sebagai cadangan =====
   Paket dibuat oleh tools/gambar/kemas.mjs (hanya gambar berstatus "disetujui" di tools/gambar/manifest.json).
   Selama paket kosong, belum terunduh, atau sebuah gambar belum ada, tfPic memakai komposisi SVG lama.
   Jam, harga, dan hari tidak dilukis: badge (dan jarum jam bila posisinya dicatat) digambar sebagai SVG di atas lukisan. */
const MQG = { st: 0, idx: null, fmt: '', buf: null, url: new Map() };            // st: 0 belum, 1 menyiapkan, 2 siap, 3 gagal
const mqgKunci = spec => (spec.bg || 'polos') + '__' + (spec.i || []).join('+');   // harus sama dengan kunci() di tools/gambar/manifest.mjs
const MQG_AVIF = 'data:image/avif;base64,AAAAHGZ0eXBhdmlmAAAAAG1pZjFhdmlmbWlhZgAAANZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAAA+gABAAAAAAAAACYAAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABhdjAxAAAAAA5waXRtAAAAAAABAAAAVmlwcnAAAAA4aXBjbwAAAAxhdjFDgSACAAAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAABZpcG1hAAAAAAAAAAEAAQOBAgMAAAAubWRhdBIACgc4ADaQENBpMhkZQmMEw88880EgAJBBEdVElZngpO5W/kKG';

function mqgIndeks() {
  if (window.XB_GAMBAR_MT) return Promise.resolve(window.XB_GAMBAR_MT);
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'mocktest-gambar.js?v=k170'; s.onload = () => window.XB_GAMBAR_MT ? ok(window.XB_GAMBAR_MT) : no(new Error('indeks gambar kosong')); s.onerror = () => no(new Error('indeks gambar tidak termuat')); document.head.appendChild(s); });
}
/* AVIF bila HP bisa membukanya (iOS 16+, Chrome 85+), selain itu WebP */
function mqgFormat() {
  return new Promise(ok => { const i = new Image(); const t = setTimeout(() => ok('w'), 1500); i.onload = () => { clearTimeout(t); ok(i.width > 0 ? 'a' : 'w'); }; i.onerror = () => { clearTimeout(t); ok('w'); }; i.src = MQG_AVIF; });
}
async function mqgUnduh(url, total) {
  let err = null;
  for (let k = 0; k < 3; k++) {
    if (k) await new Promise(ok => setTimeout(ok, 1000 * k));
    try { const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.arrayBuffer(); if (b.byteLength !== total) throw new Error('ukuran ' + b.byteLength); return b; }
    catch (e) { err = e; }
  }
  throw err;
}
function mqgSiapkan() {
  if (MQG.st === 1 || MQG.st === 2) return; MQG.st = 1;
  (async () => {
    const idx = await mqgIndeks();
    if (!idx || !idx.n) { MQG.idx = idx; MQG.st = 2; return; }
    const fmt = await mqgFormat(), p = idx[fmt], url = new URL('gambar/' + p.f + '.bin', location.href).href;
    let c = null, buf = null; try { c = await caches.open('xb-gambar'); } catch (e) {}
    if (c) { const hit = await c.match(url); if (hit) { buf = await hit.arrayBuffer(); if (buf.byteLength !== p.z) { buf = null; await c.delete(url); } } }
    if (!buf) {
      if (navigator.onLine === false) throw new Error('offline');
      buf = await mqgUnduh(url, p.z);
      if (c) await c.put(url, new Response(buf.slice(0))).catch(() => {});
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    }
    if (c) (await c.keys()).forEach(r => { if (r.url !== url && /\/gambar\/mt-[aw]-/.test(r.url)) c.delete(r); });   // paket lama dibuang
    MQG.idx = idx; MQG.fmt = fmt; MQG.buf = buf; MQG.url.forEach(u => URL.revokeObjectURL(u)); MQG.url.clear(); MQG.st = 2;
  })().catch(e => { console.warn('gambar mocktest', e); MQG.st = 3; });
}
function mqgSrc(k, u, r) {
  const id = k + '|' + u; let s = MQG.url.get(id); if (s) return s;
  const [off, len] = MQG.fmt === 'a' ? [r[0], r[1]] : [r[2], r[3]];
  s = URL.createObjectURL(new Blob([MQG.buf.slice(off, off + len)], { type: MQG.fmt === 'a' ? 'image/avif' : 'image/webp' }));
  MQG.url.set(id, s); return s;
}
/* lapisan di atas lukisan, dalam koordinat yang sama dengan tfPic (160 × 120) */
function mqgLapisan(b, j) {
  let s = '';
  const t = /^(\d{1,2}):(\d{2})$/.exec(b);
  if (j && t) {
    const cx = j[0] * 160, cy = j[1] * 120, r = j[2] * 160, h = (+t[1] % 12 + +t[2] / 60) * 30, m = +t[2] * 6;
    const ujung = (deg, f) => `x2="${(cx + Math.sin(deg * Math.PI / 180) * r * f).toFixed(1)}" y2="${(cy - Math.cos(deg * Math.PI / 180) * r * f).toFixed(1)}"`;
    s += `<g class="tf-jarum"><line x1="${cx}" y1="${cy}" ${ujung(h, .5)} stroke-width="${(r * .12).toFixed(1)}"/><line x1="${cx}" y1="${cy}" ${ujung(m, .78)} stroke-width="${(r * .08).toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${(r * .08).toFixed(1)}"/></g>`;
  }
  if (b) { const bw = b.length * 12.4 + 16; s += `<g class="tf-badge"><rect x="${154 - bw}" y="5" width="${bw}" height="32" rx="10"/><text x="${154 - bw / 2}" y="28" text-anchor="middle">${esc(b)}</text></g>`; }
  return s ? `<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false">${s}</svg>` : '';
}
/* opsi satu soal tampil seragam: lukisan hanya bila ketiga opsinya punya lukisan, selain itu semuanya SVG.
   Satu opsi yang gayanya beda membocorkan jawaban. Gambar tunggal (L1, Rfill) tidak punya pembanding, jadi tidak dicek. */
function mqgSetLengkap(spec) {
  const qs = (TF && TF.qs) || [], cur = qs[TF.i], punya = q => q && Array.isArray(q.opts) && q.opts.includes(spec);
  const q = punya(cur) ? cur : qs.find(punya);
  return !q || q.opts.every(o => o && o.i && MQG.idx.g[mqgKunci(o)]);
}
const mqgPic0 = tfPic;
tfPic = function (spec, cls = '') {
  if (spec && TF && TF.mt && TF.mt.g == null) TF.mt.g = MQG.st === 2 && MQG.buf ? 1 : 0;
  if (!spec || !TF || !TF.mt || !TF.mt.g || MQG.st !== 2 || !MQG.buf) return mqgPic0(spec, cls);
  const k = mqgKunci(spec), e = MQG.idx.g[k], u = cls ? 'b' : 'k', r = e && (e[u] || e.b || e.k);
  if (!r || !mqgSetLengkap(spec)) return mqgPic0(spec, cls);
  const b = spec.b ? String(spec.b).slice(0, 9) : '';
  const alt = e.t + (b ? hcL(`, tanda bertuliskan ${b}`, `, a sign reading ${b}`) : '');
  return `<span class="tfp tfi ${cls}" role="img" aria-label="${esc(alt)}"><img src="${mqgSrc(k, e[u] ? u : (e.b ? 'b' : 'k'), r)}" alt="" decoding="async" draggable="false">${mqgLapisan(b, e.j)}</span>`;
};
/* gambar disiapkan bersama suara (hub, sampul listening, latihan); dipakai mulai bagian tes berikutnya agar gaya tidak berganti di tengah bagian */
const mqgSuara0 = mqSuara; mqSuara = function (cb) { if (navigator.onLine !== false) mqgSiapkan(); return mqgSuara0(cb); };
const mqgStart0 = mqStart; mqStart = function () { if (TF && TF.mt) TF.mt.g = MQG.st === 2 && MQG.buf ? 1 : 0; if (!MQG.st) mqgSiapkan(); return mqgStart0.apply(this, arguments); };
