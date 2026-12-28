// Kamus ikon → kata Indonesia (teks alt) dan frasa Inggris (deskripsi adegan untuk prompt gambar).
// Jenis: o = orang (tokoh tetap, lihat ART-BIBLE.md), a = aksi, b = benda, t = tempat, c = cuaca/suhu, r = arah.
// Teks alt hanya menyebut yang terlihat; tidak pernah menyebut kata Mandarin atau jawaban.
export const IKON = {
  boy: ['o', 'anak laki-laki', 'a boy (character BOY)'], girl: ['o', 'anak perempuan', 'a girl (character GIRL)'],
  man: ['o', 'pria dewasa', 'an adult man (character MAN)'], woman: ['o', 'wanita dewasa', 'an adult woman (character WOMAN)'],
  old_man: ['o', 'kakek', 'an elderly man (character GRANDPA)'], old_woman: ['o', 'nenek', 'an elderly woman (character GRANDMA)'],
  teacher: ['o', 'guru', 'a teacher (character TEACHER)'], student: ['o', 'mahasiswa', 'a university student (character STUDENT)'],
  doctor: ['o', 'dokter', 'a doctor (character DOCTOR)'], family: ['o', 'satu keluarga', 'a family of four (characters FAMILY)'],
  eat: ['a', 'sedang makan', 'eating a meal'], sleep: ['a', 'sedang tidur', 'sleeping in bed'], run: ['a', 'sedang berlari', 'running'],
  walk: ['a', 'sedang berjalan', 'walking'], swim: ['a', 'sedang berenang', 'swimming in a pool'], cook: ['a', 'sedang memasak', 'cooking at a stove'],
  sick: ['a', 'sedang sakit', 'looking sick, holding the forehead'], soccer: ['a', 'bermain sepak bola', 'playing soccer'],
  basketball: ['a', 'bermain basket', 'playing basketball'], tennis: ['a', 'bermain tenis', 'playing tennis'],
  birthday: ['b', 'kue ulang tahun', 'a birthday cake with candles'], movie: ['b', 'layar bioskop', 'a cinema screen with seats'],
  airplane: ['b', 'pesawat', 'an airplane'], bus: ['b', 'bus kota', 'a city bus'], car: ['b', 'mobil', 'a car'], mrt: ['b', 'kereta MRT', 'a metro train at a platform'],
  train: ['b', 'kereta api', 'a passenger train'], scooter: ['b', 'skuter', 'a motor scooter'],
  bag: ['b', 'tas', 'a bag'], book: ['b', 'buku', 'a book'], camera: ['b', 'kamera', 'a camera'], chair: ['b', 'kursi', 'a chair'], table: ['b', 'meja', 'a table'],
  bed: ['b', 'tempat tidur', 'a bed'], clock: ['b', 'jam dinding', 'a wall clock with a blank face and no hands'], glasses: ['b', 'kacamata', 'a pair of glasses'],
  hat: ['b', 'topi', 'a hat'], jacket: ['b', 'jaket', 'a jacket'], dress: ['b', 'gaun', 'a dress'], pants: ['b', 'celana panjang', 'a pair of trousers'],
  shirt: ['b', 'kemeja', 'a shirt'], skirt: ['b', 'rok', 'a skirt'], money: ['b', 'uang', 'banknotes and coins'], pen: ['b', 'pulpen', 'a pen'],
  phone: ['b', 'ponsel', 'a smartphone'], ticket: ['b', 'tiket', 'a ticket'], umbrella: ['b', 'payung', 'an umbrella'], medicine: ['b', 'obat', 'medicine tablets and a glass of water'],
  coffee: ['b', 'kopi', 'a cup of coffee'], tea: ['b', 'teh', 'a cup of tea'], juice: ['b', 'jus', 'a glass of fruit juice'], milk: ['b', 'susu', 'a glass of milk'],
  rice: ['b', 'nasi', 'a bowl of rice'], dumplings: ['b', 'pangsit', 'a plate of dumplings'], fruit: ['b', 'buah-buahan', 'a bowl of fruit'],
  fish_food: ['b', 'ikan masak', 'a cooked fish dish'], cat: ['b', 'kucing', 'a cat'], dog: ['b', 'anjing', 'a dog'], bird: ['b', 'burung', 'a bird'],
  beach: ['t', 'pantai', 'at a beach'], mountain: ['t', 'gunung', 'in the mountains'], park: ['t', 'taman', 'in a park'], store: ['t', 'toko', 'at a small shop counter'],
  rain: ['c', 'hujan', 'rain falling'], snow: ['c', 'salju', 'snow falling'], sun: ['c', 'cerah', 'bright sunshine'], hot: ['c', 'udara panas', 'a very hot day, sweating'],
  cold: ['c', 'udara dingin', 'a very cold day, shivering'],
  left_arrow: ['r', 'panah ke kiri', 'a road sign arrow pointing left'], right_arrow: ['r', 'panah ke kanan', 'a road sign arrow pointing right'],
  straight_arrow: ['r', 'panah lurus', 'a road sign arrow pointing straight ahead']
};
export const LATAR = {
  home: ['di rumah', 'inside a simple Taiwanese apartment living room'], street: ['di jalan', 'on a quiet Taiwanese street with low shophouses'],
  park: ['di taman', 'in a city park'], rain: ['saat hujan', 'outdoors on a rainy day'], shop: ['di toko', 'inside a small neighbourhood shop'],
  school: ['di sekolah', 'in a classroom'], polos: ['', 'on a plain light background']
};

/* "boy + sleep" → Anak laki-laki sedang tidur di rumah; "umbrella + rain" → Payung dan hujan */
const daftar = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' dan ' + xs[xs.length - 1];
export function alt(spec) {
  const xs = (spec.i || []).map(n => IKON[n] || ['b', n.replace(/_/g, ' '), n.replace(/_/g, ' ')]);
  let org = xs.filter(x => x[0] === 'o').map(x => x[1]); const aksi = xs.filter(x => x[0] === 'a').map(x => x[1]), lain = xs.filter(x => x[0] !== 'o' && x[0] !== 'a').map(x => x[1]);
  if (!org.length && aksi.length) org = ['seseorang'];
  let s = org.length ? daftar(org) + (aksi.length ? ' ' + daftar(aksi) : '') + (lain.length ? ' dengan ' + daftar(lain) : '') : daftar(lain);
  const l = LATAR[spec.bg || 'polos']; if (l && l[0] && !s.includes(l[0].split(' ').pop())) s += ' ' + l[0];
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function adegan(spec) {
  const xs = (spec.i || []).map(n => IKON[n] || ['b', n, n.replace(/_/g, ' ')]);
  const org = xs.filter(x => x[0] === 'o').map(x => x[2]), aksi = xs.filter(x => x[0] === 'a').map(x => x[2]), lain = xs.filter(x => x[0] !== 'o' && x[0] !== 'a').map(x => x[2]);
  let s = org.length ? org.join(' and ') + (aksi.length ? ', ' + aksi.join(' and ') : '') + (lain.length ? ', with ' + lain.join(', ') : '') : aksi.concat(lain).join(', ');
  return s + ', ' + (LATAR[spec.bg || 'polos'] || LATAR.polos)[1];
}
