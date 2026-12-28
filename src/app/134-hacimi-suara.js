/* ========== V2.5 hacimi-suara — suara guru yang sama di semua HP ==========
   Klip MP3 pendek yang dirender lebih dulu di luar app (tools/suara/) dan disimpan per paket di suara/*.bin.
   suara.js = daftar isi: sidik jari teks → paket, letak, panjang, lama. Hanya klip yang lolos pemeriksaan pengenal suara
   (bunyi dan nadanya terbaca sama dengan pinyin app) yang masuk; teks lain tetap memakai suara perangkat.
   Pemasangan: membungkus speechSynthesis.speak seperti TTS Server (115), jadi semua menu ikut tanpa diubah.
   Suara: F = guru dan narator, M = lawan bicara pria. Pengaturan S.settings.hv: 1 = suara Hacimi,
   0 = suara HP, belum dipilih = suara HP bila HP punya suara Taiwan, selain itu suara Hacimi. Bila HP cuma punya satu suara,
   lawan bicara pria di percakapan dan simulasi selalu memakai klip M supaya dua orang benar-benar terdengar beda.      */
const HV = {
  st: 0, map: null, packs: [], mem: new Map(), au: null, cur: null, busy: 0, urls: [], nx: null, wait: [],
  /* gerak bibir dimulai tepat saat suaranya benar-benar diputar */
  hook(text, f) { this.nx = { k: this.key(text), f, t: Date.now() }; }, take(text) { const x = this.nx; if (!x || x.k !== this.key(text)) return null; this.nx = null; return Date.now() - x.t < 5000 ? x.f : null; },
  has() { return !!this.map && this.map.size > 0; },
  all() { const s = S.settings.hv; return s === 1 || (s !== 0 && !(TTS.voice && TTS.isTW())); },
  on(who) { return this.has() && (this.all() || (who === 'M' && tfVoices().sameMF)); },
  key(t0) { return [...String(t0)].filter(c => /[㐀-鿿A-Za-z0-9]/.test(c)).join(''); },
  hash(s) { let h = 0x811c9dc5; for (const c of unescape(encodeURIComponent(s))) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); },
  load(cb) {
    if (cb) this.wait.push(cb); if (this.st === 2) return this.flush(); if (this.st === 1) return; this.st = 1; const s = document.createElement('script'); s.src = 'suara.js?v=k170'; s.async = true;
    s.onload = () => { const X = window.XB_SUARA; if (X && Array.isArray(X.p)) { this.map = new Map(); X.p.forEach(([f, l], i) => { let o = 0; this.packs[i] = f; l.split(' ').forEach(x => { const [h, d, n] = x.split('.'); const b = parseInt(n, 36); this.map.set(h, [i, o, b, parseInt(d, 36) / 10]); o += b; }); }); this.mb = X.mb; } this.st = 2; this.flush(); };
    s.onerror = () => { this.st = 0; s.remove(); this.wait = []; }; document.head.appendChild(s);
  },
  flush() { const w = this.wait; this.wait = []; w.forEach(f => { try { f(); } catch (e) { console.warn(e); } }); },
  one(k, who) { return k ? this.map.get(this.hash((who === 'M' ? 'M' : 'F') + k)) : null; },
  /* teks → deretan klip; kalimat panjang boleh disusun dari kalimat-kalimatnya. Tidak lengkap = null */
  find(text, who) {
    if (!this.map) return null; const t0 = String(text || '').replace(/[()（）＿]/g, ''); if (/[A-Za-z0-9]/.test(t0) || !/[㐀-鿿]/.test(t0)) return null; const a = this.one(this.key(t0), who); if (a) return [a];
    const p = (t0.match(/[^。！？!?\n]+[。！？!?\n]*/g) || []).flatMap(x => x.split(/\s+/)).filter(x => this.key(x)); if (p.length < 2 || p.length > 24) return null; const r = p.map(x => this.one(this.key(x), who)); return r.every(Boolean) ? r : null;
  },
  dur(text, rate) { const r = this.on('F') && this.find(text, 'F'); return r ? r.reduce((x, c) => x + c[3], 0) * 1000 / this.pr(rate) + (r.length - 1) * 260 : 0; },
  pr(rate) { const r = (+rate || 0.85) / 0.86; return Math.abs(r - 1) < 0.08 ? 1 : clamp(r, 0.6, 1.3); },
  async pack(i) { if (this.mem.has(i)) return this.mem.get(i); const q = fetch('suara/' + this.packs[i] + '.bin').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }); this.mem.set(i, q); try { const b = await q; if (this.mem.size > 14) this.mem.delete(this.mem.keys().next().value); return b; } catch (e) { this.mem.delete(i); throw e; } },
  el() { if (!this.au) { this.au = new Audio(); this.au.preload = 'auto'; try { this.au.preservesPitch = this.au.webkitPreservesPitch = this.au.mozPreservesPitch = true; } catch (e) {} } return this.au; },
  /* iPhone: elemen audio harus pernah diputar di dalam sentuhan */
  unlock() { if (this.ul || !this.has()) return; this.ul = 1; try { const a = this.el(); a.muted = true; a.src = xtsWav(); const p = a.play(); const off = () => { if (!this.busy) a.pause(); a.muted = false; }; if (p && p.then) p.then(off, () => { a.muted = false; this.ul = 0; }); else off(); } catch (e) { this.ul = 0; } },
  halt() { this.cur = null; this.busy = 0; if (this.au) { this.au.onended = this.au.onerror = null; try { this.au.pause(); } catch (e) {} } },
  playing() { return !!this.busy; },
  async play(u, r) {
    this.busy = 1; const ab = await Promise.race([Promise.all(r.map(c => this.pack(c[0]))), new Promise((_, no) => setTimeout(() => no(new Error('lambat')), 3500))]); if (this.cur !== u) return; const a = this.el(), pr = this.pr(u.rate); const src = r.map((c, i) => URL.createObjectURL(new Blob([new Uint8Array(ab[i], c[1], c[2])], { type: 'audio/mpeg' })));
    this.urls.push(...src); while (this.urls.length > 40) URL.revokeObjectURL(this.urls.shift()); const hk = this.take(u.text); a.muted = false;
    for (let i = 0; i < src.length; i++) { if (this.cur !== u) return; await new Promise((ok, no) => { a.onended = ok; a.onerror = () => no(new Error('audio')); a.src = src[i]; a.defaultPlaybackRate = a.playbackRate = pr; const p = a.play(); if (p && p.catch) p.catch(no); if (!i) { try { u.onstart && u.onstart({ type: 'start', utterance: u }); } catch (e) {} if (hk) hk(r.reduce((x, c) => x + c[3], 0) * 1000 / pr + (r.length - 1) * 260); } }); if (i < src.length - 1) await new Promise(z => setTimeout(z, 260)); }
    if (this.cur === u) this.busy = 0;
  },
  /* siapkan paket untuk pelajaran yang akan dibuka, supaya tidak ada jeda */
  warm(ts) { if (!this.on('F')) return; const s = new Set(); ts.forEach(x => { const r = x && this.find(x, 'F'); if (r) r.forEach(c => s.add(c[0])); }); [...s].slice(0, 10).reduce((p, i) => p.then(() => this.pack(i).catch(() => {})), Promise.resolve()); }
};
(function () {
  const ss = window.speechSynthesis; if (!ss || ss._hvWrap) return; const sp0 = ss.speak.bind(ss), cc0 = ss.cancel.bind(ss); let own = Object.getOwnPropertyDescriptor(ss, 'speaking'); if (!own) { const P = Object.getPrototypeOf(ss); own = P && Object.getOwnPropertyDescriptor(P, 'speaking'); }
  ss.speak = function (u) {
    if (u && u.volume === 0) HV.unlock(); const zh = u && (!u.lang || /^(zh|cmn)/i.test(u.lang)), who = u && (u._hv || (u.pitch && u.pitch < 0.9 ? 'M' : 'F')); const asli = () => { const f = u && u.text && HV.take(u.text); if (f) f(0); return sp0(u); }; if (!u || !u.text || u._hvNo || u.volume === 0 || !zh || !HV.on(who) || (XTS.active() && XTS.st === 'ok')) return asli();
    const r = HV.find(u.text, who); if (!r) return asli(); HV.halt(); try { cc0(); } catch (e) {} HV.cur = u;
    HV.play(u, r).then(() => { if (HV.cur !== u) return; HV.cur = null; try { u.onend && u.onend({ type: 'end', utterance: u }); } catch (e) {} }, () => { if (HV.cur !== u) return; HV.cur = null; HV.busy = 0; asli(); });
  };
  ss.cancel = function () { HV.halt(); return cc0(); };
  try { Object.defineProperty(ss, 'speaking', { configurable: true, get: () => HV.playing() || !!(own && (own.get ? own.get.call(ss) : own.value)) }); } catch (e) {} ss._hvWrap = 1;
})();
const hvStopBase = TTS.stop;
TTS.stop = function () { HV.halt(); return hvStopBase.apply(this, arguments); };
/* kalimat yang ada klipnya tidak perlu dipotong-potong seperti untuk suara browser (090) */
const hvWithBase = TTS.speakWith;
TTS.speakWith = function (voice, text, rate, onend) {
  const who = !CVP.on ? 'F' : CVP.who || (CVP.pitch < 0.9 ? 'M' : 'F'); if (!this.ok || (voice && voice !== this.voice) || text === VOICE.sample || !HV.on(who) || (XTS.active() && XTS.st === 'ok') || !HV.find(text, who)) return hvWithBase.apply(this, arguments);
  this.stop(); const u = new SpeechSynthesisUtterance(String(text).replace(/[()（）]/g, '')); u.lang = 'zh-TW'; if (this.voice) try { u.voice = this.voice; } catch (e) {} u._xb = 1; u._hv = who; u.rate = rate || S.settings.rate || 0.85; let f = 0; u.onend = u.onerror = () => { if (f) return; f = 1; if (this.u === u) this.u = null; if (onend) onend(); }; this.u = u; speechSynthesis.speak(u);
};
document.addEventListener('click', () => HV.unlock(), true);
/* bisa diucapkan di perangkat ini? (HP tanpa suara Mandarin hanya bisa memutar teks yang ada klipnya) */
const hcVOK = () => TTS.ok && (!!TTS.voice || HV.on('F'));
const hcCanSay = z => hcVOK() && (!!TTS.voice || !!HV.find(z, 'F'));
/* satu kalimat dengan suara tertentu: F guru, M lawan bicara */
function hcSayAs(zh, who, onend) { if (HC.h3) { const q = hcSeq(zh); if (who === 'F' && q.length) HC.h3.talk((HV.dur(zh, S.settings.tfRate || 0.88) || q.length * 265) + 100, q); } tfPlay([{ who, zh, gap: 60 }], onend); }

/* ---------- pilih suara ---------- */
const HV_CONTOH = '好，我們明天坐捷運去吧！';
const hcVocRows = () => { const on = HV.all(), dv = TTS.voice ? TTS.voice.name.replace(/\s*\(.*$/, '') : hcL('belum ada suara Mandarin', 'no Mandarin voice yet'); return `<div class="hc-voc">${[[1, hcL('Suara Hacimi', 'Hacimi’s voice'), hcL('Suara AI, sama di semua HP. Aksennya standar, bukan logat Taiwan.', 'AI voice, same on every phone. Standard accent, not Taiwanese.')], [0, hcL('Suara HP-mu', 'Your phone’s voice'), dv]].map(([v, a, b]) => `<div class="${(v === 1) === on ? 'on' : ''}"><button class="hc-spk" data-a="hvtry" data-v="${v}" aria-label="${esc(hcL('Dengar contoh', 'Play a sample'))}">${ICON('speaker')}</button><div class="grow"><b>${esc(a)}</b><small>${esc(b)}</small></div><button class="btn ${(v === 1) === on ? 'pri' : 'sec'} small" data-a="hvset" data-v="${v}">${(v === 1) === on ? hcL('Dipakai', 'In use') : hcL('Pakai', 'Use')}</button></div>`).join('')}</div>`; };
function hcSuaraCard() { if (!HV.map || !HV.map.size || S.settings.hvPick || !Object.keys(S.cards).length) return ''; return `<section class="card glass hc-c"><h2>${hcL('Pilih suara gurumu', 'Choose your teacher’s voice')}</h2><p>${hcL('Dengarkan dua-duanya, lalu pakai yang paling enak di telingamu.', 'Listen to both and use the one you like.')}</p>${hcVocRows()}<button class="btn ghost small" data-a="hvok">${hcL('Selesai memilih', 'Done')}</button></section>`; }
const hcSuaraRow = () => (HV.map && HV.map.size ? `<h3 class="u2-eyebrow">${hcL('Suara guru', 'Teacher’s voice')}</h3>${hcVocRows()}<div class="hc-acts"><button class="btn sec small" data-a="hvall">${ICON('download')} ${HV.dl ? esc(HV.dl) : hcL('Unduh semua suara untuk dipakai tanpa internet', 'Download all audio for offline use') + ` (±${HV.mb} MB)`}</button></div>` : '');
Object.assign(ACT, {
  hvtry: b => { const v = +b.dataset.v, was = S.settings.hv; hushAll(); S.settings.hv = v; HV.unlock(); TTS.speak(HV_CONTOH); setTimeout(() => { S.settings.hv = was; }, 400); }, hvset: b => { S.settings.hv = +b.dataset.v; S.settings.hvPick = 1; save(true); hushAll(); render(); TTS.speak(HV_CONTOH); }, hvok: () => { S.settings.hvPick = 1; S.settings.hv = HV.all() ? 1 : 0; save(true); render(); },
  hvall: async () => { if (HV.dl) return; let n = 0; const up = () => { HV.dl = hcL('Mengunduh ', 'Downloading ') + n + '/' + HV.packs.length; document.querySelectorAll('[data-a=hvall]').forEach(e => { e.textContent = HV.dl; }); }; up(); for (let i = 0; i < HV.packs.length; i++) { try { const r = await fetch('suara/' + HV.packs[i] + '.bin'); if (!r.ok) throw 0; await r.arrayBuffer(); n++; up(); } catch (e) { HV.dl = ''; toast(hcL('Unduhan terputus. Yang sudah masuk tetap tersimpan, coba lagi nanti.', 'Interrupted. What’s downloaded is kept; try again later.'), 3200); return render(); } } HV.dl = hcL('Semua suara tersimpan', 'All audio saved'); render(); }
});
/* beranda hanya digambar ulang bila kartu pilih suara memang perlu muncul dan murid tidak sedang mengetik */
setTimeout(() => { HV.load(() => { const i = document.getElementById('hcq'); if (ROUTE === 'hacimi' && HC.v === 'home' && hcSuaraCard() && !(i && (i.value || i === document.activeElement))) hcPaint(); }); }, 1200);
