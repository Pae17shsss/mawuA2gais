// Gaya baku untuk setiap prompt gambar Mocktest (ringkasan ART-BIBLE.md). Ubah di sini, lalu jalankan manifest.mjs lagi.
export const GAYA = [
  'Semi-realistic clean editorial illustration for a language exam, 4:3 landscape.',
  'Correct adult and child proportions, natural poses, soft two-to-three tone cel shading, thin warm-grey outlines (#5b5249).',
  'Limited soft palette: warm skin tones, muted blue #4d7cc7, sage green #7fae8a, warm sand #e9d6b5, coral accent #e8765f, off-white background #fbf8f2.',
  'One clear subject in the centre filling about 60% of the frame, eye-level camera, soft daylight from the upper left, no dramatic shadows. Keep the upper-right corner (about 15%) empty.',
  'Simple, slightly faded background that only hints at the place. Contemporary Taiwan, generic shops without brands.',
  'No text, letters, numbers, logos, watermarks or speech bubbles anywhere. Not photorealistic, not 3D render, not anime, not cartoon.'
].join(' ');

/* pelat kosong: detail penentu jawaban (jam, harga, tanda) dibiarkan kosong karena digambar kode */
export const POLOS = (ikon = []) => {
  const s = [];
  if (ikon.includes('clock')) s.push('The clock face is completely blank: no hands, no numbers.');
  if (ikon.some(n => ['money', 'ticket', 'store'].includes(n))) s.push('Any price tag, ticket or sign is a blank plain shape with nothing written on it.');
  if (ikon.some(n => /_arrow$/.test(n))) s.push('The road sign is a plain blank board; the arrow on it is a simple solid shape.');
  return s.join(' ');
};

/* tokoh tetap (ART-BIBLE.md bagian 4): disisipkan ke prompt agar setiap prompt bisa ditempel sendiri */
export const TOKOH = {
  boy: 'BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers',
  girl: 'GIRL = Taiwanese girl about 8, shoulder-length black hair with a small clip, light-green dress',
  man: 'MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers',
  woman: 'WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers',
  old_man: 'GRANDPA = Taiwanese man about 70, short grey hair, glasses, brown vest over a white shirt',
  old_woman: 'GRANDMA = Taiwanese woman about 70, short grey permed hair, purple floral blouse, small handbag',
  teacher: 'TEACHER = Taiwanese woman about 45, bob haircut, navy blazer, holding a book',
  student: 'STUDENT = Indonesian university student about 20, light-blue hijab, white long-sleeve blouse, backpack',
  doctor: 'DOCTOR = Taiwanese man about 50, white coat, stethoscope, short hair with grey temples',
  family: 'FAMILY = MAN, WOMAN, BOY and GIRL together'
};
