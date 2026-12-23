/* ========== V2.5 tema-a2 — kata resmi TOCFL sampai A2 yang tidak ada di buku, disusun jadi tema ==========
   Tiap tema: w = 'kata|contoh|id|en' (kata#indeks bila bacaannya ganda), p = nomor pola HC_AJX, r = bacaan, d = percakapan.
   q = [pertanyaan, jawaban benar, pengecoh, pengecoh, penjelasan id, penjelasan en]. Semua kalimat orisinal. */
const HC_TM = [];
HC_TM.push(
{ id: 1, zh: '基本字', t: ['Kata paling dasar', 'The most basic words'], h: ['Kata yang muncul hampir di setiap kalimat. Kita pastikan tidak ada yang bolong.', 'Words in almost every sentence. Let’s make sure none are missing.'], p: null, w: `
我|我是印尼人。|Aku orang Indonesia.|I am Indonesian.
你|你好嗎？|Apa kabar?|How are you?
他|他是我的老師。|Dia guruku.|He is my teacher.
我們|我們一起去吧！|Ayo kita pergi bareng!|Let’s go together!
你們|你們要喝什麼？|Kalian mau minum apa?|What would you all like to drink?
他們|他們都是學生。|Mereka semua murid.|They are all students.
人|這裡人很多。|Di sini orangnya banyak.|There are many people here.
是|這是我的書。|Ini bukuku.|This is my book.
不|我不喝咖啡。|Aku tidak minum kopi.|I don’t drink coffee.
沒有|我沒有車。|Aku tidak punya mobil.|I don’t have a car.
台灣|我住在台灣。|Aku tinggal di Taiwan.|I live in Taiwan.
時候|你什麼時候回家？|Kamu pulang kapan?|When are you going home?
公共汽車|他坐公共汽車上班。|Dia berangkat kerja naik bus.|He takes the bus to work.
一|我要一杯茶。|Aku mau secangkir teh.|I’d like a cup of tea.
二|今天是二月二號。|Hari ini tanggal 2 Februari.|Today is February 2nd.
三|我有三個朋友。|Aku punya tiga teman.|I have three friends.
四|現在四點。|Sekarang jam empat.|It’s four o’clock.
五|這個五塊錢。|Ini lima dolar.|This is five dollars.
六|今天星期六。|Hari ini Sabtu.|Today is Saturday.
七|一個星期有七天。|Seminggu ada tujuh hari.|A week has seven days.
八|我八點上課。|Aku masuk kelas jam delapan.|My class starts at eight.
九|他九點睡覺。|Dia tidur jam sembilan.|He goes to bed at nine.
十|這裡有十個人。|Di sini ada sepuluh orang.|There are ten people here.`,
  r: { zh: '你好！我是印尼人，現在住在台灣。我有三個朋友，他們都是學生。我們星期六一起吃飯。', id: 'Halo! Aku orang Indonesia, sekarang tinggal di Taiwan. Aku punya tiga teman, mereka semua mahasiswa. Hari Sabtu kami makan bareng.', en: 'Hi! I’m Indonesian and I live in Taiwan now. I have three friends, all students. We eat together on Saturday.', q: [['他有幾個朋友？', '三個', '六個', '十個', '“我有三個朋友”.', '“我有三個朋友”.'], ['他們什麼時候一起吃飯？', '星期六', '星期三', '每天', '“我們星期六一起吃飯”.', '“我們星期六一起吃飯”.']] },
  d: { l: ['A：你是台灣人嗎？|Kamu orang Taiwan?|Are you Taiwanese?', 'B：不是，我是印尼人。|Bukan, aku orang Indonesia.|No, I’m Indonesian.', 'A：你幾點上課？|Kamu masuk kelas jam berapa?|What time is your class?', 'B：我八點上課，坐公共汽車去。|Aku masuk jam delapan, naik bus.|At eight. I go by bus.'], q: [['他怎麼去上課？', '坐公共汽車', '開車', '走路', '“坐公共汽車去”.', '“坐公共汽車去”.']] } },
{ id: 2, zh: '家人', t: ['Keluarga besar', 'The whole family'], h: ['Di Mandarin, paman dan bibi punya sebutan berbeda tergantung dari pihak siapa.', 'Mandarin has different words for uncles and aunts on each side.'], p: null, w: `
爺爺|我爺爺八十歲了。|Kakekku sudah 80 tahun.|My grandpa is 80.
奶奶|奶奶做的菜很好吃。|Masakan nenek enak sekali.|Grandma’s cooking is delicious.
外公|外公每天早上去公園。|Kakek (dari ibu) tiap pagi ke taman.|Grandpa (mum’s side) goes to the park every morning.
外婆|我週末去看外婆。|Akhir pekan aku menjenguk nenek (dari ibu).|I visit my grandma (mum’s side) at weekends.
伯伯|伯伯是爸爸的哥哥。|Paman ini kakak laki-laki ayah.|Bóbo is dad’s older brother.
伯父|伯父，您好！|Halo, Om!|Hello, sir (a friend’s father)!
伯母|伯母請我們吃水果。|Tante menyuguhi kami buah.|My friend’s mum offered us fruit.
叔叔|叔叔在銀行工作。|Paman bekerja di bank.|My uncle works at a bank.
姑姑|姑姑是爸爸的妹妹。|Bibi ini adik perempuan ayah.|Gūgu is dad’s younger sister.
阿姨|阿姨，這個多少錢？|Bu, ini berapa?|Ma’am, how much is this?
孫子|他的孫子剛上小學。|Cucu laki-lakinya baru masuk SD.|His grandson just started primary school.
孫女|奶奶很愛她的孫女。|Nenek sayang sekali pada cucu perempuannya.|Grandma loves her granddaughter.
兄弟|他們兄弟長得很像。|Kakak beradik itu mirip sekali.|The brothers look alike.
家庭|他有一個快樂的家庭。|Dia punya keluarga yang bahagia.|He has a happy family.
先生|她先生是醫生。|Suaminya dokter.|Her husband is a doctor.
太太|這是我太太。|Ini istriku.|This is my wife.
小姐|小姐，請問洗手間在哪裡？|Mbak, permisi, toiletnya di mana?|Miss, where is the restroom?
男人|那個男人是誰？|Laki-laki itu siapa?|Who is that man?
女人|那個女人在等車。|Perempuan itu sedang menunggu bus.|That woman is waiting for the bus.
老人|請把位子讓給老人。|Tolong berikan kursi kepada lansia.|Please give your seat to the elderly.
老太太|那位老太太九十歲了。|Nenek itu sudah 90 tahun.|That old lady is 90.
小朋友|小朋友在外面玩。|Anak-anak main di luar.|The kids are playing outside.
年紀|他年紀很小，可是很聰明。|Usianya masih kecil, tapi pintar.|He is young but smart.
長大|我長大以後想當醫生。|Kalau besar nanti aku mau jadi dokter.|I want to be a doctor when I grow up.
照顧|媽媽生病了，我要照顧她。|Ibu sakit, aku harus merawatnya.|Mum is ill; I have to look after her.`,
  r: { zh: '我家有六個人：爺爺、奶奶、爸爸、媽媽、弟弟和我。爺爺年紀大了，奶奶每天照顧他。星期天姑姑和叔叔都會回來，我們一家人一起吃飯，非常熱鬧。', id: 'Keluargaku ada enam orang: kakek, nenek, ayah, ibu, adik laki-laki, dan aku. Kakek sudah tua, nenek merawatnya setiap hari. Hari Minggu bibi dan paman pulang, kami sekeluarga makan bersama, ramai sekali.', en: 'There are six of us: grandpa, grandma, dad, mum, my brother and me. Grandpa is old and grandma looks after him. On Sundays my aunt and uncle come and we all eat together.', q: [['誰照顧爺爺？', '奶奶', '姑姑', '媽媽', '“奶奶每天照顧他”, 他 = 爺爺.', '“奶奶每天照顧他”, 他 = 爺爺.'], ['星期天家裡怎麼樣？', '很熱鬧', '很安靜', '沒有人', '“我們一家人一起吃飯，非常熱鬧”.', '“我們一家人一起吃飯，非常熱鬧”.'], ['姑姑什麼時候回來？', '星期天', '每天', '星期六', '“星期天姑姑和叔叔都會回來”.', '“星期天姑姑和叔叔都會回來”.']] },
  d: { l: ['A：照片裡的老太太是誰？|Nenek di foto ini siapa?|Who is the old lady in the photo?', 'B：是我外婆，她今年八十五歲。|Nenekku dari ibu, tahun ini 85.|My grandma. She’s 85.', 'A：旁邊這個小朋友呢？|Kalau anak kecil di sebelahnya?|And the child next to her?', 'B：是我姐姐的兒子。|Anak laki-laki kakakku.|My sister’s son.'], q: [['小朋友是誰？', '姐姐的兒子', '外婆的兒子', '他的弟弟', '“是我姐姐的兒子”.', '“是我姐姐的兒子”.'], ['外婆幾歲？', '八十五歲', '八十歲', '五十八歲', '“她今年八十五歲”.', '“她今年八十五歲”.']] } },
{ id: 3, zh: '心情', t: ['Perasaan', 'Feelings'], h: ['Supaya kamu tidak cuma bisa bilang “senang” dan “capek”.', 'So you can say more than “happy” and “tired”.'], p: 13, w: `
笑|你笑什麼？|Kamu ketawa kenapa?|What are you laughing at?
哭|別哭了，沒事。|Jangan nangis lagi, tidak apa-apa.|Don’t cry, it’s fine.
生氣|他為什麼生氣了？|Kenapa dia marah?|Why is he angry?
難過|考試考不好，我很難過。|Nilai ujianku jelek, aku sedih.|I’m sad about my bad exam.
傷心|他的狗死了，他很傷心。|Anjingnya mati, dia sangat sedih.|His dog died and he is heartbroken.
害怕|我一個人在家會害怕。|Sendirian di rumah aku takut.|I get scared alone at home.
害羞|他很害羞，不敢說話。|Dia pemalu, tidak berani bicara.|He is shy and afraid to speak.
幸福|他們過得很幸福。|Mereka hidup bahagia.|They live happily.
煩|今天事情太多，好煩！|Hari ini urusan banyak banget, bikin kesal!|So much to do today, how annoying!
急|別急，慢慢來。|Jangan buru-buru, pelan-pelan saja.|Don’t rush, take your time.
可怕|那部電影好可怕。|Film itu seram sekali.|That movie is so scary.
無聊|這本書很無聊。|Buku ini membosankan.|This book is boring.
輕鬆|放假的時候我很輕鬆。|Waktu libur aku santai.|I’m relaxed on holiday.
心|他的心很好。|Hatinya baik.|He has a kind heart.
放心|你放心，我會小心。|Tenang saja, aku akan hati-hati.|Don’t worry, I’ll be careful.
關心|謝謝你的關心。|Terima kasih atas perhatianmu.|Thank you for your concern.
感覺|你感覺怎麼樣？|Kamu merasa bagaimana?|How do you feel?
精神|他今天精神很好。|Hari ini dia segar bersemangat.|He is in good spirits today.
相信|我相信你。|Aku percaya kamu.|I believe you.
願意|你願意幫我嗎？|Kamu bersedia bantu aku?|Are you willing to help me?
習慣|我已經習慣了。|Aku sudah terbiasa.|I’m used to it now.
開玩笑|我是開玩笑的，別生氣。|Aku cuma bercanda, jangan marah.|I was joking, don’t be mad.
可惜|你沒來，真可惜！|Sayang sekali kamu tidak datang!|What a pity you didn’t come!
還好|還好我有帶傘。|Untung aku bawa payung.|Luckily I brought an umbrella.
多麼|這裡的風景多麼美啊！|Betapa indahnya pemandangan di sini!|How beautiful the view is here!`,
  r: { zh: '小美今天很難過，因為她的手機不見了。她坐在教室裡哭，同學都來關心她。後來老師拿著一支手機走進來，問：「這是誰的？」小美看了以後馬上笑了。', id: 'Hari ini Xiaomei sedih karena ponselnya hilang. Dia duduk di kelas sambil menangis, teman-temannya datang menghibur. Lalu guru masuk membawa sebuah ponsel dan bertanya, “Ini punya siapa?” Begitu melihatnya, Xiaomei langsung tersenyum.', en: 'Xiaomei was sad because her phone was gone. She cried in the classroom and her classmates came to comfort her. Then the teacher walked in with a phone and asked, “Whose is this?” Xiaomei smiled at once.', q: [['小美為什麼難過？', '手機不見了', '考試考不好', '同學生氣了', '“因為她的手機不見了”.', '“因為她的手機不見了”.'], ['手機是誰拿來的？', '老師', '同學', '她自己', '“老師拿著一支手機走進來”.', '“老師拿著一支手機走進來”.'], ['最後小美怎麼了？', '她笑了', '她生氣了', '她回家了', '“小美看了以後馬上笑了”.', '“小美看了以後馬上笑了”.']] },
  d: { l: ['A：你怎麼了？看起來很累。|Kamu kenapa? Kelihatan capek.|What’s wrong? You look tired.', 'B：明天要考試，我很害怕。|Besok ujian, aku takut.|I have an exam tomorrow, I’m scared.', 'A：別急，我陪你念書。|Jangan panik, aku temani belajar.|Don’t panic, I’ll study with you.', 'B：太好了，謝謝你的關心。|Syukurlah, terima kasih perhatiannya.|Great, thank you for caring.'], q: [['他為什麼害怕？', '明天要考試', '一個人在家', '看了可怕的電影', '“明天要考試，我很害怕”.', '“明天要考試，我很害怕”.']] } },
{ id: 4, zh: '樣子', t: ['Sifat dan penampilan', 'Looks and character'], h: ['Untuk menceritakan seperti apa seseorang atau sesuatu.', 'To describe what someone or something is like.'], p: 12, w: `
美|這裡的山很美。|Gunung di sini indah.|The mountains here are beautiful.
美麗|花蓮是一個美麗的地方。|Hualien tempat yang indah.|Hualien is a beautiful place.
帥|你今天好帥！|Kamu ganteng banget hari ini!|You look handsome today!
笨|我不笨，只是忘了。|Aku tidak bodoh, cuma lupa.|I’m not stupid, I just forgot.
認真|他上課很認真。|Di kelas dia serius.|He is serious in class.
努力|只要努力，一定會進步。|Asal berusaha, pasti maju.|Work hard and you will improve.
用功|她很用功，每天念書。|Dia rajin, tiap hari belajar.|She studies hard every day.
棒|你做得真棒！|Kerjamu hebat!|You did a great job!
敢|我不敢吃臭豆腐。|Aku tidak berani makan tahu busuk.|I don’t dare eat stinky tofu.
客氣|別客氣，多吃一點。|Jangan sungkan, makan yang banyak.|Don’t be polite, eat more.
禮貌|那個孩子很有禮貌。|Anak itu sopan.|That child is polite.
樣子|他累的樣子很好笑。|Tampangnya waktu capek itu lucu.|He looks funny when he is tired.
像|她長得像媽媽。|Wajahnya mirip ibunya.|She looks like her mother.
好像|好像要下雨了。|Sepertinya mau hujan.|It looks like rain.
看起來|你看起來很高興。|Kamu kelihatan senang.|You look happy.
身高|你的身高是多少？|Tinggi badanmu berapa?|How tall are you?
低|這張桌子太低了。|Meja ini terlalu rendah.|This table is too low.
輕|這個包很輕。|Tas ini ringan.|This bag is light.
圓|今天的月亮很圓。|Bulan malam ini bulat.|The moon is round tonight.
一般|這家店的東西很一般。|Barang di toko ini biasa saja.|The things in this shop are ordinary.
正常|剛開始聽不懂很正常。|Awalnya tidak paham itu wajar.|It’s normal not to understand at first.
高級|這家飯店很高級。|Hotel ini mewah.|This hotel is high-class.
變|天氣變冷了。|Cuaca berubah dingin.|The weather has turned cold.
其實|其實我也不知道。|Sebenarnya aku juga tidak tahu.|Actually, I don’t know either.
雖然|雖然很累，可是很開心。|Meskipun capek, tapi senang.|Although tired, I’m happy.`,
  r: { zh: '我的室友叫大明。他很高，看起來有點可怕，其實他很客氣，也很有禮貌。他上課非常認真，雖然功課很多，他還是每天幫我練習中文。我覺得他真棒！', id: 'Teman sekamarku namanya Daming. Dia tinggi dan kelihatannya agak seram, sebenarnya dia ramah dan sopan. Di kelas dia sangat serius. Meskipun tugasnya banyak, dia tetap membantuku latihan Mandarin tiap hari. Menurutku dia hebat!', en: 'My roommate is Daming. He is tall and looks a bit scary, but he is actually polite. He is serious in class. Although he has a lot of homework, he helps me practise Chinese every day. I think he’s great!', q: [['大明其實怎麼樣？', '很客氣', '很可怕', '很笨', '“其實他很客氣”. Kata 其實 menunjukkan kenyataannya.', '“其實他很客氣”. 其實 introduces the truth.'], ['大明每天幫他做什麼？', '練習中文', '寫功課', '做飯', '“每天幫我練習中文”.', '“每天幫我練習中文”.']] },
  d: { l: ['A：你新買的帽子看起來很高級！|Topi barumu kelihatan mewah!|Your new hat looks fancy!', 'B：其實很便宜，才一百塊。|Sebenarnya murah, cuma seratus.|It was cheap, only a hundred.', 'A：真的嗎？你戴起來很帥。|Serius? Kamu ganteng pakai itu.|Really? You look handsome in it.', 'B：謝謝，你太客氣了。|Makasih, kamu bisa saja.|Thanks, you’re too kind.'], q: [['帽子怎麼樣？', '很便宜', '很貴', '太大了', '“其實很便宜，才一百塊”.', '“其實很便宜，才一百塊”.']] } },
{ id: 5, zh: '學校', t: ['Sekolah dan kampus', 'School and campus'], h: ['Kata yang kamu lihat dan dengar tiap hari di kampus.', 'Words you see and hear on campus every day.'], p: 11, w: `
小學|我弟弟上小學三年級。|Adikku kelas 3 SD.|My brother is in third grade.
國小|這附近有一所國小。|Di dekat sini ada SD.|There’s a primary school nearby.
中學|他在中學教英文。|Dia mengajar bahasa Inggris di sekolah menengah.|He teaches English at a secondary school.
高中|我高中的時候很愛打球。|Waktu SMA aku suka main bola.|I loved ball games in high school.
學院|他是工學院的學生。|Dia mahasiswa fakultas teknik.|He is a student of the engineering college.
大學生|我是大學生，今年一年級。|Aku mahasiswa, tahun ini tingkat satu.|I’m a first-year university student.
年級|你幾年級？|Kamu kelas berapa?|What year are you in?
開學|我們九月開學。|Kami mulai masuk bulan September.|Our term starts in September.
上學|他每天走路上學。|Tiap hari dia jalan kaki ke sekolah.|He walks to school every day.
教授|教授說的話我聽不懂。|Aku tidak paham omongan profesor.|I don’t understand the professor.
教書|我媽媽在小學教書。|Ibuku mengajar di SD.|My mum teaches at a primary school.
教育|教育很重要。|Pendidikan itu penting.|Education is important.
黑板|請看黑板。|Tolong lihat papan tulis.|Please look at the board.
題目|這個題目很難。|Soal ini sulit.|This question is hard.
題|考試有二十題。|Ujiannya ada dua puluh soal.|The exam has twenty questions.
答|這題我不會答。|Soal ini aku tidak bisa jawab.|I can’t answer this one.
答案|答案是三。|Jawabannya tiga.|The answer is three.
作文|我寫了一篇作文。|Aku menulis satu karangan.|I wrote an essay.
字典|我用手機查字典。|Aku cari di kamus lewat ponsel.|I look words up on my phone.
本子|請寫在本子上。|Tolong tulis di buku tulis.|Please write it in your notebook.
書包|我的書包很重。|Tas sekolahku berat.|My school bag is heavy.
尺|借我一把尺，好嗎？|Pinjam penggaris, boleh?|Can I borrow a ruler?
操場|他們在操場跑步。|Mereka lari di lapangan.|They are running on the field.
校園|我們的校園很大。|Kampus kami luas.|Our campus is big.
了解|我想多了解台灣。|Aku ingin lebih memahami Taiwan.|I want to understand Taiwan better.`,
  r: { zh: '我是大學一年級的學生。我們學校九月開學，校園很大，操場旁邊有很多樹。我最喜歡中文課，不過作文很難。為了寫得更好，我每天在本子上寫五個句子，不懂的字就查字典。', id: 'Aku mahasiswa tingkat satu. Kampus kami mulai bulan September, kampusnya luas, di samping lapangan ada banyak pohon. Aku paling suka kelas Mandarin, tapi mengarang itu sulit. Supaya tulisanku lebih baik, tiap hari aku menulis lima kalimat di buku, huruf yang tidak kupahami kucari di kamus.', en: 'I’m a first-year student. Our term starts in September; the campus is big with trees by the field. I like Chinese class best, but essays are hard. To write better I write five sentences a day and look up characters I don’t know.', q: [['操場旁邊有什麼？', '很多樹', '圖書館', '教室', '“操場旁邊有很多樹”.', '“操場旁邊有很多樹”.'], ['他覺得什麼很難？', '作文', '說話', '聽力', '“不過作文很難”.', '“不過作文很難”.'], ['不懂的字，他怎麼辦？', '查字典', '問教授', '不寫', '“不懂的字就查字典”.', '“不懂的字就查字典”.']] },
  d: { l: ['A：這次考試有幾題？|Ujian kali ini ada berapa soal?|How many questions are on this exam?', 'B：三十題。最後一題是作文。|Tiga puluh. Yang terakhir karangan.|Thirty. The last is an essay.', 'A：可以用字典嗎？|Boleh pakai kamus?|Can we use a dictionary?', 'B：不行，教授說不可以。|Tidak boleh, kata profesor.|No, the professor said no.'], q: [['最後一題是什麼？', '作文', '聽力', '看圖說話', '“最後一題是作文”.', '“最後一題是作文”.'], ['考試可以用字典嗎？', '不可以', '可以', '不知道', '“不行，教授說不可以”.', '“不行，教授說不可以”.']] } },
{ id: 6, zh: '學語言', t: ['Belajar bahasa', 'Learning a language'], h: ['Kata untuk bertanya soal bahasa dan menyampaikan pendapat di kelas.', 'Words for asking about language and sharing opinions in class.'], p: 9, w: `
母語|我的母語是印尼語。|Bahasa ibuku bahasa Indonesia.|My mother tongue is Indonesian.
英語|他的英語說得很好。|Bahasa Inggrisnya bagus.|His English is very good.
漢字|漢字很難寫，可是很有意思。|Hanzi susah ditulis, tapi menarik.|Characters are hard to write but interesting.
詞|這個詞是什麼意思？|Kata ini artinya apa?|What does this word mean?
句|請再說一句。|Tolong ucapkan satu kalimat lagi.|Please say one more sentence.
文法|中文的文法不太難。|Tata bahasa Mandarin tidak terlalu sulit.|Chinese grammar isn’t too hard.
念|這個字怎麼念？|Huruf ini dibaca bagaimana?|How do you read this character?
念書|我在圖書館念書。|Aku belajar di perpustakaan.|I study at the library.
意見|你有什麼意見？|Kamu punya pendapat apa?|What’s your opinion?
想法|這個想法很好。|Ide ini bagus.|That’s a good idea.
看法|每個人的看法不一樣。|Pandangan tiap orang berbeda.|Everyone sees it differently.
討論|我們一起討論這個問題。|Ayo bahas masalah ini bersama.|Let’s discuss this question together.
例子|老師，請給我一個例子。|Bu/Pak, tolong beri satu contoh.|Teacher, please give me an example.
例如|我喜歡運動，例如跑步、游泳。|Aku suka olahraga, misalnya lari dan renang.|I like sports, for example running and swimming.
比方|我打個比方，你就懂了。|Kuberi perumpamaan, kamu pasti paham.|Let me use an analogy and you’ll get it.
比方說|我愛吃水果，比方說西瓜。|Aku suka buah, misalnya semangka.|I love fruit, watermelon for instance.
方法|這個方法很有用。|Cara ini berguna.|This method is useful.
程度|你的中文程度很好。|Tingkat Mandarinmu bagus.|Your Chinese level is good.
知識|看書可以學到很多知識。|Membaca buku menambah banyak pengetahuan.|You gain knowledge from reading.
研究|他在研究台灣歷史。|Dia meneliti sejarah Taiwan.|He researches Taiwanese history.
文化|我對台灣文化有興趣。|Aku tertarik pada budaya Taiwan.|I’m interested in Taiwanese culture.
忘|別忘了帶書。|Jangan lupa bawa buku.|Don’t forget your book.
清楚|你說得很清楚。|Kamu menjelaskannya dengan jelas.|You explained it clearly.
錯|對不起，我寫錯了。|Maaf, aku salah tulis.|Sorry, I wrote it wrong.
遍|請再說一遍。|Tolong ulangi sekali lagi.|Please say it once more.`,
  r: { zh: '我的母語是印尼語，我學中文學了三個月。剛開始我覺得漢字很難，常常寫錯。後來我找到一個好方法：每天學五個詞，每個詞寫一句話，然後念三遍。現在我的中文越來越好，也越來越了解台灣文化了。', id: 'Bahasa ibuku bahasa Indonesia, aku sudah belajar Mandarin tiga bulan. Awalnya hanzi terasa sulit, sering salah tulis. Lalu aku menemukan cara bagus: tiap hari belajar lima kata, tiap kata dibuat satu kalimat, lalu dibaca tiga kali. Sekarang Mandarinku makin bagus dan aku makin paham budaya Taiwan.', en: 'My mother tongue is Indonesian and I’ve studied Chinese for three months. At first characters were hard and I made mistakes. Then I found a good method: five words a day, a sentence for each, read aloud three times. Now my Chinese keeps improving.', q: [['他每天學幾個詞？', '五個', '三個', '十個', '“每天學五個詞”. Angka 三 untuk berapa kali dibaca.', '“每天學五個詞”. 三 is how many times he reads.'], ['剛開始他覺得什麼很難？', '漢字', '文法', '說話', '“剛開始我覺得漢字很難”.', '“剛開始我覺得漢字很難”.'], ['現在他的中文怎麼樣？', '越來越好', '常常寫錯', '沒有進步', '“現在我的中文越來越好”.', '“現在我的中文越來越好”.']] },
  d: { l: ['A：老師，這個詞我不懂。|Bu, kata ini aku tidak paham.|Teacher, I don’t understand this word.', 'B：我給你一個例子，聽好了。|Kuberi contoh, dengarkan ya.|I’ll give you an example, listen.', 'A：對不起，可以再說一遍嗎？|Maaf, bisa diulang?|Sorry, could you say it again?', 'B：沒問題，我說慢一點。|Tidak masalah, aku pelankan.|Sure, I’ll speak more slowly.'], q: [['學生請老師做什麼？', '再說一遍', '寫在黑板上', '給他字典', '“可以再說一遍嗎？”.', '“可以再說一遍嗎？”.']] } }
);
