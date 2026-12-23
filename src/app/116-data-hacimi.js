/* ========== V2.3 DATA HACIMI GURU ==========
   Pengetahuan mengajar yang dipakai Hacimi (mesinnya di 117-hacimi-guru.js):
   HC_POS  cara pakai tiap jenis kata · HC_PAT penjelas pola di dalam kalimat · HC_CN kata Taiwan vs Tiongkok
   HC_BAB  pembuka, jebakan, dan "Taiwan sekarang" untuk Bab 1–15 buku 時代華語 1.
   Catatan "Taiwan sekarang" diperiksa Desember 2026. reg: 0 = netral, 1 = santai, 2 = gaul (jangan ke guru/atasan). */

/* jenis kata → [nama id, nama en, cara pakai id, cara pakai en] */
const HC_POS = {
  N: ['kata benda', 'noun', 'Bisa jadi subjek atau objek. Kalau dihitung, wajib ada kata bantu bilangan di antaranya: angka + kata bantu + benda.', 'Works as subject or object. When counted it needs a measure word: number + measure + noun.'],
  M: ['kata bantu bilangan', 'measure word', 'Berdiri di antara angka (atau 這/那) dan benda, seperti “buah/ekor/lembar”. Di Mandarin ini tidak boleh dilewatkan.', 'Sits between a number (or 這/那) and the noun. It cannot be skipped.'],
  V: ['kata kerja', 'action verb', 'Langsung diikuti objek: S + V + O. Bentuknya tidak berubah untuk waktu; waktunya ditunjukkan kata waktu atau 了/過.', 'Takes an object directly: S + V + O. It never conjugates; time words or 了/過 show time.'],
  Vi: ['kata kerja tanpa objek', 'intransitive verb', 'Tidak diikuti objek. Orang atau tempat yang terlibat ditaruh sebelumnya dengan 跟 atau 在.', 'Takes no object. People or places go before it with 跟 or 在.'],
  'V-sep': ['kata kerja yang bisa dipisah', 'separable verb', 'Sebenarnya kata kerja + objek, jadi 了, 過, atau lama waktu masuk di tengahnya. Contoh pola: 上了課, 睡了八個小時的覺.', 'Really verb + object, so 了, 過 or a duration goes in the middle, as in 上了課.'],
  Vs: ['kata sifat', 'state verb (adjective)', 'Langsung menempel pada subjek TANPA 是. Dalam kalimat biasa hampir selalu perlu 很 di depannya: 她很可愛.', 'Follows the subject WITHOUT 是, and in plain statements it nearly always needs 很: 她很可愛.'],
  'Vs-pred': ['kata sifat, hanya sebagai predikat', 'predicate-only adjective', 'Dipakai setelah subjek, tidak ditaruh langsung di depan benda.', 'Used after the subject, not directly before a noun.'],
  Vst: ['kata kerja perasaan/keadaan', 'stative verb', 'Menyatakan suka, tahu, mirip, punya. Boleh diberi 很 dan objek: 我很喜歡你. Disangkal dengan 不.', 'Expresses liking, knowing, having. Takes 很 and an object; negated with 不.'],
  Vaux: ['kata bantu kerja', 'helping verb', 'Berdiri di depan kata kerja utama: S + ini + V. Kata 不 ditaruh di depan kata bantu ini, bukan di depan kata kerjanya.', 'Stands before the main verb. 不 goes before this word, not before the main verb.'],
  Vp: ['kata kerja hasil/perubahan', 'change-of-state verb', 'Kejadiannya selesai sekejap, jadi sering bersama 了 dan disangkal dengan 沒.', 'Happens in an instant, so it often takes 了 and is negated with 沒.'],
  'Vp-sep': ['kata kerja perubahan yang bisa dipisah', 'separable change verb', 'Kejadiannya sekejap dan bisa disisipi 了 di tengah.', 'Instant event; 了 can go in the middle.'],
  Vpt: ['kata kerja hasil dengan objek', 'change verb with object', 'Menyatakan sesuatu terjadi pada objek; sering bersama 了 dan disangkal dengan 沒.', 'Something happens to an object; often with 了, negated with 沒.'],
  Adv: ['kata keterangan', 'adverb', 'Tempatnya tetap: setelah subjek, sebelum kata kerja. Tidak bisa di akhir kalimat seperti “juga” atau “saja” di bahasa Indonesia.', 'Fixed position: after the subject, before the verb. It cannot move to the end.'],
  Prep: ['kata depan', 'preposition', 'Kelompok kata depan ditaruh SEBELUM kata kerja: S + depan + orang/tempat + V. Kebalikan dari bahasa Indonesia.', 'The phrase goes BEFORE the verb: S + prep + person/place + V.'],
  Conj: ['kata sambung', 'conjunction', 'Menghubungkan dua bagian kalimat; sering berpasangan dengan 就, 所以, atau 可是 di bagian kedua.', 'Links two clauses, often paired with 就, 所以 or 可是 in the second.'],
  Det: ['kata penunjuk', 'determiner', 'Ditaruh di depan benda, biasanya diikuti kata bantu bilangan: 這 + 個 + 人.', 'Goes before the noun, usually with a measure word: 這 + 個 + 人.'],
  Ptc: ['partikel', 'particle', 'Tidak punya arti sendiri. Tugasnya memberi nada bicara: bertanya, mengajak, atau menandai perubahan.', 'Has no meaning alone; it sets the tone: asking, suggesting, or marking change.'],
  Phr: ['ungkapan jadi', 'set phrase', 'Hafalkan utuh sebagai satu paket, jangan diterjemahkan kata per kata.', 'Learn it whole as one chunk; do not translate word by word.']
};

/* pola di dalam kalimat: [regex, tanda, bab pertama muncul, penjelasan id, penjelasan en]. Urutan = prioritas (paling khas dulu). */
const HC_PAT = [
  [/因為.*所以|因為/, '因為…所以…', 8, 'Sebab dulu, akibat kemudian. Mandarin suka menyebut 因為 dan 所以 berpasangan; di Indonesia “karena” saja sudah cukup.', 'Cause first, result second. Mandarin likes to state both 因為 and 所以.'],
  [/(如果|要是).*就|如果|要是/, '如果/要是…就…', 10, 'Syarat di depan, hasil di belakang dengan 就. Taruh 就 tepat sebelum kata kerja, setelah subjek kedua.', 'Condition first, result with 就, placed right before the verb.'],
  [/又.+又/, '又…又…', 7, 'Dua sifat sekaligus: “sudah … … lagi”. Kedua sifat harus searah, sama-sama baik atau sama-sama buruk.', 'Two qualities at once; both should point the same way (both good or both bad).'],
  [/先(?!生).+再/, '先…再…', 9, 'Urutan kegiatan: 先 = duluan, 再 = baru setelah itu. Keduanya menempel di depan kata kerja masing-masing.', 'Sequence: 先 = first, 再 = then. Each sits before its own verb.'],
  [/一(?![個本杯件天年月點起樣定直些下])[一-鿿].{0,8}就/, '一…就…', 15, 'Begitu A terjadi, langsung B. Jedanya nyaris nol.', 'As soon as A happens, B follows at once.'],
  [/太(?!太|陽).{1,6}了/, '太…了', 4, '太 + sifat + 了 = “terlalu” atau “… banget!”. Pasangan 了 di belakang membuatnya terdengar alami.', '太 + adjective + 了 = “too” or “so …!”. The final 了 makes it natural.'],
  [/(快要|快(?!樂)|(^|[^不需重只])要(?!是)).{1,8}了/, '快/要…了', 8, 'Sesuatu akan terjadi sebentar lagi. 了 di akhir menandai perubahan yang sudah di depan mata.', 'Something is about to happen; final 了 marks the coming change.'],
  [/是.*(時候|裡|跟|從|坐|怎麼|在|昨天|去年).*的[。？?！]?/, '是…的', 11, 'Kejadiannya sudah diketahui; yang ditekankan adalah kapan, di mana, atau bagaimana. Bagian penting ditaruh di antara 是 dan 的.', 'The event is known; 是…的 stresses when, where or how.'],
  [/比較/, '比較 + sifat', 9, 'Relatif, agak, atau “lebih” tanpa menyebut pembandingnya. Kalau pembandingnya disebut, pakai 比.', 'Relatively / rather, with no comparison partner named. If you name one, use 比.'],
  [/比(?!較)/, 'A 比 B + sifat', 14, 'A lebih … daripada B. Jangan pakai 很 di depan sifatnya; kalau mau menambah besar bedanya, taruh sesudahnya (…多了, …一點).', 'A is more … than B. No 很 before the adjective; add the degree after it.'],
  [/跟.+一樣/, '跟…一樣', 15, 'A sama dengan B. Sifatnya ditaruh paling belakang: 跟你一樣高 = setinggi kamu.', 'A is the same as B; the adjective comes last.'],
  [/從.+到/, '從…到…', 9, 'Dari … sampai …, untuk tempat atau waktu. Seluruh kelompok ini ditaruh sebelum kata kerja.', 'From … to …, for place or time; the whole phrase goes before the verb.'],
  [/(^|[^往])往[一-鿿]{1,3}(走|開|騎|看|去|轉)/, '往 + arah + V', 13, 'Ke arah …: arah disebut dulu, baru kata kerjanya: 往前走 = jalan ke depan.', 'Toward …: direction first, then the verb.'],
  [/(以前|以後|的時候)/, '…以前 / 以後 / 的時候', 12, 'Penanda waktu ini ditaruh di BELAKANG kejadiannya: 吃飯以前 = sebelum makan. Kebalikan dari bahasa Indonesia.', 'These time markers come AFTER the event: 吃飯以前 = before eating.'],
  [/還是.*[？?]/, 'A 還是 B？', 4, '“Atau” khusus untuk pertanyaan pilihan. Di kalimat biasa pakai 或是, bukan 還是.', '“Or” only in choice questions. In statements use 或是.'],
  [/[^覺記懂值認]得(很|好|真|太|不|怎麼|多|快|非常|比較|早|晚)/, 'V + 得 + penilaian', 6, '得 menempel di kata kerja untuk menilai caranya: 跑得很快 = larinya cepat. Kalau ada objek, kata kerjanya diulang: 說中文說得很好.', '得 attaches to the verb to judge how it is done. With an object, repeat the verb.'],
  [/([一-鿿])(一)?\1看|試試看|看看|想想|聽聽/, 'V V (看)', 8, 'Mengulang kata kerja membuatnya ringan: “coba … sebentar”. Terdengar lebih sopan daripada perintah langsung.', 'Doubling the verb softens it: “just try …”.'],
  [/還沒/, '還沒 + V', 11, 'Belum. Di sini tidak ada 了, karena kejadiannya memang belum terjadi.', 'Not yet. No 了 here, because it has not happened.'],
  [/沒有?[一-鿿]/, '沒(有)', 2, '沒 menyangkal “punya” dan kejadian yang tidak terjadi. Untuk kebiasaan atau kemauan pakai 不.', '沒 negates having and past events. For habits or will use 不.'],
  [/[^不超難]過/, 'V + 過', 12, 'Pernah mengalami, setidaknya sekali. Menekankan pengalaman, bukan kapan terjadinya.', 'Have done before, at least once: experience, not timing.'],
  [/[一-鿿]著/, 'V + 著', 15, 'Keadaan yang sedang berlangsung atau menempel: 拿著 = sambil memegang, 開著 = dalam keadaan menyala.', 'A continuing state: 拿著 = holding, 開著 = switched on.'],
  [/在[一-鿿]{0,4}(裡|上|下|外|旁邊|前面|後面|家|學校|公司|台灣|臺灣)/, '在 + tempat + V', 5, 'Tempat disebut SEBELUM kata kerja: 我在家吃飯. Urutan Indonesia “makan di rumah” dibalik.', 'Place comes BEFORE the verb: 我在家吃飯.'],
  [/在(看|吃|喝|做|寫|聽|說|打|等|睡|上|買|洗|忙|想|找|學|念|開|用)/, '在 + V', 9, 'Sedang melakukan. 在 langsung di depan kata kerja, seperti “lagi” di bahasa sehari-hari.', 'In the middle of doing; 在 right before the verb.'],
  [/給[一-鿿]/, '給 + orang + V', 11, 'Untuk/kepada seseorang. Orangnya disebut sebelum kata kerja: 給我打電話 = telepon aku.', 'To/for someone, named before the verb.'],
  [/對(?!不起|了|啊)[一-鿿]{1,5}(說|好|很|有|笑|來說)/, '對 + orang/hal', 12, 'Terhadap / kepada. Ditaruh sebelum kata kerja atau sifatnya.', 'Toward / to; goes before the verb or adjective.'],
  [/跟.{1,5}/, '跟 + orang', 10, 'Bersama / dengan. Kelompok 跟 selalu sebelum kata kerja: 我跟朋友去.', 'With; the 跟 phrase always comes before the verb.'],
  [/都/, '都', 3, 'Semua / dua-duanya. 都 merangkum yang disebut di depannya, jadi tempatnya setelah subjek dan sebelum kata kerja.', 'All/both. It sums up what came before it: after the subject, before the verb.'],
  [/也(?!許)/, '也', 4, 'Juga. Tempatnya tetap setelah subjek: 我也去, tidak bisa 我去也.', 'Also. Always after the subject: 我也去, never 我去也.'],
  [/就/, '就', 13, '就 memberi kesan cepat, langsung, atau lebih awal dari dugaan.', '就 signals soon, directly, or earlier than expected.'],
  [/(可以|能(?!力)|(^|[^約開社機一])會(?![議員]))/, '會 / 能 / 可以', 6, '會 = bisa karena belajar, atau “akan”. 能 = sanggup karena keadaan. 可以 = boleh. Ketiganya di depan kata kerja.', '會 = learned skill or “will”; 能 = able; 可以 = allowed. All go before the verb.'],
  [/(^|[^需重只主])(想|要(?!是))(不要)?[一-鿿]/, '想 / 要 + V', 2, '想 = ingin (masih angan-angan), 要 = mau (sudah niat). Untuk memesan, 我要… wajar dan tidak kasar di Taiwan.', '想 = would like, 要 = want/going to. 我要… is fine for ordering in Taiwan.'],
  [/了[。！!]?$/, '…了 di akhir kalimat', 7, 'Menandai keadaan baru: tadinya tidak, sekarang iya. Bukan penanda “masa lalu”.', 'Marks a new situation: it was not so, now it is. Not a past tense.'],
  [/[^為除]了[一-鿿]/, 'V + 了', 11, 'Aksinya sudah selesai. Biasanya diikuti jumlah atau lama waktu: 買了兩本書.', 'The action is completed, usually followed by an amount.'],
  [/([一-鿿]{1,2})不\1/, 'V 不 V？', 2, 'Bentuk tanya iya/tidak tanpa 嗎: ulangi kata kerjanya dengan 不 di tengah. Jangan ditambah 嗎 lagi.', 'Yes/no question without 嗎: repeat the verb around 不.'],
  [/嗎[？?]/, '…嗎？', 1, 'Tambahkan 嗎 di akhir kalimat biasa dan ia langsung jadi pertanyaan iya/tidak. Urutan katanya tidak berubah sama sekali.', 'Add 嗎 to a statement and it becomes a yes/no question; nothing else moves.'],
  [/呢[？?]/, '…呢？', 1, 'Melempar balik pertanyaan yang sama: “kalau …?”. Tidak perlu mengulang seluruh kalimat.', 'Bounces the same question back: “and …?”.'],
  [/吧[！!。？?]/, '…吧', 5, 'Melunakkan kalimat: mengajak (“yuk”) atau menebak (“kan?”).', 'Softens: a suggestion (“let’s”) or a guess (“right?”).'],
  [/(什麼|誰|哪|怎麼|幾|多少|為什麼).*[？?]/, 'kata tanya di tempatnya', 1, 'Kata tanya menempati posisi jawabannya, tidak pindah ke depan: 你叫什麼名字？ → 我叫友美。', 'The question word stays where the answer goes; it does not move to the front.'],
  [/[一-鿿]的[一-鿿]/, '… 的 + benda', 2, 'Keterangan di depan, bendanya di belakang: 我的書 = buku saya. Urutannya kebalikan bahasa Indonesia.', 'The description comes first, the noun last: 我的書 = my book.'],
  [/很[一-鿿]/, '很 + sifat', 1, '很 di sini penghubung wajib antara subjek dan sifat. Artinya tidak selalu “sangat”.', '很 is the required link between subject and adjective; it does not always mean “very”.'],
  [/叫|姓/, '叫 / 姓', 1, '姓 hanya untuk marga, 叫 untuk nama. Di Taiwan marga disebut dulu, baru nama.', '姓 is for the surname only, 叫 for the name. Surname comes first in Taiwan.'],
  [/不(?!過|好意思)[一-鿿]/, '不 + V', 1, '不 menyangkal kebiasaan, kemauan, dan sifat, dan selalu tepat di depan kata yang disangkal.', '不 negates habits, will and qualities, right before the word it negates.']
];

/* kata Taiwan → padanan di Tiongkok (supaya tidak bingung kalau belajar dari sumber lain) */
const HC_CN = {
  捷運: '地鐵', 計程車: '出租車', 腳踏車: '自行車', 公車: '公交車', 機車: '摩托車', 飯店: '酒店', 網路: '網絡', 影片: '視頻', 軟體: '軟件', 簡訊: '短信', 手機: '手機', 便當: '盒飯', 鳳梨: '菠蘿', 芭樂: '番石榴',
  馬鈴薯: '土豆', 番茄: '西紅柿', 花生: '花生', 冷氣: '空調', 塑膠袋: '塑料袋', 早安: '早上好', 晚安: '晚安', 國小: '小學', 國中: '初中', 雷射: '激光', 滑鼠: '鼠標', 品質: '質量', 資訊: '信息', 部落格: '博客', 原子筆: '圓珠筆', 衛生紙: '衛生紙',
  吹風機: '電吹風', 洗髮精: '洗髮水', 優酪乳: '酸奶', 泡麵: '方便麵', 星期天: '星期天', 上網: '上網', 免費: '免費', 早餐店: '早點鋪', 警察局: '公安局', 垃圾: '垃圾 (lājī)'
};
Object.keys(HC_CN).forEach(k => { if (HC_CN[k] === k) delete HC_CN[k]; });

/* Bab 1–15: hook = kenapa bab ini berguna · trap = kesalahan khas penutur Indonesia · tw = Mandarin Taiwan terkini */
const HC_BAB = {
  1: { hook: ['Ini 30 detik pertama saat kamu bertemu orang Taiwan mana pun: nama, asal, dan apa yang kamu suka.', 'These are your first 30 seconds with anyone in Taiwan: name, origin and what you like.'],
    trap: ['Jangan bilang 她是可愛. Sifat tidak memakai 是; pakai 很: 她很可愛 (tā hěn kě ài).', 'Do not say 她是可愛. Adjectives take 很, not 是: 她很可愛.'],
    tw: [['加個 LINE 吧！', 'jiā ge LINE ba', 'Tukeran LINE yuk!', 'Let’s add each other on LINE!', 0, 'Kalimat wajib setelah berkenalan. Hampir semua orang Taiwan memakai LINE, bukan WhatsApp.', 'The standard next line after introductions; nearly everyone in Taiwan uses LINE.'],
      ['我是 i 人。', 'wǒ shì i rén', 'Aku orangnya introvert.', 'I’m an introvert.', 1, 'Dari tes MBTI: i 人 = introvert, e 人 = ekstrovert. Masih jadi obrolan pembuka anak muda.', 'From MBTI: i 人 = introvert, e 人 = extrovert; a common icebreaker.'],
      ['珍奶', 'zhēn nǎi', 'bubble tea (singkatan 珍珠奶茶)', 'bubble tea (short for 珍珠奶茶)', 1, 'Di kasir orang jarang menyebut lengkap. 我要一杯珍奶 sudah cukup.', 'People rarely say the full name when ordering.']] },
  2: { hook: ['Setelah bab ini kamu bisa janjian: jam berapa, tanggal berapa, punya waktu atau tidak.', 'After this you can make plans: what time, what date, free or not.'],
    trap: ['Waktu disebut SEBELUM kata kerja: 我八點去學校, bukan 我去學校八點.', 'Time goes BEFORE the verb: 我八點去學校, not 我去學校八點.'],
    tw: [['早八', 'zǎo bā', 'kelas jam 8 pagi', '8 a.m. class', 1, 'Keluhan khas mahasiswa Taiwan: 我明天有早八 (wǒ míng tiān yǒu zǎo bā) = besok aku ada kelas jam 8.', 'A classic student complaint: 我明天有早八.'],
      ['你有吃早餐嗎？', 'nǐ yǒu chī zǎo cān ma', 'Kamu sudah sarapan?', 'Did you have breakfast?', 1, 'Khas Taiwan: 有 + kata kerja untuk menanyakan yang sudah dilakukan. Di buku bentuknya 你吃早餐了嗎？', 'Taiwan style: 有 + verb for something done. The textbook form is 你吃早餐了嗎？'],
      ['速閃', 'sù shǎn', 'cabut duluan, cepat-cepat pergi', 'to dash off', 2, 'Singkatan 快速閃人 di chat: 我先速閃.', 'Chat shorthand for 快速閃人.']] },
  3: { hook: ['Kata bantu bilangan (個, 本, 件 …) mulai di sini. Kuasai sekarang dan semua belanja jadi mudah.', 'Measure words start here. Master them now and all shopping gets easier.'],
    trap: ['Angka tidak boleh langsung menempel ke benda: 兩本書, bukan 二書. Untuk jumlah dua pakai 兩, bukan 二.', 'A number cannot touch the noun: 兩本書, not 二書. Use 兩 for “two of something”.'],
    tw: [['生快！', 'shēng kuài', 'HBD! (singkatan 生日快樂)', 'HBD! (short for 生日快樂)', 1, 'Untuk chat ke teman. Ke guru atau orang tua tetap tulis lengkap 生日快樂.', 'For chatting with friends. Write 生日快樂 in full to teachers or elders.'],
      ['壽星', 'shòu xīng', 'orang yang sedang ulang tahun', 'the birthday person', 0, 'Banyak restoran memberi 壽星優惠, diskon untuk yang berulang tahun.', 'Many restaurants offer 壽星優惠, a birthday discount.'],
      ['各各', 'gè gè', 'bayar masing-masing', 'split the bill', 2, 'Singkatan 各付各的 di kalangan anak muda. Versi netralnya 各付各的 (gè fù gè de).', 'Young people’s short form of 各付各的.']] },
  4: { hook: ['Bab paling sering kamu pakai di Taiwan: memesan minuman dan mengerti harganya.', 'The chapter you will use most in Taiwan: ordering drinks and understanding prices.'],
    trap: ['還是 hanya untuk bertanya. “Aku minum teh atau kopi (sama saja)” memakai 或是, bukan 還是.', '還是 is only for questions. In statements use 或是.'],
    tw: [['微糖少冰', 'wéi táng shǎo bīng', 'gula sedikit, es sedikit', 'light sugar, less ice', 0, 'Kasir pasti bertanya 甜度冰塊？ (tián dù bīng kuài). Jawab dengan ini. Di Taiwan 微 dibaca wéi, nada 2.', 'The cashier will ask 甜度冰塊？. In Taiwan 微 is read wéi, tone 2.'],
      ['手搖飲', 'shǒu yáo yǐn', 'minuman racikan kedai (boba dan sejenisnya)', 'hand-shaken drinks', 0, 'Istilah umum untuk semua minuman kedai seperti teh susu.', 'The general word for tea-shop drinks.'],
      ['有載具嗎？', 'yǒu zài jù ma', 'Ada kode struk elektronik?', 'Do you have an e-receipt barcode?', 0, 'Selalu ditanya di minimarket. 載具 adalah barcode struk di HP. Kalau tidak punya, jawab 沒有 (méi yǒu).', 'Always asked at convenience stores: the e-receipt barcode on your phone.']] },
  5: { hook: ['Bertanya “di mana” dan menjelaskan letak barang: penyelamat waktu dompet hilang.', 'Asking “where” and describing location: a lifesaver when your wallet is missing.'],
    trap: ['Letak ditaruh setelah bendanya: 桌子上 = di atas meja. Kata 上 ada di belakang, bukan di depan.', 'Position words follow the noun: 桌子上 = on the table.'],
    tw: [['傻眼', 'shǎ yǎn', 'bengong, nggak habis pikir', 'speechless, dumbfounded', 1, 'Reaksi sehari-hari saat kejadian konyol: 我的錢包不見了，傻眼！', 'An everyday reaction to something absurd.'],
      ['不見了', 'bú jiàn le', 'hilang, nggak ada', 'gone, missing', 0, 'Lebih alami daripada kata kamus untuk “hilang”: 我的手機不見了.', 'More natural than the dictionary word for “lost”.'],
      ['我用 LINE Pay。', 'wǒ yòng LINE Pay', 'Aku bayar pakai LINE Pay.', 'I’ll use LINE Pay.', 0, 'Pembayaran lewat HP (行動支付, xíng dòng zhī fù) umum di toko dan pasar malam.', 'Mobile payment (行動支付) is common in shops and night markets.']] },
  6: { hook: ['Mengajak orang dan bercerita kamu bisa apa. Di sini 得 pertama kali muncul, kunci untuk terdengar fasih.', 'Inviting people and saying what you can do. 得 first appears here, a key to sounding fluent.'],
    trap: ['Kalau ada objek, kata kerjanya diulang: 他打網球打得很好, bukan 他打網球很好.', 'With an object, repeat the verb: 他打網球打得很好.'],
    tw: [['揪我！', 'jiū wǒ', 'Ajak aku dong!', 'Count me in / invite me!', 1, '揪 = mengajak rame-rame. 揪團 (jiū tuán) = mengumpulkan rombongan.', '揪 = to round people up. 揪團 = to gather a group.'],
      ['包的', 'bāo de', 'pasti, dijamin beres', 'guaranteed, for sure', 2, 'Jawaban anak muda untuk “kamu bisa?”: 包的！', 'A young person’s answer to “can you?”.'],
      ['運動中心', 'yùn dòng zhōng xīn', 'pusat olahraga kota', 'city sports centre', 0, 'Tiap kota punya, murah, ada kolam renang dan lapangan bulu tangkis.', 'Every city has one: cheap, with a pool and courts.']] },
  7: { hook: ['Naik kendaraan dan menjelaskan cara pergi. Langsung terpakai besok pagi.', 'Getting around and explaining how you go. Useful tomorrow morning.'],
    trap: ['Cara pergi ditaruh sebelum 去: 我坐捷運去, bukan 我去坐捷運 (itu berarti “pergi untuk naik MRT”).', 'How you travel goes before 去: 我坐捷運去.'],
    tw: [['悠遊卡', 'yōu yóu kǎ', 'kartu EasyCard', 'EasyCard', 0, 'Untuk MRT, bus, YouBike, dan minimarket. Mengisi saldonya disebut 加值 (jiā zhí).', 'For MRT, buses, YouBike and convenience stores; topping up is 加值.'],
      ['你很機車欸！', 'nǐ hěn jī chē ê', 'Kamu nyebelin deh!', 'You’re so annoying!', 2, '機車 = motor, tapi sebagai sifat artinya “rewel, nyebelin”. Hanya untuk teman dekat.', '機車 = scooter, but as an adjective “annoying”. Close friends only.'],
      ['騎 YouBike', 'qí YouBike', 'naik sepeda sewaan', 'ride a YouBike', 0, '騎 untuk kendaraan yang ditunggangi (motor, sepeda), 坐 untuk yang diduduki sebagai penumpang.', '騎 for things you straddle, 坐 for riding as a passenger.']] },
  8: { hook: ['Memuji, membandingkan, dan mencoba barang di toko tanpa harus menunjuk-nunjuk.', 'Complimenting, comparing and trying things on without pointing.'],
    trap: ['好 + kata kerja jadi sifat: 好看, 好吃. Kebalikannya 難看, 難吃, bukan 不好的看.', '好 + verb makes an adjective: 好看, 好吃. The opposite is 難看, 難吃.'],
    tw: [['有夠好看！', 'yǒu gòu hǎo kàn', 'Bagus banget!', 'It looks so good!', 1, '有夠 + sifat adalah “banget” khas Taiwan, pengaruh bahasa Taiwan (台語).', '有夠 + adjective is a very Taiwanese “so …”.'],
      ['可以試穿嗎？', 'kě yǐ shì chuān ma', 'Boleh dicoba?', 'May I try it on?', 0, 'Kalimat penyelamat di toko baju. Ruang gantinya 試衣間 (shì yī jiān).', 'Essential in clothing shops. The fitting room is 試衣間.'],
      ['很有觸', 'hěn yǒu chù', 'kena banget, setuju parah', 'so true, it hits', 2, 'Plesetan bunyi “true”, tren 2026 di Threads. Untuk hal yang bikin kamu setuju atau tersentuh.', 'A pun on English “true”, trending in 2026 on Threads.']] },
  9: { hook: ['Bercerita tentang kelas dan kegiatan yang sedang berlangsung, bahan obrolan harian di kampus.', 'Talking about class and what you are doing now: daily campus talk.'],
    trap: ['在 punya dua tugas: 在 + tempat (di) dan 在 + kata kerja (sedang). Lihat kata sesudahnya untuk membedakan.', '在 has two jobs: 在 + place (at) and 在 + verb (doing). Look at the next word.'],
    tw: [['卡關', 'kǎ guān', 'mentok, nggak bisa lanjut', 'stuck', 1, 'Dari game, kini untuk tugas dan belajar: 我的報告卡關了.', 'From games, now for homework too: 我的報告卡關了.'],
      ['期中考', 'qí zhōng kǎo', 'ujian tengah semester', 'midterm exam', 0, 'Di Taiwan 期 dibaca qí (nada 2). Ujian akhir = 期末考 (qí mò kǎo).', 'In Taiwan 期 is read qí. Finals are 期末考.'],
      ['我先睡，晚安。', 'wǒ xiān shuì wǎn ān', 'Aku tidur duluan ya, met malam.', 'I’m off to bed, good night.', 0, 'Penutup chat paling umum; contoh nyata pola 先.', 'The most common way to end a chat; a real-life 先.']] },
  10: { hook: ['Menjelaskan sakit dan mengerti dokter. Semoga jarang terpakai, tapi penting sekali.', 'Explaining symptoms and understanding a doctor.'],
    trap: ['多 dan 少 ditaruh SEBELUM kata kerja: 多喝水 = banyak minum, bukan 喝水多.', '多 and 少 go BEFORE the verb: 多喝水, not 喝水多.'],
    tw: [['健保卡', 'jiàn bǎo kǎ', 'kartu asuransi kesehatan nasional', 'National Health Insurance card', 0, 'Resepsionis klinik selalu meminta ini. Kalau tidak punya, bilang 我沒有健保卡.', 'Clinics always ask for it.'],
      ['我要掛號。', 'wǒ yào guà hào', 'Saya mau daftar periksa.', 'I’d like to register to see a doctor.', 0, 'Kalimat pertama di klinik mana pun.', 'The first sentence at any clinic.'],
      ['很躁', 'hěn zào', 'kesal, nggak sabaran', 'irritated', 2, 'Tren anak muda untuk perasaan jengkel; bukan istilah medis.', 'Young slang for feeling irritated; not a medical term.']] },
  11: { hook: ['Bercerita tentang masa lalu: bertemu di mana, kapan, dan bagaimana. Di sini 了 dan 是…的 dibedakan.', 'Telling the past: where, when, how. 了 and 是…的 are told apart here.'],
    trap: ['沒 dan 了 tidak dipakai bersama: 我沒去, bukan 我沒去了.', '沒 and 了 do not go together: 我沒去, not 我沒去了.'],
    tw: [['暈船', 'yùn chuán', 'baper, jatuh hati sepihak', 'falling for someone too hard', 2, 'Arti aslinya mabuk laut. 你暈船了吧？ = kamu baper ya?', 'Literally seasick. 你暈船了吧？ = you’ve caught feelings, right?'],
      ['已讀不回', 'yǐ dú bù huí', 'cuma di-read, tidak dibalas', 'left on read', 1, 'Dari tulisan 已讀 di LINE: 他對我已讀不回.', 'From LINE’s 已讀 mark: 他對我已讀不回.'],
      ['曖昧', 'ài mèi', 'dekat tapi belum jadian (HTS)', 'more than friends, not yet dating', 1, '他們在曖昧 = mereka lagi dekat.', '他們在曖昧 = they’re in that in-between stage.']] },
  12: { hook: ['Pengalaman, rencana, dan pekerjaan. Bahan wawancara kerja paruh waktu.', 'Experience, plans and jobs: material for a part-time interview.'],
    trap: ['以前/以後 ditaruh di belakang kejadian: 畢業以後 = setelah lulus, bukan 以後畢業.', '以前/以後 follow the event: 畢業以後 = after graduating.'],
    tw: [['打工', 'dǎ gōng', 'kerja paruh waktu', 'part-time work', 0, 'Mahasiswa asing perlu izin kerja (工作證, gōng zuò zhèng) sebelum mulai.', 'International students need a work permit (工作證) first.'],
      ['社畜', 'shè chù', 'budak korporat (bercanda)', 'corporate slave (jokingly)', 2, 'Serapan dari Jepang; dipakai untuk menertawakan diri sendiri.', 'From Japanese; self-mocking.'],
      ['初級大人', 'chū jí dà rén', 'orang dewasa “level pemula”', 'beginner-level adult', 2, 'Tren 2026: sudah kerja tapi masih bingung urusan orang dewasa.', '2026 trend: working, but still new to adulthood.']] },
  13: { hook: ['Internet, arah jalan, dan berapa lama. Semua yang kamu lakukan dengan HP setiap hari.', 'Internet, directions and durations: what you do on your phone daily.'],
    trap: ['Lama waktu ditaruh SETELAH kata kerja: 我看了兩個小時, sedangkan jam berapa ditaruh sebelumnya.', 'Duration goes AFTER the verb; clock time goes before it.'],
    tw: [['脆', 'cuì', 'Threads (aplikasi)', 'Threads (the app)', 1, 'Plesetan bunyi Threads. 你有玩脆嗎？ = kamu main Threads?', 'A sound pun on Threads: 你有玩脆嗎？'],
      ['限動', 'xiàn dòng', 'Instagram Story', 'Instagram Story', 1, 'Singkatan 限時動態 (xiàn shí dòng tài).', 'Short for 限時動態.'],
      ['留友看', 'liú yǒu kàn', '“tag teman biar lihat”', '“saving this for my friends”', 2, 'Komentar populer 2026 di bawah video lucu.', 'A popular 2026 comment under funny videos.']] },
  14: { hook: ['Malam tahun baru dan membandingkan. Pas sekali: 跨年 sebentar lagi!', 'New Year’s Eve and comparing things.'],
    trap: ['Dalam kalimat 比 jangan pakai 很: 今天比昨天冷, bukan 今天比昨天很冷.', 'No 很 in 比 sentences: 今天比昨天冷.'],
    tw: [['跨年去哪？', 'kuà nián qù nǎ', 'Tahun baruan ke mana?', 'Where are you going for New Year’s Eve?', 1, 'Pertanyaan wajib tiap Desember. Pilihan klasik: kembang api Taipei 101.', 'Everyone asks this in December; the classic answer is Taipei 101.'],
      ['倒數', 'dào shǔ', 'hitung mundur', 'countdown', 0, '五、四、三、二、一，新年快樂！', '五、四、三、二、一，新年快樂！'],
      ['人擠人', 'rén jǐ rén', 'penuh sesak, berdesakan', 'packed with people', 0, '捷運站人擠人 = stasiun MRT penuh sesak.', '捷運站人擠人 = the MRT station is packed.']] },
  15: { hook: ['Shio adalah cara halus orang Taiwan menebak umurmu. Bab terakhir buku ini!', 'The zodiac is a polite way to guess your age. The last chapter!'],
    trap: ['Urutannya A 跟 B 一樣 + sifat: 他跟我一樣高, bukan 他一樣高跟我.', 'The order is A 跟 B 一樣 + adjective: 他跟我一樣高.'],
    tw: [['你屬什麼？', 'nǐ shǔ shén me', 'Shio kamu apa?', 'What’s your zodiac sign?', 0, 'Jawab dengan 我屬 + hewan, tanpa 是: 我屬猴 (wǒ shǔ hóu).', 'Answer 我屬 + animal, no 是.'],
      ['犯太歲', 'fàn tài suì', 'tahun kurang mujur menurut shio', 'an unlucky zodiac year', 0, 'Orang pergi ke kuil untuk 安太歲 (ān tài suì) saat Imlek.', 'People visit a temple for 安太歲 at Lunar New Year.'],
      ['水逆', 'shuǐ nì', 'lagi sial terus', 'a run of bad luck', 1, 'Dari “Merkurius retrograde”: 我最近水逆.', 'From “Mercury retrograde”: 我最近水逆.']] }
};

/* pasangan yang paling sering tertukar: [kata-kata, inti beda id, en, contoh…[hanzi, pinyin, id, en]] */
const HC_VS = [
  [['不', '沒'], '不 = tidak (kebiasaan, kemauan, sifat). 沒 = tidak punya, atau tidak terjadi. Cara cepat: kalau maksudnya “tidak mau / biasanya tidak”, pakai 不. Kalau maksudnya “tadi tidak”, pakai 沒. Kata 有 hanya disangkal dengan 沒.', '不 = habit, will, quality. 沒 = not have, or did not happen. 有 is only negated with 沒.', ['我不喝咖啡。', 'wǒ bù hē kā fēi', 'Aku tidak minum kopi (memang tidak biasa).', 'I don’t drink coffee (habit).'], ['我今天沒喝咖啡。', 'wǒ jīn tiān méi hē kā fēi', 'Hari ini aku tidak minum kopi (belum terjadi).', 'I didn’t drink coffee today.']],
  [['二', '兩'], '二 untuk nomor, urutan, dan digit (二月, 第二, 十二). 兩 untuk jumlah benda, dan selalu diikuti kata bantu bilangan (兩個, 兩本).', '二 for numbers and order; 兩 for a quantity, followed by a measure word.', ['我有兩個妹妹。', 'wǒ yǒu liǎng ge mèi mei', 'Aku punya dua adik perempuan.', 'I have two younger sisters.'], ['今天二月二號。', 'jīn tiān èr yuè èr hào', 'Hari ini tanggal 2 Februari.', 'Today is February 2.']],
  [['會', '能', '可以'], '會 = bisa karena pernah belajar, atau “akan”. 能 = sanggup karena keadaan memungkinkan. 可以 = boleh, atau saran. Contoh: 我會開車 (punya keahlian), 我今天不能開車 (habis minum obat), 這裡可以停車嗎？ (izin).', '會 = learned skill or “will”; 能 = circumstances allow; 可以 = permission or suggestion.', ['我會游泳。', 'wǒ huì yóu yǒng', 'Aku bisa berenang (sudah belajar).', 'I can swim (learned).'], ['我感冒了，今天不能游泳。', 'wǒ gǎn mào le jīn tiān bù néng yóu yǒng', 'Aku flu, hari ini tidak bisa berenang.', 'I have a cold, so I can’t swim today.'], ['這裡可以游泳嗎？', 'zhè lǐ kě yǐ yóu yǒng ma', 'Di sini boleh berenang?', 'May I swim here?']],
  [['想', '要'], '想 = ingin, masih rencana dan terdengar lebih lembut. 要 = mau, sudah diputuskan. Bentuk negatifnya beda: 不想 = tidak ingin, 不要 = jangan / tidak mau.', '想 = would like (softer); 要 = want / going to. 不想 = don’t feel like, 不要 = don’t / don’t want.', ['我想去日本。', 'wǒ xiǎng qù Rì běn', 'Aku ingin ke Jepang.', 'I’d like to go to Japan.'], ['我明天要去日本。', 'wǒ míng tiān yào qù Rì běn', 'Besok aku ke Jepang (sudah pasti).', 'I’m going to Japan tomorrow.']],
  [['的', '得'], 'Bunyinya sama-sama “de”. 的 ditaruh SEBELUM benda (我的書). 得 ditaruh SETELAH kata kerja untuk menilai caranya (跑得很快).', 'Both sound “de”. 的 goes before a noun; 得 goes after a verb to judge how it is done.', ['這是我的書。', 'zhè shì wǒ de shū', 'Ini bukuku.', 'This is my book.'], ['她說得很好。', 'tā shuō de hěn hǎo', 'Dia bicaranya bagus.', 'She speaks very well.']],
  [['了', '過'], '了 = aksinya selesai atau keadaannya berubah. 過 = pernah mengalami, entah kapan. 我去了日本 = aku (sudah) pergi ke Jepang. 我去過日本 = aku pernah ke Jepang.', '了 = completed or changed; 過 = have ever done.', ['我昨天去了夜市。', 'wǒ zuó tiān qù le yè shì', 'Kemarin aku pergi ke pasar malam.', 'I went to the night market yesterday.'], ['我去過夜市。', 'wǒ qù guò yè shì', 'Aku pernah ke pasar malam.', 'I have been to a night market.']],
  [['還是', '或是'], 'Dua-duanya “atau”. 還是 hanya untuk PERTANYAAN pilihan. 或是 untuk kalimat biasa.', 'Both mean “or”. 還是 is only for choice questions; 或是 is for statements.', ['你要咖啡還是茶？', 'nǐ yào kā fēi hái shì chá', 'Kamu mau kopi atau teh?', 'Coffee or tea?'], ['咖啡或是茶都可以。', 'kā fēi huò shì chá dōu kě yǐ', 'Kopi atau teh, dua-duanya boleh.', 'Coffee or tea, either is fine.']],
  [['在', '有'], '在 menjawab “bendanya DI MANA” (benda yang sudah diketahui di depan). 有 menjawab “di situ ADA APA” (tempatnya di depan).', '在 tells where a known thing is; 有 tells what exists in a place.', ['我的手機在桌子上。', 'wǒ de shǒu jī zài zhuō zi shàng', 'HP-ku ada di atas meja.', 'My phone is on the table.'], ['桌子上有一支手機。', 'zhuō zi shàng yǒu yì zhī shǒu jī', 'Di atas meja ada sebuah HP.', 'There is a phone on the table.']],
  [['再', '又'], 'Dua-duanya “lagi”. 再 untuk yang BELUM terjadi (nanti lagi). 又 untuk yang SUDAH terulang.', 'Both mean “again”. 再 = again in the future; 又 = again, already happened.', ['請再說一次。', 'qǐng zài shuō yí cì', 'Tolong katakan sekali lagi.', 'Please say it again.'], ['他又遲到了。', 'tā yòu chí dào le', 'Dia terlambat lagi.', 'He is late again.']],
  [['就', '才'], '就 = lebih cepat atau lebih awal dari dugaan. 才 = lebih lambat atau baru saja. Setelah 就 biasanya ada 了, setelah 才 tidak.', '就 = sooner than expected (with 了); 才 = later than expected (no 了).', ['他六點就起床了。', 'tā liù diǎn jiù qǐ chuáng le', 'Jam enam dia sudah bangun.', 'He was up by six.'], ['他十點才起床。', 'tā shí diǎn cái qǐ chuáng', 'Jam sepuluh dia baru bangun.', 'He didn’t get up until ten.']],
  [['嗎', '呢'], '嗎 mengubah kalimat jadi pertanyaan iya/tidak. 呢 melempar balik pertanyaan yang sama (“kalau kamu?”).', '嗎 makes a yes/no question; 呢 bounces the question back.', ['你喜歡喝茶嗎？', 'nǐ xǐ huān hē chá ma', 'Kamu suka minum teh?', 'Do you like tea?'], ['我喜歡，你呢？', 'wǒ xǐ huān nǐ ne', 'Aku suka, kalau kamu?', 'I do, and you?']],
  [['幾', '多少'], '幾 untuk jumlah kecil (kira-kira di bawah 10) dan wajib diikuti kata bantu bilangan. 多少 untuk jumlah besar atau harga, tanpa kata bantu juga boleh.', '幾 for small numbers, needs a measure word; 多少 for large numbers or prices.', ['你有幾本書？', 'nǐ yǒu jǐ běn shū', 'Kamu punya berapa buku?', 'How many books do you have?'], ['這個多少錢？', 'zhè ge duō shǎo qián', 'Ini berapa harganya?', 'How much is this?']],
  [['一點', '有一點'], '有一點 + sifat = “agak …”, biasanya keluhan. Sifat + 一點 = “lebih … sedikit”, untuk meminta.', '有一點 + adjective = “a bit …” (often a complaint); adjective + 一點 = “a little more …” (a request).', ['這件衣服有一點貴。', 'zhè jiàn yī fú yǒu yì diǎn guì', 'Baju ini agak mahal.', 'This is a bit expensive.'], ['可以便宜一點嗎？', 'kě yǐ pián yí yì diǎn ma', 'Bisa lebih murah sedikit?', 'Could it be a little cheaper?']],
  [['很', '是'], 'Dengan kata sifat pakai 很 (她很可愛). Dengan kata benda pakai 是 (她是學生). 是 + sifat adalah kesalahan paling umum penutur Indonesia.', 'Adjectives take 很; nouns take 是. 是 + adjective is the classic mistake.', ['她很可愛。', 'tā hěn kě ài', 'Dia imut.', 'She is cute.'], ['她是學生。', 'tā shì xué shēng', 'Dia pelajar.', 'She is a student.']],
  [['坐', '騎'], '坐 = naik sebagai penumpang atau duduk di dalam (bus, MRT, mobil). 騎 = naik yang ditunggangi (motor, sepeda).', '坐 = ride as a passenger; 騎 = ride something you straddle.', ['我坐公車去學校。', 'wǒ zuò gōng chē qù xué xiào', 'Aku ke sekolah naik bus.', 'I go to school by bus.'], ['我騎腳踏車去學校。', 'wǒ qí jiǎo tà chē qù xué xiào', 'Aku ke sekolah naik sepeda.', 'I go to school by bike.']]
];

/* pemeriksa kalimat murid: [regex atau fungsi(teks, token) → cocok, penjelasan id, en, perbaikan(teks) | null].
   token: { t: kata, p: jenis kata, wi }. Hanya kesalahan yang jelas; kalau ragu, tidak menuduh. */
const HC_NUM = '一二兩三四五六七八九十幾';
/* benda yang sering dihitung → kata bantu bilangan yang tepat */
const HC_MW = { 書: '本', 朋友: '個', 學生: '個', 老師: '位', 同學: '個', 妹妹: '個', 弟弟: '個', 哥哥: '個', 姐姐: '個', 姊姊: '個', 孩子: '個', 手機: '支', 衣服: '件', 蘋果: '個', 桌子: '張', 椅子: '張', 狗: '隻', 貓: '隻', 電腦: '台', 禮物: '個', 房間: '個', 蛋糕: '個', 褲子: '條', 裙子: '條', 鞋子: '雙', 電影: '部', 問題: '個', 照片: '張', 票: '張', 杯子: '個', 咖啡: '杯', 茶: '杯', 珍珠奶茶: '杯', 水: '杯', 腳踏車: '輛', 車: '輛' };
const HC_MWRE = new RegExp('(^|[^' + HC_NUM + '第零百千拜期週])([兩二三四五六七八九十幾])(' + Object.keys(HC_MW).sort((a, b) => b.length - a.length).join('|') + ')');
/* huruf sederhana yang paling sering diketik → tradisional (hanya yang padanannya satu) */
const HC_S2T = (() => { const m = {}; const z = '们們个個这這说說话話学學习習欢歡会會时時间間见見开開关關车車买買卖賣东東国國爱愛吗嗎妈媽师師认認识識谢謝请請问問题題听聽写寫读讀书書给給让讓从從过過还還进進远遠边邊里裡钟鐘钱錢银銀铁鐵饭飯馆館饮飲饿餓鱼魚鸡雞鸟鳥马馬龙龍岁歲号號样樣点點热熱电電脑腦视視机機场場员員业業为為么麼儿兒几幾难難对對动動办辦医醫院院药藥头頭发發长長张張风風气氣云雲阳陽阴陰红紅绿綠蓝藍黄黃颜顏衣衣裤褲双雙条條件件贵貴坏壞快快乐樂忆憶忙忙应應该該经經历歷现現实實觉覺总總结結婚婚离離飞飛运運网網络絡级級练練订訂计計划劃变變换換习習语語词詞汉漢传傳统統节節庆慶礼禮物物贺賀万萬亿億与與两兩单單复複杂雜简簡体體专專价價优優伤傷华華台臺湾灣厂廠厅廳图圖团團园園围圍块塊'; for (let i = 0; i + 1 < z.length; i += 2) if (z[i] !== z[i + 1]) m[z[i]] = z[i + 1]; delete m['台']; delete m['发']; delete m['里']; return m; })();
const HC_ERR = [
  [(s, k) => k.some((x, i) => x.t === '是' && k[i + 1] && (/^Vs/.test(k[i + 1].p) || (k[i + 1].t === '很' && k[i + 2] && /^Vs/.test(k[i + 2].p))) && !/^(這樣|那樣|一樣|怎麼樣|對|真的|假的|免費|現代|公平|正常|塞車)$/.test(k[i + 1].t) && !/^(的|[一-鿿])/.test((k[i + (k[i + 1].t === '很' ? 3 : 2)] || { t: '' }).t.replace(/^[了嗎吧呢啊]$/, ''))), 'Kata sifat tidak memakai 是. Ganti 是 dengan 很.', 'Adjectives do not take 是; use 很 instead.', s => s.replace(/是很?/, '很')],
  [/(^|[^十第百千萬零一二三四五六七八九月])二(個|本|杯|位|件|張|隻|枝|支|瓶|碗|塊錢|家|台|輛|雙|條|朵|次|天)/, 'Untuk jumlah dua benda pakai 兩, bukan 二.', 'For “two of something” use 兩, not 二.', s => s.replace(/(^|[^十第百千萬零一二三四五六七八九月])二(?=(個|本|杯|位|件|張|隻|枝|支|瓶|碗|塊錢|家|台|輛|雙|條|朵|次|天))/, '$1兩')],
  [/不有/, '有 hanya disangkal dengan 沒: 沒有.', '有 is only negated with 沒: 沒有.', s => s.replace('不有', '沒有')],
  [/比(?!較)[^，。？！]{1,8}(很(?![多少])|非常|真|太)[一-鿿]/, 'Dalam kalimat 比 jangan pakai 很/非常/真. Selisihnya ditaruh sesudah sifat: …多了 atau …一點.', 'No 很/非常/真 in a 比 sentence; put the degree after the adjective.', s => s.replace(/(比(?!較)[^，。？！]{1,8}?)(很|非常|真|太)/, '$1')],
  [s => /嗎[？?]?$/.test(s) && /(叫什麼|是什麼|是誰|哪國|哪裡|哪兒|怎麼|幾點|幾歲|多少錢|為什麼|什麼時候)/.test(s.replace(/[？?。！!]+$/, '').split(/[。？！?!，,]/).pop()) && !/(知道|記得|告訴|聽說|懂|了解|教)/.test(s), 'Sudah ada kata tanya, jadi 嗎 tidak perlu.', 'There is already a question word, so drop 嗎.', s => s.replace(/嗎(?=[？?]?$)/, '')],
  [/([一-鿿]{1,2})不\1[^，。]*嗎[？?]?$/, 'Bentuk V不V sudah pertanyaan, jadi 嗎 tidak perlu.', 'V不V is already a question, so drop 嗎.', s => s.replace(/嗎(?=[？?]?$)/, '')],
  [/[去吃喝看買學喜歡來]也[。！!]?$/, '也 ditaruh setelah subjek, sebelum kata kerja, tidak di akhir kalimat.', '也 goes after the subject, before the verb, never at the end.', s => s.replace(/^(我們|你們|他們|她們|我|你|妳|他|她)(.*)也([。！!]?)$/, '$1也$2$3')],
  [/(吃飯|工作|看書|上課|讀書|念書|運動|睡覺|打球|買東西|做功課|看電影|打工|上班|學中文|喝茶|喝咖啡)在[一-鿿]+[。！!]?$/, 'Tempat disebut SEBELUM kata kerja: 在 + tempat + kegiatan.', 'Place comes BEFORE the verb: 在 + place + activity.', s => s.replace(/(吃飯|工作|看書|上課|讀書|念書|運動|睡覺|打球|買東西|做功課|看電影|打工|上班|學中文|喝茶|喝咖啡)(在[一-鿿]+)([。！!]?)$/, '$2$1$3')],
  [s => /[^是到在等從約][去吃喝看買學校飯來家](今天|明天|昨天|後天|早上|晚上|下午|中午|(?:十[一二]?|[二兩三四五六七八九])點半?)[。！!]?$/.test(s), 'Waktu disebut SEBELUM kata kerja, biasanya tepat setelah subjek.', 'Time goes BEFORE the verb, usually right after the subject.', s => s.replace(/^(我們|你們|他們|她們|我|你|妳|他|她)(.*?)(今天|明天|昨天|後天|早上|晚上|下午|中午|(?:十[一二]?|[二兩三四五六七八九])點半?)([。！!]?)$/, '$1$3$2$4')],
  [/(說中文|說英文|打籃球|打網球|打球|唱歌|跳舞|做飯|寫字|跑步|游泳|開車|睡覺)得/, 'Kalau kata kerjanya punya objek, ulangi dulu kata kerjanya sebelum 得: 說中文說得…', 'When the verb has an object, repeat the verb before 得.', s => s.replace(/(說|打|唱|跳|做|寫|跑|游|開|睡)(中文|英文|籃球|網球|球|歌|舞|飯|字|步|泳|車|覺)得/, '$1$2$1得')],
  [(s, k) => /了[。！!]?$/.test(s) && /(昨天|上個|去年|剛才|前天)/.test(s) && !/[就再都也]/.test(s) && k.some((x, i) => (x.t === '沒' || x.t === '沒有') && k[i + 1] && /^(V|Vi|V-sep)$/.test(k[i + 1].p)), '沒 dan 了 tidak dipakai bersama untuk kejadian yang tidak terjadi. Buang 了.', '沒 and 了 do not go together for something that did not happen. Drop 了.', s => s.replace(/了(?=[。！!]?$)/, '')],
  [new RegExp('[' + HC_NUM + ']個?(朋友|同學|老師|學生|孩子|人)們'), 'Kalau sudah ada angka, 們 tidak dipakai.', 'With a number, 們 is not used.', s => s.replace(/(朋友|同學|老師|學生|孩子|人)們/, '$1')],
  [HC_MWRE, 'Di antara angka dan benda harus ada kata bantu bilangan. Tiap benda punya pasangannya sendiri.', 'A measure word is needed between number and noun, and each noun has its own.', s => s.replace(HC_MWRE, (_, a, b, c) => a + (b === '二' ? '兩' : b) + HC_MW[c] + c)],
  [(s, k) => { const n = k.length; return n > 1 && n <= 4 && !/[不別多少]/.test(s) && k[n - 2].t === '太' && /^Vs/.test(k[n - 1].p) && !/(不|別|不要)$/.test((k[n - 3] || { t: '' }).t) && !/[了？?]$/.test(s.replace(/[。！!]$/, '')); }, '太 + sifat biasanya ditutup 了: 太…了.', '太 + adjective normally closes with 了.', s => s.replace(/([。！!]?)$/, '了$1')]
];
