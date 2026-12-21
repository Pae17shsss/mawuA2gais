/* ========== V2.2 suara-ttsrv.js — mesin suara "TTS Server" (github.com/jing332/tts-server-android) ==========
   Aplikasi Android itu menjalankan suara Microsoft Edge Neural (mis. zh-TW-HsiaoChenNeural 曉臻) dan membuka
   "Penerus TTS sistem" (系统TTS转发器) di HP yang sama:  http://127.0.0.1:1221
     GET /api/engines                       → [{name,label}]
     GET /api/voices?engine=<paket>         → [{name,locale,localeName,features}]   (nama: "曉臻（zh-TW-…）_<id>")
     GET /api/tts?text=&engine=&voice=&rate=&pitch=  → audio/x-wav   (semua respons: Access-Control-Allow-Origin: *)
   Cara kerja di app: SEMUA jalur suara berakhir di speechSynthesis.speak(u). Bila mesin ini aktif, ucapan dialihkan
   ke TTS Server (dengan kejadian onstart/onend tiruan), dan otomatis kembali ke suara browser bila server tak terjangkau.
   Di browser tanpa Web Speech sama sekali (sebagian WebView/in-app browser) dipasang pengganti minimal supaya app tetap
   bisa bersuara lewat TTS Server.  Pengaturan: S.settings.ttsEng ('' | 'ttsrv'), ttsrvUrl, ttsrvVoice {zh,id,en,tl,vi}. */
const XTS_ENGINE = 'com.github.jing332.tts_server_android';
const XTS_URL = 'http://127.0.0.1:1221';
/* bahasa di app ↔ suara Edge Neural yang dipakai repo (CnLocalMap.kt) — dipakai untuk panduan & pemilihan otomatis */
const XTS_LANGS = [
  { k: 'zh', name: 'Mandarin Taiwan · 國語', loc: /^zh[-_](TW|Hant)/i, alt: /^zh/i, rec: [['zh-TW-HsiaoChenNeural', '曉臻 · wanita'], ['zh-TW-HsiaoYuNeural', '曉雨 · wanita'], ['zh-TW-YunJheNeural', '雲哲 · pria']] },
  { k: 'id', name: 'Bahasa Indonesia', loc: /^(id|in)([-_]|$)/i, rec: [['id-ID-GadisNeural', 'Gadis · wanita'], ['id-ID-ArdiNeural', 'Ardi · pria']] },
  { k: 'en', name: 'English', loc: /^en([-_]|$)/i, rec: [['en-US-JennyNeural', 'Jenny · wanita'], ['en-US-GuyNeural', 'Guy · pria']] },
  { k: 'tl', name: 'Filipino', loc: /^(fil|tl)([-_]|$)/i, rec: [['fil-PH-BlessicaNeural', 'Blessica · wanita'], ['fil-PH-AngeloNeural', 'Angelo · pria']] },
  { k: 'vi', name: 'Tiếng Việt', loc: /^vi([-_]|$)/i, rec: [['vi-VN-HoaiMyNeural', 'Hoài My · wanita'], ['vi-VN-NamMinhNeural', 'Nam Minh · pria']] }
];
const XTS = {
  st: 'idle', err: '', engines: [], voices: [], failT: 0, au: null, cur: null, busy: 0, mem: new Map(), poly: false, checkedAt: 0,
  cfg() {
    const s = (typeof S !== 'undefined' && S.settings) || {};
    return { on: s.ttsEng === 'ttsrv', url: String(s.ttsrvUrl || XTS_URL).trim().replace(/\/+$/, ''), v: s.ttsrvVoice || {} };
  },
  on() { return this.cfg().on; },
  active() { return this.on() && Date.now() >= this.failT; },
  async get(path, ms = 4000, raw = false) {
    const ctl = window.AbortController ? new AbortController() : null; const to = setTimeout(() => ctl && ctl.abort(), ms);
    try {
      const r = await fetch(this.cfg().url + path, { signal: ctl ? ctl.signal : undefined, cache: 'no-store' });
      if (!r.ok) throw new Error((await r.text().catch(() => '')) || 'HTTP ' + r.status);
      return raw ? r : r.json();
    } finally { clearTimeout(to); }
  },
  async check() {
    this.st = 'checking'; this.err = '';
    try {
      this.engines = await this.get('/api/engines');
      this.voices = await this.get('/api/voices?engine=' + encodeURIComponent(XTS_ENGINE), 12000);
      this.st = 'ok'; this.failT = 0;
    } catch (e) { this.st = 'fail'; this.err = String((e && e.name === 'AbortError') ? 'timeout' : (e && e.message) || e); }
    this.checkedAt = Date.now(); return this.st === 'ok';
  },
  hasEngine() { return this.engines.some(e => e.name === XTS_ENGINE); },
  /* kunci bahasa dari lang ucapan (atau isi teks) */
  langKey(lang, text) {
    const l = String(lang || '');
    if (/^(zh|cmn|yue)/i.test(l) || (!l && /[\u3400-\u9fff]/.test(text || ''))) return 'zh';
    const x = XTS_LANGS.find(L => L.k !== 'zh' && L.loc.test(l)); return x ? x.k : (/[\u3400-\u9fff]/.test(text || '') ? 'zh' : null);
  },
  /* nama suara untuk bahasa k: '' = suara bawaan TTS Server, null = bahasa ini tetap memakai suara browser */
  voiceFor(k) {
    const pick = this.cfg().v[k];
    if (pick === '-') return null;
    if (pick && (!this.voices.length || this.voices.some(v => v.name === pick))) return pick;
    return xtsAutoVoice(k, this.voices);
  },
  key(text, voice) { return voice + '|' + text; },
  async blob(text, voice) {
    const k = this.key(text, voice); if (this.mem.has(k)) return this.mem.get(k);
    const q = new URLSearchParams({ text, engine: XTS_ENGINE, voice: voice || '', rate: '50', pitch: '100' });
    const r = await this.get('/api/tts?' + q.toString(), 15000, true);
    const b = await r.blob(); if (!b.size) throw new Error('audio kosong');
    const url = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'audio/wav' })); this.mem.set(k, url);
    if (this.mem.size > 200) { const f = this.mem.keys().next().value; URL.revokeObjectURL(this.mem.get(f)); this.mem.delete(f); }
    return url;
  },
  halt() { this.cur = null; this.busy = 0; if (this.au) { try { this.au.pause(); } catch (e) {} this.au = null; } },
  playing() { return !!(this.busy || (this.au && !this.au.paused && !this.au.ended)); },
  /* putar teks; resolve saat selesai. rate = laju ucapan app (0.55–1.1, 0.85 = normal belajar) */
  async play(text, k, rate) {
    const voice = this.voiceFor(k); if (voice === null) throw new Error('bahasa ' + k + ' tidak diatur');
    const t0 = this.cur; this.busy = 1;
    const src = await this.blob(String(text).replace(/[()（）]/g, '').trim(), voice);
    if (this.cur !== t0) return;            // sudah dihentikan / diganti ucapan lain
    if (this.au) { try { this.au.pause(); } catch (e) {} }
    const a = new Audio(src); this.au = a;
    a.playbackRate = Math.max(0.5, Math.min(1.3, ((+rate || 0.85) / 0.85) * 0.95));
    try { a.preservesPitch = true; } catch (e) {}
    await new Promise((res, rej) => { a.onended = res; a.onerror = () => rej(new Error('audio tidak bisa diputar')); a.play().catch(rej); });
    this.busy = 0;
  }
};

/* Pilih suara TTS Server untuk bahasa k dari daftar /api/voices (nama berisi nama suara Edge, mis. "曉臻（zh-TW-HsiaoChenNeural）_1690…").
   TODO(human): urutan prioritas ini bisa kamu ubah — mis. pakai suara pria (YunJhe) untuk Mandarin, atau jangan pernah
   memakai suara bawaan ('') untuk bahasa selain Mandarin. Kembalikan nama suara, '' (suara bawaan TTS Server), atau null (pakai browser). */
function xtsAutoVoice(k, voices) {
  const L = XTS_LANGS.find(x => x.k === k); if (!L) return null;
  const mine = voices.filter(v => L.loc.test(v.locale || '') || L.rec.some(r => (v.name || '').includes(r[0])));
  const rank = v => { const i = L.rec.findIndex(r => (v.name || '').includes(r[0])); return i < 0 ? 99 : i; };
  if (mine.length) return mine.slice().sort((a, b) => rank(a) - rank(b))[0].name;
  if (k === 'zh' && L.alt) { const cn = voices.find(v => L.alt.test(v.locale || '')); if (cn) return cn.name; }
  return k === 'zh' ? '' : null;
}

/* ---------- pengganti Web Speech untuk browser tanpa speechSynthesis ---------- */
if (!('speechSynthesis' in window)) {
  XTS.poly = true;
  window.SpeechSynthesisUtterance = function (text) { this.text = text || ''; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; };
  window.speechSynthesis = { speaking: false, paused: false, pending: false, onvoiceschanged: null,
    getVoices: () => [], speak(u) { setTimeout(() => { try { u.onend && u.onend({ type: 'end', utterance: u }); } catch (e) {} }, 30); },
    cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} };
  TTS.ok = true;
}

/* ---------- alihkan speechSynthesis.speak / cancel / speaking ke TTS Server ---------- */
(function () {
  const ss = window.speechSynthesis; if (!ss || ss._xtsWrap) return;
  const sp0 = ss.speak.bind(ss), cc0 = ss.cancel.bind(ss);
  const proto = Object.getPrototypeOf(ss); const sd = proto && Object.getOwnPropertyDescriptor(proto, 'speaking');
  const nativeSpeaking = () => { try { return sd && sd.get ? !!sd.get.call(ss) : false; } catch (e) { return false; } };
  ss.speak = function (u) {
    if (!u || !XTS.active() || !u.text || u.volume === 0) return sp0(u);
    const k = XTS.langKey(u.lang || (u.voice && u.voice.lang), u.text);
    if (!k || XTS.voiceFor(k) === null) return sp0(u);
    XTS.halt(); XTS.cur = u;
    try { u.onstart && u.onstart({ type: 'start', utterance: u }); } catch (e) {}
    XTS.play(u.text, k, u.rate).then(() => {
      if (XTS.cur !== u) return; XTS.cur = null;
      try { u.onend && u.onend({ type: 'end', utterance: u }); } catch (e) {}
    }, err => {
      if (XTS.cur !== u) return; XTS.cur = null; XTS.busy = 0;
      XTS.failT = Date.now() + 60000; XTS.st = 'fail'; XTS.err = String((err && err.message) || err);
      sp0(u);                                    // cadangan: suara browser
    });
  };
  ss.cancel = function () { XTS.halt(); return cc0(); };
  if (!XTS.poly && sd) { try { Object.defineProperty(ss, 'speaking', { configurable: true, get: () => XTS.playing() || nativeSpeaking() }); } catch (e) {} }
  ss._xtsWrap = 1;
})();
const xtsStopBase = TTS.stop;
TTS.stop = function () { XTS.halt(); return xtsStopBase.apply(this, arguments); };

/* ---------- uji suara di browser ini ---------- */
const XTS_DIAG = { rows: null, busy: false };
function xtsWav() {               // 0,25 detik nada lembut 440 Hz — untuk menguji pemutaran <audio>
  const sr = 8000, n = 2000, buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf); const w = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) d.setInt16(44 + i * 2, Math.sin(i / sr * 2 * Math.PI * 440) * 3000 * Math.min(1, (n - i) / 400), true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
function xtsBrowserSpeaks(ms = 3000) {      // apakah Web Speech asli benar-benar mulai bicara?
  return new Promise(res => {
    if (XTS.poly) return res('none');
    let done = false; const fin = v => { if (!done) { done = true; clearTimeout(to); res(v); } };
    const to = setTimeout(() => fin('silent'), ms);
    try {
      const u = new SpeechSynthesisUtterance('你好'); u.lang = 'zh-TW'; if (TTS.voice) u.voice = TTS.voice; u.rate = 1;
      let st = false; u.onstart = () => { st = true; fin('ok'); }; u.onend = () => fin(st ? 'ok' : 'silent');   // onend tanpa onstart = tidak benar-benar bicara u.onerror = e => fin('err:' + (e && e.error));
      const was = XTS.failT; XTS.failT = Date.now() + 5000;   // lewati pengalihan: yang diuji suara browser
      speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(() => { XTS.failT = was; }, 50);
    } catch (e) { fin('err'); }
  });
}
async function xtsRunDiag() {
  if (XTS_DIAG.busy) return; XTS_DIAG.busy = true; XTS_DIAG.rows = null; xtsRefresh();
  const R = [];
  try { if (TTS.unlock) TTS.unlock(); if (TTS.pick) TTS.pick(); } catch (e) {}
  let vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
  const zh = vs.filter(v => /^(zh|cmn)/i.test(v.lang)), tw = zh.filter(v => /TW|Hant/i.test(v.lang));
  R.push(['Web Speech (suara browser)', !XTS.poly, XTS.poly ? t('Tidak ada — browser ini tidak punya mesin suara') : t('Ada')]);
  R.push(['Suara Mandarin di browser', zh.length > 0, zh.length ? t('{n} suara ({m} logat Taiwan)', { n: zh.length, m: tw.length }) : t('Tidak ada suara Mandarin')]);
  const sb = await xtsBrowserSpeaks(); R.push(['Tes bunyi suara browser', sb === 'ok', sb === 'ok' ? t('Berbunyi') : sb === 'none' ? t('Tidak tersedia') : sb === 'silent' ? t('Tidak ada respons (diam)') : t('Gagal') + ' (' + sb.replace('err:', '') + ')']);
  let au = false; try { const a = new Audio(xtsWav()); a.volume = 0.25; await a.play(); au = true; } catch (e) {}
  R.push(['Pemutar audio (dipakai TTS Server)', au, au ? t('Bisa memutar audio') : t('Diblokir — ketuk tombol uji sekali lagi')]);
  const ok = await XTS.check();
  R.push(['TTS Server di HP ini', ok, ok ? t('Terhubung · {n} suara', { n: XTS.voices.length }) + (XTS.hasEngine() ? '' : ' · ' + t('mesin TTS Server tidak ditemukan')) : t('Tidak terjangkau') + ' (' + esc(XTS.err) + ')']);
  if (ok) { const v = XTS.voiceFor('zh'); R.push(['Suara Mandarin TTS Server', !!v, v ? esc(xtsShort(v)) : v === '' ? t('Suara bawaan TTS Server (tambahkan 曉臻 zh-TW-HsiaoChenNeural)') : t('Belum ada')]); }
  XTS_DIAG.rows = R; XTS_DIAG.busy = false; xtsRefresh();
}
function xtsAdvice() {
  const R = XTS_DIAG.rows; if (!R) return '';
  const g = k => (R.find(r => r[0] === k) || [])[1];
  if (g('TTS Server di HP ini')) return XTS.on() ? t('Semua siap: app memakai suara Edge Neural dari TTS Server.') : t('TTS Server terhubung. Pilih “TTS Server” di atas supaya semua suara memakai Edge Neural.');
  if (g('Tes bunyi suara browser') && g('Suara Mandarin di browser')) return t('Suara browser berfungsi. TTS Server opsional untuk logat Taiwan yang lebih alami.');
  return t('Browser ini tidak bisa bersuara sendiri. Pasang TTS Server (Android) dan nyalakan Penerus TTS sistem, atau buka app di Chrome.');
}

/* ---------- UI: bagian "Mesin suara" di pemilih suara ---------- */
const xtsShort = n => { const m = String(n || '').match(/^(.*?)_\d+$/); return (m ? m[1] : String(n || '')) || t('Suara bawaan'); };
function xtsHTML() {
  const c = XTS.cfg(); const on = c.on;
  const stc = XTS.st === 'ok' ? 'ok' : XTS.st === 'fail' ? 'bad' : '';
  const stt = XTS.st === 'ok' ? t('Terhubung · {n} suara', { n: XTS.voices.length }) : XTS.st === 'fail' ? t('Tidak terjangkau') : XTS.st === 'checking' ? t('Memeriksa…') : t('Belum dicek');
  const langs = XTS_LANGS.map(L => {
    const sel = c.v[L.k] || ''; const auto = XTS.voiceFor(L.k);
    const opts = XTS.voices.filter(v => L.loc.test(v.locale || '') || (L.alt && L.alt.test(v.locale || '')));
    return `<label class="xts-lr"><span><b>${esc(L.name)}</b><span class="small muted">${t('Disarankan')}: ${L.rec.map(r => esc(r[0])).join(', ')}</span></span>
      <select class="sel" data-xtsv="${L.k}">
        <option value="">${t('Otomatis')}${auto ? ' — ' + esc(xtsShort(auto)) : auto === '' ? ' — ' + t('suara bawaan') : ' — ' + t('suara browser')}</option>
        ${opts.map(v => `<option value="${esc(v.name)}" ${sel === v.name ? 'selected' : ''}>${esc(xtsShort(v.name))}</option>`).join('')}
        ${XTS.voices.length && !opts.length ? XTS.voices.map(v => `<option value="${esc(v.name)}" ${sel === v.name ? 'selected' : ''}>${esc(xtsShort(v.name))} (${esc(v.locale)})</option>`).join('') : ''}
        <option value="-" ${sel === '-' ? 'selected' : ''}>${t('Pakai suara browser')}</option></select></label>`;
  }).join('');
  const diag = XTS_DIAG.rows ? `<ul class="xts-diag">${XTS_DIAG.rows.map(r => `<li class="${r[1] ? 'ok' : 'bad'}">${ICON(r[1] ? 'check' : 'close')}<span><b>${t(r[0])}</b><span class="small">${r[2]}</span></span></li>`).join('')}</ul><div class="vp-nudge">${ICON('lightbulb')}<span>${xtsAdvice()}</span></div>` : '';
  return `<section class="xts" data-xts>
    <div class="xts-h"><b>${t('Mesin suara')}</b><span class="small muted">${t('Kalau browser HP-mu tidak bersuara, pakai TTS Server: suara Edge Neural dengan logat Taiwan asli.')}</span></div>
    <div class="xts-seg" role="radiogroup">
      <button class="xts-opt ${on ? '' : 'on'}" role="radio" aria-checked="${!on}" data-a="xtsEng" data-v="">${ICON('globe')}<span><b>${t('Suara browser')}</b><span class="small muted">${t('Bawaan perangkat')}</span></span></button>
      <button class="xts-opt ${on ? 'on' : ''}" role="radio" aria-checked="${on}" data-a="xtsEng" data-v="ttsrv">${ICON('phone')}<span><b>TTS Server</b><span class="small muted">${t('Android · Edge Neural')}</span></span></button>
    </div>
    ${on ? `<div class="xts-box">
      <div class="row wrap" style="gap:8px;align-items:center"><span class="chip xts-st ${stc}">${ICON(XTS.st === 'ok' ? 'check' : 'info')} ${stt}</span><span class="grow"></span>
        <button class="btn sec small" data-a="xtsCheck">${ICON('refresh')} ${t('Hubungkan')}</button><button class="btn pri small" data-a="xtsTry">${ICON('speaker')} ${t('Dengar contoh')}</button></div>
      ${XTS.st === 'fail' ? `<p class="small xts-err">${t('Tidak bisa menghubungi {u}. Pastikan TTS Server terbuka dan Penerus TTS sistem (系统TTS转发器) menyala. Sementara ini app memakai suara browser.', { u: esc(c.url) })}</p>` : ''}
      <div class="xts-langs">${langs}</div>
      <details class="xts-more"><summary>${t('Alamat server')}</summary><div class="row" style="gap:6px;margin-top:6px"><input class="sel grow" type="url" inputmode="url" value="${esc(c.url)}" data-xtsurl aria-label="URL"><button class="btn sec small" data-a="xtsUrl">${t('Simpan')}</button></div>
        <p class="small muted">${t('Bawaan: {u}. Harus di HP yang sama (127.0.0.1) — alamat IP lain diblokir browser di situs https.', { u: XTS_URL })}</p></details>
    </div>` : ''}
    <details class="xts-guide" ${on && XTS.st !== 'ok' ? 'open' : ''}><summary>${ICON('download')}<span>${t('Cara memasang TTS Server (Android)')}</span></summary>
      <ol class="vp-steps">
        <li>${t('Unduh APK dari halaman rilis resmi: {l}, lalu pasang (izinkan “sumber tidak dikenal”).', { l: '<a href="https://github.com/jing332/tts-server-android/releases" target="_blank" rel="noopener">github.com/jing332/tts-server-android</a>' })}</li>
        <li>${t('Buka TTS Server → tombol + → Microsoft (Edge). Tambahkan suara: {v}.', { v: '<b>zh-TW-HsiaoChenNeural 曉臻</b>' })}</li>
        <li>${t('Opsional untuk arti kata: tambahkan juga suara bahasamu — {v}.', { v: XTS_LANGS.slice(1).map(L => esc(L.rec[0][0])).join(', ') })}</li>
        <li>${t('Menu ☰ → Penerus TTS sistem (系统TTS转发器) → mulai. Port bawaan 1221. Matikan optimasi baterai untuk TTS Server supaya tidak tertidur.')}</li>
        <li>${t('Kembali ke sini → pilih TTS Server → Hubungkan. Kalau Chrome bertanya izin mengakses perangkat lokal, pilih Izinkan.')}</li>
      </ol></details>
    <div class="xts-dg"><button class="btn ghost small" data-a="xtsDiag" ${XTS_DIAG.busy ? 'disabled' : ''}>${ICON('target')} ${XTS_DIAG.busy ? t('Menguji…') : t('Uji suara di browser ini')}</button>${diag}</div>
  </section>`;
}
function xtsRefresh() { const el = document.querySelector('[data-xts]'); if (el) el.outerHTML = xtsHTML(); }
const xtsVpBase = vpHTML;
vpHTML = function () {
  const h = xtsVpBase.apply(this, arguments);
  const k = h.indexOf('<details class="vp-adv">'); const sec = xtsHTML();
  let out = k > 0 ? h.slice(0, k) + sec + h.slice(k) : h.replace(/<\/div>\s*$/, sec + '</div>');
  if (XTS.poly && !XTS.active()) out = out.replace(/<div class="vp-nudge">[\s\S]*?<\/div>/, '').replace('<div class="vp-rate">', `<div class="vp-nudge">${ICON('info')}<span>${t('Browser ini tidak punya mesin suara. Pakai TTS Server di bawah, atau buka app di Chrome.')}</span></div><div class="vp-rate">`);
  if (XTS.active()) out = out.replace(/<div class="vp-nudge">[\s\S]*?<\/div>/, `<div class="vp-nudge">${ICON('check')}<span>${t('Suara memakai TTS Server (Edge Neural). Suara browser di bawah hanya cadangan.')}</span></div>`);
  return out;
};
Object.assign(ACT, {
  xtsEng: async b => {
    S.settings.ttsEng = b.dataset.v || ''; XTS.failT = 0; save(); xtsRefresh();
    if (XTS.on()) { await XTS.check(); xtsRefresh(); toast(XTS.st === 'ok' ? t('TTS Server terhubung') : t('TTS Server belum terjangkau — memakai suara browser')); }
  },
  xtsCheck: async () => { XTS.st = 'checking'; xtsRefresh(); await XTS.check(); xtsRefresh(); },
  xtsTry: () => { XTS.failT = 0; TTS.speak(VOICE.sample); },
  xtsUrl: () => {
    const i = document.querySelector('[data-xtsurl]'); const v = (i ? i.value : '').trim().replace(/\/+$/, '');
    if (!/^https?:\/\/[^/\s]+$/i.test(v)) { toast(t('Alamat tidak valid, contoh: {u}', { u: XTS_URL })); return; }
    S.settings.ttsrvUrl = v === XTS_URL ? '' : v; XTS.mem.clear(); save(); ACT.xtsCheck();
  },
  xtsDiag: () => xtsRunDiag()
});
document.addEventListener('change', e => {
  const el = e.target; if (!el || !el.matches || !el.matches('[data-xtsv]')) return;
  const v = S.settings.ttsrvVoice || (S.settings.ttsrvVoice = {}); v[el.dataset.xtsv] = el.value; if (!el.value) delete v[el.dataset.xtsv]; save();
  if (XTS.active() && el.value !== '-') { const L = XTS_LANGS.find(x => x.k === el.dataset.xtsv); const sample = { zh: VOICE.sample, id: 'Halo, ayo belajar bahasa Mandarin.', en: "Hello, let's learn Mandarin.", tl: 'Kumusta, mag-aral tayo ng Mandarin.', vi: 'Xin chào, cùng học tiếng Trung nhé.' }[L.k];
    if (L.k === 'zh') TTS.speak(sample); else if (typeof speakLang === 'function') speakLang(sample, L.k); }
});
/* label "Sedang dipakai" di Saya */
const xtsLabelBase = voiceLabel;
voiceLabel = function () { return XTS.active() && XTS.st !== 'fail' ? 'TTS Server · ' + xtsShort(XTS.voiceFor('zh') || '') : xtsLabelBase.apply(this, arguments); };
/* sambung sekali saat app dibuka bila mesin ini dipilih (daftar suara dibutuhkan untuk memilih suara per bahasa) */
setTimeout(() => { if (XTS.on()) XTS.check(); }, 1500);

Object.assign(I18N, {
  'Mesin suara': ['Voice engine', 'Makina ng boses'], 'Suara browser': ['Browser voice', 'Boses ng browser'], 'Bawaan perangkat': ['Built into the device', 'Kasama sa device'],
  'Android · Edge Neural': ['Android · Edge Neural', 'Android · Edge Neural'], 'Hubungkan': ['Connect', 'Ikonekta'], 'Otomatis': ['Automatic', 'Awtomatiko'], 'Disarankan': ['Recommended', 'Inirerekomenda'],
  'Kalau browser HP-mu tidak bersuara, pakai TTS Server: suara Edge Neural dengan logat Taiwan asli.': ['If your phone browser has no sound, use TTS Server: Edge Neural voices with a native Taiwanese accent.', 'Kung walang tunog ang browser ng phone mo, gamitin ang TTS Server: Edge Neural na boses na may tunay na puntong Taiwan.'],
  'Terhubung · {n} suara': ['Connected · {n} voices', 'Nakakonekta · {n} boses'], 'Tidak terjangkau': ['Unreachable', 'Hindi maabot'], 'Memeriksa…': ['Checking…', 'Sinusuri…'], 'Belum dicek': ['Not checked yet', 'Hindi pa nasusuri'],
  'suara bawaan': ['default voice', 'default na boses'], 'suara browser': ['browser voice', 'boses ng browser'], 'Pakai suara browser': ['Use browser voice', 'Gamitin ang boses ng browser'], 'Suara bawaan': ['Default voice', 'Default na boses'],
  'Alamat server': ['Server address', 'Address ng server'], 'Uji suara di browser ini': ['Test sound in this browser', 'Subukan ang tunog sa browser na ito'], 'Menguji…': ['Testing…', 'Sinusubok…'],
  'Cara memasang TTS Server (Android)': ['How to install TTS Server (Android)', 'Paano i-install ang TTS Server (Android)'],
  'TTS Server terhubung': ['TTS Server connected', 'Nakakonekta ang TTS Server'], 'TTS Server belum terjangkau — memakai suara browser': ['TTS Server not reachable yet — using the browser voice', 'Hindi pa maabot ang TTS Server — boses ng browser muna'],
  'Suara memakai TTS Server (Edge Neural). Suara browser di bawah hanya cadangan.': ['Speech uses TTS Server (Edge Neural). Browser voices below are only a fallback.', 'TTS Server (Edge Neural) ang gamit. Ang boses ng browser sa ibaba ay reserba lang.'],
  'Web Speech (suara browser)': ['Web Speech (browser voice)', 'Web Speech (boses ng browser)'], 'Suara Mandarin di browser': ['Mandarin voices in the browser', 'Mandarin na boses sa browser'], 'Tes bunyi suara browser': ['Browser voice sound test', 'Pagsubok ng boses ng browser'],
  'Pemutar audio (dipakai TTS Server)': ['Audio player (used by TTS Server)', 'Audio player (gamit ng TTS Server)'], 'TTS Server di HP ini': ['TTS Server on this phone', 'TTS Server sa phone na ito'], 'Suara Mandarin TTS Server': ['TTS Server Mandarin voice', 'Mandarin na boses ng TTS Server'],
  'Ada': ['Available', 'Mayroon'], 'Berbunyi': ['Plays sound', 'May tunog'], 'Tidak tersedia': ['Not available', 'Wala'], 'Tidak ada respons (diam)': ['No response (silent)', 'Walang tugon (tahimik)'], 'Gagal': ['Failed', 'Bigo'],
  'Bisa memutar audio': ['Can play audio', 'Kayang mag-play ng audio'], 'Diblokir — ketuk tombol uji sekali lagi': ['Blocked — tap the test button again', 'Na-block — i-tap muli ang pagsubok'], 'Belum ada': ['None yet', 'Wala pa'],
  'Tidak ada — browser ini tidak punya mesin suara': ['None — this browser has no speech engine', 'Wala — walang speech engine ang browser na ito'], 'Tidak ada suara Mandarin': ['No Mandarin voice', 'Walang Mandarin na boses'],
  '{n} suara ({m} logat Taiwan)': ['{n} voices ({m} Taiwanese)', '{n} boses ({m} Taiwanese)'], 'mesin TTS Server tidak ditemukan': ['TTS Server engine not found', 'Hindi nakita ang TTS Server engine'],
  'Suara bawaan TTS Server (tambahkan 曉臻 zh-TW-HsiaoChenNeural)': ['TTS Server default voice (add 曉臻 zh-TW-HsiaoChenNeural)', 'Default ng TTS Server (idagdag ang 曉臻 zh-TW-HsiaoChenNeural)'],
  'Semua siap: app memakai suara Edge Neural dari TTS Server.': ['All set: the app uses Edge Neural voices from TTS Server.', 'Handa na: Edge Neural na boses mula sa TTS Server ang gamit.'],
  'TTS Server terhubung. Pilih “TTS Server” di atas supaya semua suara memakai Edge Neural.': ['TTS Server is connected. Choose “TTS Server” above so all speech uses Edge Neural.', 'Nakakonekta ang TTS Server. Piliin ang “TTS Server” sa itaas.'],
  'Suara browser berfungsi. TTS Server opsional untuk logat Taiwan yang lebih alami.': ['The browser voice works. TTS Server is optional for a more natural Taiwanese accent.', 'Gumagana ang boses ng browser. Opsyonal ang TTS Server.'],
  'Browser ini tidak bisa bersuara sendiri. Pasang TTS Server (Android) dan nyalakan Penerus TTS sistem, atau buka app di Chrome.': ['This browser cannot speak on its own. Install TTS Server (Android) and start the System TTS forwarder, or open the app in Chrome.', 'Hindi makapagsalita ang browser na ito. I-install ang TTS Server (Android) at simulan ang System TTS forwarder, o buksan sa Chrome.'],
  'Tidak bisa menghubungi {u}. Pastikan TTS Server terbuka dan Penerus TTS sistem (系统TTS转发器) menyala. Sementara ini app memakai suara browser.': ['Cannot reach {u}. Make sure TTS Server is open and the System TTS forwarder (系统TTS转发器) is running. The app uses the browser voice meanwhile.', 'Hindi maabot ang {u}. Tiyaking bukas ang TTS Server at tumatakbo ang System TTS forwarder. Boses ng browser muna.'],
  'Bawaan: {u}. Harus di HP yang sama (127.0.0.1) — alamat IP lain diblokir browser di situs https.': ['Default: {u}. Must be on the same phone (127.0.0.1) — other IP addresses are blocked by the browser on https sites.', 'Default: {u}. Dapat nasa parehong phone (127.0.0.1).'],
  'Unduh APK dari halaman rilis resmi: {l}, lalu pasang (izinkan “sumber tidak dikenal”).': ['Download the APK from the official releases page: {l}, then install it (allow “unknown sources”).', 'I-download ang APK mula sa opisyal na releases: {l}, saka i-install.'],
  'Buka TTS Server → tombol + → Microsoft (Edge). Tambahkan suara: {v}.': ['Open TTS Server → + button → Microsoft (Edge). Add the voice: {v}.', 'Buksan ang TTS Server → + → Microsoft (Edge). Idagdag ang boses: {v}.'],
  'Opsional untuk arti kata: tambahkan juga suara bahasamu — {v}.': ['Optional for word meanings: also add a voice for your language — {v}.', 'Opsyonal para sa kahulugan: idagdag din ang boses ng iyong wika — {v}.'],
  'Menu ☰ → Penerus TTS sistem (系统TTS转发器) → mulai. Port bawaan 1221. Matikan optimasi baterai untuk TTS Server supaya tidak tertidur.': ['Menu ☰ → System TTS forwarder (系统TTS转发器) → start. Default port 1221. Turn off battery optimization for TTS Server so it stays awake.', 'Menu ☰ → System TTS forwarder → simulan. Port 1221. I-off ang battery optimization.'],
  'Kembali ke sini → pilih TTS Server → Hubungkan. Kalau Chrome bertanya izin mengakses perangkat lokal, pilih Izinkan.': ['Come back here → choose TTS Server → Connect. If Chrome asks for permission to access local devices, choose Allow.', 'Bumalik dito → piliin ang TTS Server → Ikonekta. Kung magtanong ang Chrome, piliin ang Allow.'],
  'Alamat tidak valid, contoh: {u}': ['Invalid address, e.g. {u}', 'Hindi wastong address, hal. {u}'],
  'Browser ini tidak punya mesin suara. Pakai TTS Server di bawah, atau buka app di Chrome.': ['This browser has no speech engine. Use TTS Server below, or open the app in Chrome.', 'Walang speech engine ang browser na ito. Gamitin ang TTS Server sa ibaba, o buksan sa Chrome.']
});
