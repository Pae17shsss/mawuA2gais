// Pra-render suara neural Mandarin Taiwan untuk Paket Harian → audio/pk/<hash>.mp3
//   $env:AZURE_SPEECH_KEY="..."; $env:AZURE_SPEECH_REGION="southeastasia"; node tools/tts-render.mjs
// Kunci TIDAK pernah masuk ke app: hanya MP3 hasilnya yang ikut rilis. Tier gratis Azure (F0) = 0,5 jt karakter/bulan;
// seluruh paket ±40 rb karakter. File yang sudah ada dilewati, jadi aman dijalankan berulang.
// Nama file = FNV-1a("suara|teks bersih") — harus sama persis dengan pbHash/pbClean/pbVoiceOf di src/app/112-paket-belajar.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEY = process.env.AZURE_SPEECH_KEY, REGION = process.env.AZURE_SPEECH_REGION || 'southeastasia';
const VOICE = { F: ['zh-TW-HsiaoChenNeural', 'zh-TW-HsiaoYuNeural'], M: ['zh-TW-YunJheNeural', 'zh-TW-YunJheNeural'], N: 'zh-TW-HsiaoYuNeural' };
const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
const clean = zh => String(zh || '').replace(/[^\u3400-\u9fff\uf900-\ufaff，。？！、；：,.?!\s]/g, '').trim();
const sents = zh => (String(zh).match(/[^。！？!?]+[。！？!?」』]*/g) || [zh]).map(s => s.trim()).filter(Boolean);
function voiceOf(p, sp) {
  if (!sp) return VOICE.N;
  const g = p.cast[sp] && p.cast[sp].g === 'M' ? 'M' : 'F';
  const same = Object.keys(p.cast).filter(k => (p.cast[k].g === 'M' ? 'M' : 'F') === g);
  return VOICE[g][Math.max(0, same.indexOf(sp)) % 2];
}

const dir = path.join(root, 'src', 'paket'); const jobs = new Map();
const add = (voice, text) => { const t = clean(text); if (t) jobs.set(hash(voice + '|' + t), { voice, t }); };
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort()) {
  for (const p of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) {
    p.lines.forEach(l => add(voiceOf(p, l.sp), l.zh));
    sents(p.read.zh).forEach(z => add(VOICE.N, z));
    p.targets.forEach(w => add(VOICE.N, w));
  }
}
const out = path.join(root, 'audio', 'pk'); fs.mkdirSync(out, { recursive: true });
const todo = [...jobs].filter(([h]) => !fs.existsSync(path.join(out, h + '.mp3')));
const chars = todo.reduce((n, [, j]) => n + j.t.length, 0);
console.log(`${jobs.size} klip suara, ${todo.length} belum ada (${chars.toLocaleString('id-ID')} karakter).`);
if (!todo.length) process.exit(0);
if (!KEY) { console.log('Lewati: AZURE_SPEECH_KEY belum diisi. App tetap jalan dengan suara perangkat.'); process.exit(0); }

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
async function render(h, { voice, t }) {
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW"><voice name="${voice}"><prosody rate="-8%">${esc(t)}</prosody></voice></speak>`;
  for (let a = 0; a < 4; a++) {
    const r = await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, { method: 'POST', body: ssml,
      headers: { 'Ocp-Apim-Subscription-Key': KEY, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'xiaobu-tts-render' } });
    if (r.ok) { fs.writeFileSync(path.join(out, h + '.mp3'), Buffer.from(await r.arrayBuffer())); return true; }
    if (r.status === 429 || r.status >= 500) { await new Promise(z => setTimeout(z, 1500 * (a + 1))); continue; }
    throw new Error(`Azure ${r.status}: ${(await r.text()).slice(0, 200)}`);
  }
  return false;
}
let ok = 0, bad = 0;
for (let i = 0; i < todo.length; i += 4) {          // 4 permintaan sekaligus: aman untuk batas tier gratis
  const rs = await Promise.allSettled(todo.slice(i, i + 4).map(([h, j]) => render(h, j)));
  rs.forEach(r => (r.status === 'fulfilled' && r.value ? ok++ : (bad++, r.reason && console.error(String(r.reason)))));
  process.stdout.write(`\r${ok + bad}/${todo.length}`);
}
console.log(`\nSelesai: ${ok} file baru, ${bad} gagal. Jalankan npm run build supaya paket.js mencatat file suaranya.`);
if (bad) process.exitCode = 1;
