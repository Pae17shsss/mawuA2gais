# Prompt gambar Mocktest

Dibuat otomatis dari `manifest.json`. Baca `ART-BIBLE.md` dulu. Urutan kerja: lembar tokoh → gambar dasar set → suntingan satu detail.

Setiap prompt diawali gaya baku di bawah. Lampirkan lembar tokoh yang dipakai sebagai gambar referensi.

```
Semi-realistic clean editorial illustration for a language exam, 4:3 landscape. Correct adult and child proportions, natural poses, soft two-to-three tone cel shading, thin warm-grey outlines (#5b5249). Limited soft palette: warm skin tones, muted blue #4d7cc7, sage green #7fae8a, warm sand #e9d6b5, coral accent #e8765f, off-white background #fbf8f2. One clear subject in the centre filling about 60% of the frame, eye-level camera, soft daylight from the upper left, no dramatic shadows. Keep the upper-right corner (about 15%) empty. Simple, slightly faded background that only hints at the place. Contemporary Taiwan, generic shops without brands. No text, letters, numbers, logos, watermarks or speech bubbles anywhere. Not photorealistic, not 3D render, not anime, not cartoon.
```

## Gambar tunggal (soal satu gambar)

### `rain__umbrella+rain`

Alt: Payung dan hujan. Dipakai: L1-1. Ukuran: b. Status: svg.

```
an umbrella, rain falling, outdoors on a rainy day.
```

### `home__cat+chair`

Alt: Kucing dan kursi di rumah. Dipakai: L1-2. Ukuran: b. Status: svg.

```
a cat, a chair, inside a simple Taiwanese apartment living room.
```

### `home__sick+medicine`

Alt: Seseorang sedang sakit dengan obat di rumah. Dipakai: L1-3. Ukuran: b. Status: svg.

```
looking sick, holding the forehead, medicine tablets and a glass of water, inside a simple Taiwanese apartment living room.
```

### `street__old_woman+bus`

Alt: Nenek dengan bus kota di jalan. Dipakai: L1-4. Ukuran: b. Status: disetujui.

```
an elderly woman (character GRANDMA), with a city bus, on a quiet Taiwanese street with low shophouses. Characters: GRANDMA = Taiwanese woman about 70, short grey permed hair, purple floral blouse, small handbag.
```

### `polos__girl+swim`

Alt: Anak perempuan sedang berenang. Dipakai: L2A1-2. Ukuran: b. Status: svg.

```
a girl (character GIRL), swimming in a pool, on a plain light background. Characters: GIRL = Taiwanese girl about 8, shoulder-length black hair with a small clip, light-green dress.
```

### `home__family+eat`

Alt: Satu keluarga sedang makan di rumah. Dipakai: L2A1-3. Ukuran: b. Status: svg.

```
a family of four (characters FAMILY), eating a meal, inside a simple Taiwanese apartment living room. Characters: FAMILY = MAN, WOMAN, BOY and GIRL together; MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers; WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers; BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers; GIRL = Taiwanese girl about 8, shoulder-length black hair with a small clip, light-green dress.
```

### `park__boy+soccer`

Alt: Anak laki-laki bermain sepak bola di taman. Dipakai: L3A1-1. Ukuran: b. Status: svg.

```
a boy (character BOY), playing soccer, in a city park. Characters: BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers.
```

### `polos__dumplings`

Alt: Pangsit. Dipakai: L3A1-2. Ukuran: b. Status: disetujui.

```
a plate of dumplings, on a plain light background.
```

### `park__old_man+dog`

Alt: Kakek dengan anjing di taman. Dipakai: R1-6. Ukuran: b. Status: svg.

```
an elderly man (character GRANDPA), with a dog, in a city park. Characters: GRANDPA = Taiwanese man about 70, short grey hair, glasses, brown vest over a white shirt.
```

### `polos__train+clock`

Alt: Kereta api dan jam dinding. Dipakai: R1-7. Ukuran: b. Status: disetujui.

```
a passenger train, a wall clock with a blank face and no hands, on a plain light background. The clock face is completely blank: no hands, no numbers.
```

### `school__teacher+student`

Alt: Guru dan mahasiswa di sekolah. Dipakai: R2A1-4. Ukuran: b. Status: svg.

```
a teacher (character TEACHER) and a university student (character STUDENT), in a classroom. Characters: TEACHER = Taiwanese woman about 45, bob haircut, navy blazer, holding a book; STUDENT = Indonesian university student about 20, light-blue hijab, white long-sleeve blouse, backpack.
```

### `polos__fish_food+rice`

Alt: Ikan masak dan nasi. Dipakai: R2A1-5. Ukuran: b. Status: disetujui.

```
a cooked fish dish, a bowl of rice, on a plain light background.
```

### `home__birthday+family`

Alt: Satu keluarga dengan kue ulang tahun di rumah. Dipakai: R3A1-2. Ukuran: b. Status: svg.

```
a family of four (characters FAMILY), with a birthday cake with candles, inside a simple Taiwanese apartment living room. Characters: FAMILY = MAN, WOMAN, BOY and GIRL together; MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers; WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers; BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers; GIRL = Taiwanese girl about 8, shoulder-length black hair with a small clip, light-green dress.
```

## Set L1-5 — satu-detail

Beda: ikon ke-1: coffee / juice / tea. Buat `polos__coffee` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__coffee`

Alt: Kopi. Dipakai: L1-5#0. Ukuran: k. Status: disetujui.

```
a cup of coffee, on a plain light background.
```

### `polos__juice`

Alt: Jus. Dipakai: L1-5#1. Ukuran: k. Status: disetujui.

```
a glass of fruit juice, on a plain light background.
```

### `polos__tea`

Alt: Teh. Dipakai: L1-5#2. Ukuran: k. Status: disetujui.

```
a cup of tea, on a plain light background.
```

## Set L1-6 — satu-detail

Beda: ikon ke-1: train / bus / car. Buat `street__train` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `street__train`

Alt: Kereta api di jalan. Dipakai: L1-6#0. Ukuran: k. Status: disetujui.

```
a passenger train, on a quiet Taiwanese street with low shophouses.
```

- `street__bus` sudah ada di set L3B1-1

- `street__car` sudah ada di set L3B1-1

## Set L2A1-4 — satu-detail

Beda: ikon ke-2: bag / bed / table. Buat `home__phone+bag` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `home__phone+bag`

Alt: Ponsel dan tas di rumah. Dipakai: L2A1-4#0. Ukuran: k. Status: disetujui.

```
a smartphone, a bag, inside a simple Taiwanese apartment living room.
```

### `home__phone+bed`

Alt: Ponsel dan tempat tidur di rumah. Dipakai: L2A1-4#1. Ukuran: k. Status: disetujui.

```
a smartphone, a bed, inside a simple Taiwanese apartment living room.
```

### `home__phone+table`

Alt: Ponsel dan meja di rumah. Dipakai: L2A1-4#2. Ukuran: k. Status: disetujui.

```
a smartphone, a table, inside a simple Taiwanese apartment living room.
```

## Set L2A1-5 — overlay

Beda: badge: 60 / 50 / 30. Cukup satu lukisan; jam/harga/hari digambar kode.

### `polos__money`

Alt: Uang. Dipakai: L2A1-5#0, L2A1-5#1, L2A1-5#2. Ukuran: k. Status: draf.

```
banknotes and coins, on a plain light background. Any price tag, ticket or sign is a blank plain shape with nothing written on it.
```

## Set L2A1-6 — satu-detail

Beda: ikon ke-1: teacher / student / doctor. Buat `polos__teacher` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__teacher`

Alt: Guru. Dipakai: L2A1-6#0. Ukuran: k. Status: disetujui.

```
a teacher (character TEACHER), on a plain light background. Characters: TEACHER = Taiwanese woman about 45, bob haircut, navy blazer, holding a book.
```

### `polos__student`

Alt: Mahasiswa. Dipakai: L2A1-6#1. Ukuran: k. Status: disetujui.

```
a university student (character STUDENT), on a plain light background. Characters: STUDENT = Indonesian university student about 20, light-blue hijab, white long-sleeve blouse, backpack.
```

### `polos__doctor`

Alt: Dokter. Dipakai: L2A1-6#2. Ukuran: k. Status: disetujui.

```
a doctor (character DOCTOR), on a plain light background. Characters: DOCTOR = Taiwanese man about 50, white coat, stethoscope, short hair with grey temples.
```

## Set L2A2-1 — satu-detail

Beda: ikon ke-1: right_arrow / left_arrow / straight_arrow. Buat `street__right_arrow` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `street__right_arrow`

Alt: Panah ke kanan di jalan. Dipakai: L2A2-1#0. Ukuran: k. Status: draf.

```
a road sign arrow pointing right, on a quiet Taiwanese street with low shophouses. The road sign is a plain blank board; the arrow on it is a simple solid shape.
```

### `street__left_arrow`

Alt: Panah ke kiri di jalan. Dipakai: L2A2-1#1. Ukuran: k. Status: draf.

```
a road sign arrow pointing left, on a quiet Taiwanese street with low shophouses. The road sign is a plain blank board; the arrow on it is a simple solid shape.
```

### `street__straight_arrow`

Alt: Panah lurus di jalan. Dipakai: L2A2-1#2. Ukuran: k. Status: draf.

```
a road sign arrow pointing straight ahead, on a quiet Taiwanese street with low shophouses. The road sign is a plain blank board; the arrow on it is a simple solid shape.
```

## Set L2A2-2 — kategori

Beda: beach / movie+ticket / mountain. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `polos__beach`

Alt: Pantai. Dipakai: L2A2-2#0. Ukuran: k. Status: disetujui.

```
at a beach, on a plain light background.
```

### `polos__movie+ticket`

Alt: Layar bioskop dan tiket. Dipakai: L2A2-2#1. Ukuran: k. Status: disetujui.

```
a cinema screen with seats, a ticket, on a plain light background. Any price tag, ticket or sign is a blank plain shape with nothing written on it.
```

### `polos__mountain`

Alt: Gunung. Dipakai: L2A2-2#2. Ukuran: k. Status: disetujui.

```
in the mountains, on a plain light background.
```

## Set L2B1-1 — kategori

Beda: airplane+ticket / camera / phone. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `polos__airplane+ticket`

Alt: Pesawat dan tiket. Dipakai: L2B1-1#0. Ukuran: k. Status: disetujui.

```
an airplane, a ticket, on a plain light background. Any price tag, ticket or sign is a blank plain shape with nothing written on it.
```

### `polos__camera`

Alt: Kamera. Dipakai: L2B1-1#1. Ukuran: k. Status: disetujui.

```
a camera, on a plain light background.
```

### `polos__phone`

Alt: Ponsel. Dipakai: L2B1-1#2. Ukuran: k. Status: disetujui.

```
a smartphone, on a plain light background.
```

## Set L2B1-2 — satu-detail

Beda: ikon ke-1: basketball / swim / run. Buat `polos__basketball` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__basketball`

Alt: Seseorang bermain basket. Dipakai: L2B1-2#0. Ukuran: k. Status: disetujui.

```
playing basketball, on a plain light background.
```

### `polos__swim`

Alt: Seseorang sedang berenang. Dipakai: L2B1-2#1. Ukuran: k. Status: disetujui.

```
swimming in a pool, on a plain light background.
```

### `polos__run`

Alt: Seseorang sedang berlari. Dipakai: L2B1-2#2. Ukuran: k. Status: disetujui.

```
running, on a plain light background.
```

## Set L3A1-3 — satu-detail

Beda: ikon ke-1: cat / bird / dog. Buat `polos__cat` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__cat`

Alt: Kucing. Dipakai: L3A1-3#0. Ukuran: k. Status: disetujui.

```
a cat, on a plain light background.
```

### `polos__bird`

Alt: Burung. Dipakai: L3A1-3#1. Ukuran: k. Status: disetujui.

```
a bird, on a plain light background.
```

### `polos__dog`

Alt: Anjing. Dipakai: L3A1-3#2. Ukuran: k. Status: disetujui.

```
a dog, on a plain light background.
```

## Set L3A1-4 — overlay

Beda: badge: 07:30 / 06:30 / 07:00. Cukup satu lukisan; jam/harga/hari digambar kode.

### `polos__clock`

Alt: Jam dinding. Dipakai: L2A1-1, L3A1-4#0, L3A1-4#1, L3A1-4#2. Ukuran: b+k. Status: disetujui.

```
a wall clock with a blank face and no hands, on a plain light background. The clock face is completely blank: no hands, no numbers.
```

## Set L3A1-5 — satu-detail

Beda: ikon ke-1: jacket / hat / shirt. Buat `polos__jacket` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__jacket`

Alt: Jaket. Dipakai: L3A1-5#0. Ukuran: k. Status: disetujui.

```
a jacket, on a plain light background.
```

### `polos__hat`

Alt: Topi. Dipakai: L3A1-5#1. Ukuran: k. Status: disetujui.

```
a hat, on a plain light background.
```

### `polos__shirt`

Alt: Kemeja. Dipakai: L3A1-5#2. Ukuran: k. Status: disetujui.

```
a shirt, on a plain light background.
```

## Set L3A2-1 — kategori

Beda: store / park / mrt. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `street__store`

Alt: Toko di jalan. Dipakai: L3A2-1#0. Ukuran: k. Status: disetujui.

```
at a small shop counter, on a quiet Taiwanese street with low shophouses. Any price tag, ticket or sign is a blank plain shape with nothing written on it.
```

### `park__park`

Alt: Taman. Dipakai: L3A2-1#1. Ukuran: k. Status: disetujui.

```
in a park, in a city park.
```

### `street__mrt`

Alt: Kereta MRT di jalan. Dipakai: L3A2-1#2. Ukuran: k. Status: disetujui.

```
a metro train at a platform, on a quiet Taiwanese street with low shophouses.
```

## Set L3A2-2 — satu-detail

Beda: ikon ke-1: dress / skirt / pants. Buat `polos__dress` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__dress`

Alt: Gaun. Dipakai: L3A2-2#0. Ukuran: k. Status: disetujui.

```
a dress, on a plain light background.
```

### `polos__skirt`

Alt: Rok. Dipakai: L3A2-2#1. Ukuran: k. Status: disetujui.

```
a skirt, on a plain light background.
```

### `polos__pants`

Alt: Celana panjang. Dipakai: L3A2-2#2. Ukuran: k. Status: disetujui.

```
a pair of trousers, on a plain light background.
```

## Set L3B1-1 — satu-detail

Beda: ikon ke-1: scooter / bus / car. Buat `street__scooter` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `street__scooter`

Alt: Skuter di jalan. Dipakai: L3B1-1#0. Ukuran: k. Status: disetujui.

```
a motor scooter, on a quiet Taiwanese street with low shophouses.
```

### `street__bus`

Alt: Bus kota di jalan. Dipakai: L1-6#1, L3B1-1#1. Ukuran: k. Status: disetujui.

```
a city bus, on a quiet Taiwanese street with low shophouses.
```

### `street__car`

Alt: Mobil di jalan. Dipakai: L1-6#2, L3B1-1#2. Ukuran: k. Status: disetujui.

```
a car, on a quiet Taiwanese street with low shophouses.
```

## Set R1-1 — kategori

Beda: boy+sleep / boy+eat / boy+run. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `home__boy+sleep`

Alt: Anak laki-laki sedang tidur di rumah. Dipakai: R1-1#0. Ukuran: k. Status: disetujui.

```
a boy (character BOY), sleeping in bed, inside a simple Taiwanese apartment living room. Characters: BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers.
```

### `home__boy+eat`

Alt: Anak laki-laki sedang makan di rumah. Dipakai: R1-1#1. Ukuran: k. Status: disetujui.

```
a boy (character BOY), eating a meal, inside a simple Taiwanese apartment living room. Characters: BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers.
```

### `park__boy+run`

Alt: Anak laki-laki sedang berlari di taman. Dipakai: R1-1#2. Ukuran: k. Status: disetujui.

```
a boy (character BOY), running, in a city park. Characters: BOY = Taiwanese boy about 8, short black hair, yellow T-shirt, navy shorts, white sneakers.
```

## Set R1-2 — kategori

Beda: rain+umbrella / snow+cold / sun+hot. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `polos__rain+umbrella`

Alt: Hujan dan payung. Dipakai: R1-2#0. Ukuran: k. Status: disetujui.

```
rain falling, an umbrella, on a plain light background.
```

### `polos__snow+cold`

Alt: Salju dan udara dingin. Dipakai: R1-2#1. Ukuran: k. Status: disetujui.

```
snow falling, a very cold day, shivering, on a plain light background.
```

### `polos__sun+hot`

Alt: Cerah dan udara panas. Dipakai: R1-2#2. Ukuran: k. Status: disetujui.

```
bright sunshine, a very hot day, sweating, on a plain light background.
```

## Set R1-3 — kategori

Beda: woman+cook / woman+book / woman+fruit. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `home__woman+cook`

Alt: Wanita dewasa sedang memasak di rumah. Dipakai: R1-3#0, R3A1-1. Ukuran: k+b. Status: disetujui.

```
an adult woman (character WOMAN), cooking at a stove, inside a simple Taiwanese apartment living room. Characters: WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers.
```

### `shop__woman+book`

Alt: Wanita dewasa dengan buku di toko. Dipakai: R1-3#1. Ukuran: k. Status: disetujui.

```
an adult woman (character WOMAN), with a book, inside a small neighbourhood shop. Characters: WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers.
```

### `shop__woman+fruit`

Alt: Wanita dewasa dengan buah-buahan di toko. Dipakai: R1-3#2. Ukuran: k. Status: disetujui.

```
an adult woman (character WOMAN), with a bowl of fruit, inside a small neighbourhood shop. Characters: WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers.
```

## Set R1-4 — satu-detail

Beda: ikon ke-2: bag / book / bed. Buat `home__glasses+bag` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `home__glasses+bag`

Alt: Kacamata dan tas di rumah. Dipakai: R1-4#0. Ukuran: k. Status: disetujui.

```
a pair of glasses, a bag, inside a simple Taiwanese apartment living room.
```

### `home__glasses+book`

Alt: Kacamata dan buku di rumah. Dipakai: R1-4#1. Ukuran: k. Status: disetujui.

```
a pair of glasses, a book, inside a simple Taiwanese apartment living room.
```

### `home__glasses+bed`

Alt: Kacamata dan tempat tidur di rumah. Dipakai: R1-4#2. Ukuran: k. Status: disetujui.

```
a pair of glasses, a bed, inside a simple Taiwanese apartment living room.
```

## Set R1-5 — satu-detail

Beda: ikon ke-2: scooter / walk / bus. Buat `rain__man+scooter` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `rain__man+scooter`

Alt: Pria dewasa dengan skuter saat hujan. Dipakai: R1-5#0. Ukuran: k. Status: disetujui.

```
an adult man (character MAN), with a motor scooter, outdoors on a rainy day. Characters: MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers.
```

### `rain__man+walk`

Alt: Pria dewasa sedang berjalan saat hujan. Dipakai: R1-5#1. Ukuran: k. Status: disetujui.

```
an adult man (character MAN), walking, outdoors on a rainy day. Characters: MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers.
```

### `rain__man+bus`

Alt: Pria dewasa dengan bus kota saat hujan. Dipakai: R1-5#2. Ukuran: k. Status: disetujui.

```
an adult man (character MAN), with a city bus, outdoors on a rainy day. Characters: MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers.
```

## Set R2A1-1 — kategori

Beda: book+book / book+pen / book+book+pen. Tiga adegan berbeda dengan tokoh, kamera, dan cahaya yang sama.

### `polos__book+book`

Alt: Buku dan buku. Dipakai: R2A1-1#0. Ukuran: k. Status: disetujui.

```
a book, a book, on a plain light background.
```

### `polos__book+pen`

Alt: Buku dan pulpen. Dipakai: R2A1-1#1. Ukuran: k. Status: disetujui.

```
a book, a pen, on a plain light background.
```

### `polos__book+book+pen`

Alt: Buku, buku dan pulpen. Dipakai: R2A1-1#2. Ukuran: k. Status: disetujui.

```
a book, a book, a pen, on a plain light background.
```

## Set R2A1-2 — satu-detail

Beda: ikon ke-2: tea / coffee / milk. Buat `polos__woman+tea` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__woman+tea`

Alt: Wanita dewasa dengan teh. Dipakai: R2A1-2#0. Ukuran: k. Status: draf.

```
an adult woman (character WOMAN), with a cup of tea, on a plain light background. Characters: WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers.
```

### `polos__woman+coffee`

Alt: Wanita dewasa dengan kopi. Dipakai: R2A1-2#1. Ukuran: k. Status: svg.

```
an adult woman (character WOMAN), with a cup of coffee, on a plain light background. Characters: WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers.
```

### `polos__woman+milk`

Alt: Wanita dewasa dengan susu. Dipakai: R2A1-2#2. Ukuran: k. Status: svg.

```
an adult woman (character WOMAN), with a glass of milk, on a plain light background. Characters: WOMAN = Taiwanese woman about 32, black hair in a low ponytail, coral cardigan over a white top, beige trousers.
```

## Set R2A1-3 — satu-detail

Beda: ikon ke-2: basketball / tennis / basketball. Buat `polos__man+basketball` dulu, lalu sunting gambar itu untuk opsi lain: ubah hanya detail yang disebut, pertahankan tokoh, kamera, cahaya, dan latar.

### `polos__man+basketball`

Alt: Pria dewasa bermain basket. Dipakai: R2A1-3#0, R2A1-3#2. Ukuran: k. Status: svg.

```
an adult man (character MAN), playing basketball, on a plain light background. Characters: MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers.
```

### `polos__man+tennis`

Alt: Pria dewasa bermain tenis. Dipakai: R2A1-3#1. Ukuran: k. Status: svg.

```
an adult man (character MAN), playing tennis, on a plain light background. Characters: MAN = Taiwanese man about 35, short black hair, light-blue shirt with rolled sleeves, grey trousers.
```
