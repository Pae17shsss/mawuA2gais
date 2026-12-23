/* ========== V2.4 kosakata-pelengkap — kata A1–B1 yang setopik dengan tiap bab tapi tidak ada di daftar kata buku ==========
   kata|arti id|arti en|contoh|id|en. Pinyin dibuat otomatis (hcPyOf). */
const HC_PLUS = {
  1: `貴姓|marga Anda (sopan)|your surname (polite)|請問您貴姓？|Permisi, marga Anda siapa?|May I ask your surname?
學生|pelajar, mahasiswa|student|我是學生。|Aku mahasiswa.|I am a student.
老師|guru|teacher|她是我的中文老師。|Dia guru Mandarinku.|She is my Chinese teacher.
大學|universitas|university|我在大學學中文。|Aku belajar Mandarin di universitas.|I study Chinese at university.
室友|teman sekamar|roommate|他是我的室友。|Dia teman sekamarku.|He is my roommate.
外國人|orang asing|foreigner|這裡有很多外國人。|Di sini banyak orang asing.|There are many foreigners here.
菲律賓|Filipina|the Philippines|她是菲律賓人。|Dia orang Filipina.|She is from the Philippines.
女朋友|pacar perempuan|girlfriend|她是我的女朋友。|Dia pacarku.|She is my girlfriend.
第一次|pertama kali|the first time|我第一次來臺灣。|Ini pertama kalinya aku ke Taiwan.|It is my first time in Taiwan.
請多指教|mohon bimbingannya|nice to work with you|我叫宜文，請多指教。|Namaku Yiwen, mohon bimbingannya.|I am Yiwen, pleased to meet you.`,
  2: `鬧鐘|jam weker, alarm|alarm clock|我的鬧鐘壞了。|Alarmku rusak.|My alarm clock is broken.
刷牙|sikat gigi|to brush teeth|睡覺以前要刷牙。|Sebelum tidur harus sikat gigi.|Brush your teeth before bed.
洗澡|mandi|to take a shower|我晚上十點洗澡。|Aku mandi jam sepuluh malam.|I shower at 10 p.m.
出門|keluar rumah|to leave home|我早上七點出門。|Aku berangkat jam tujuh pagi.|I leave home at 7 a.m.
放學|pulang sekolah|school is out|他下午四點放學。|Dia pulang sekolah jam empat sore.|He gets out of school at 4.
打工|kerja paruh waktu|part-time work|我週末要打工。|Akhir pekan aku kerja paruh waktu.|I work part-time on weekends.
熬夜|begadang|to stay up late|我昨天熬夜寫功課。|Kemarin aku begadang mengerjakan PR.|I stayed up late doing homework.
假日|hari libur|day off|假日我常常在家睡覺。|Hari libur aku sering tidur di rumah.|On days off I often sleep at home.
月底|akhir bulan|end of the month|月底我沒有錢了。|Akhir bulan uangku habis.|I am out of money by month-end.
剛好|pas, kebetulan|exactly, just right|現在剛好十二點。|Sekarang pas jam dua belas.|It is exactly twelve.`,
  3: `便利商店|minimarket|convenience store|我去便利商店買水。|Aku ke minimarket beli air.|I go to the convenience store for water.
打折|diskon|on sale|這件衣服今天打折。|Baju ini hari ini diskon.|This is on sale today.
結帳|bayar di kasir|to check out|我要結帳，謝謝。|Aku mau bayar, terima kasih.|I would like to pay, thanks.
發票|struk resmi|receipt|請給我發票。|Tolong beri aku struknya.|Please give me the receipt.
袋子|kantong, tas belanja|bag|你需要袋子嗎？|Perlu kantong?|Do you need a bag?
現金|uang tunai|cash|我沒有現金。|Aku tidak punya uang tunai.|I have no cash.
刷卡|bayar pakai kartu|to pay by card|這裡可以刷卡嗎？|Di sini bisa bayar pakai kartu?|Can I pay by card here?
包裝|bungkus, kemasan|to wrap|可以幫我包裝嗎？|Bisa tolong dibungkus?|Could you wrap it for me?
適合|cocok|to suit|紅色很適合你。|Merah cocok untukmu.|Red suits you.
驚喜|kejutan|a surprise|我想給他一個驚喜。|Aku mau memberinya kejutan.|I want to give him a surprise.`,
  4: `外帶|bawa pulang|takeaway|我要外帶。|Aku mau bawa pulang.|Takeaway, please.
內用|makan di tempat|eat in|你要內用還是外帶？|Makan di sini atau bawa pulang?|For here or to go?
微糖|sedikit gula|light sugar|一杯紅茶，微糖。|Satu teh hitam, gula sedikit.|One black tea, light sugar.
去冰|tanpa es|no ice|我的奶茶要去冰。|Teh susuku tanpa es.|No ice in my milk tea.
珍珠奶茶|teh susu boba|bubble tea|珍珠奶茶一杯六十塊。|Teh susu boba enam puluh dolar segelas.|Bubble tea is 60 dollars a cup.
便當|nasi kotak|boxed meal|一個便當多少錢？|Satu nasi kotak berapa?|How much is a boxed meal?
雞肉|daging ayam|chicken|我喜歡吃雞肉。|Aku suka makan ayam.|I like chicken.
豬肉|daging babi|pork|這個有豬肉嗎？|Ini ada daging babinya?|Does this have pork?
辣|pedas|spicy|不要太辣，謝謝。|Jangan terlalu pedas, terima kasih.|Not too spicy, please.
飽|kenyang|full|我吃飽了。|Aku sudah kenyang.|I am full.`,
  5: `鑰匙|kunci|key|我的鑰匙在哪裡？|Kunciku di mana?|Where are my keys?
鄰居|tetangga|neighbor|我的鄰居很好。|Tetanggaku baik.|My neighbor is nice.
房東|pemilik kos|landlord|房東住在樓上。|Pemilik kos tinggal di lantai atas.|The landlord lives upstairs.
房租|uang sewa|rent|房租每個月六千塊。|Sewanya enam ribu sebulan.|The rent is 6,000 a month.
冰箱|kulkas|fridge|冰箱裡面有牛奶。|Di dalam kulkas ada susu.|There is milk in the fridge.
浴室|kamar mandi|bathroom|浴室在我房間旁邊。|Kamar mandi di sebelah kamarku.|The bathroom is next to my room.
洗衣機|mesin cuci|washing machine|洗衣機在浴室旁邊。|Mesin cuci di sebelah kamar mandi.|The washer is next to the bathroom.
電風扇|kipas angin|electric fan|太熱了，開電風扇吧。|Panas sekali, nyalakan kipas.|It is too hot, turn on the fan.
插座|colokan listrik|power socket|這裡有插座嗎？|Di sini ada colokan?|Is there a socket here?
搬家|pindah rumah|to move house|我下個月要搬家。|Bulan depan aku pindah rumah.|I am moving next month.`,
  6: `爬山|naik gunung|to hike|週末我們去爬山吧。|Akhir pekan kita naik gunung yuk.|Let us go hiking this weekend.
羽毛球|bulu tangkis|badminton|印尼人很會打羽毛球。|Orang Indonesia jago bulu tangkis.|Indonesians are great at badminton.
健身房|gym|gym|我每天去健身房運動。|Setiap hari aku olahraga di gym.|I work out at the gym daily.
追劇|nonton serial|to binge a series|我晚上喜歡在家追劇。|Malam aku suka nonton serial di rumah.|I like bingeing shows at night.
打電動|main game|to play video games|他每天打電動。|Dia main game tiap hari.|He plays video games every day.
拍照|memotret|to take photos|我們一起拍照吧！|Foto bareng yuk!|Let us take a photo together!
旅行|jalan-jalan jauh, traveling|to travel|我很喜歡旅行。|Aku suka traveling.|I love to travel.
放鬆|santai, rileks|to relax|聽音樂可以放鬆。|Mendengarkan musik bisa bikin rileks.|Music helps you relax.
贏|menang|to win|我們贏了！|Kita menang!|We won!
輸|kalah|to lose|他們昨天輸了。|Kemarin mereka kalah.|They lost yesterday.`,
  7: `機車|sepeda motor|scooter|我騎機車去上班。|Aku berangkat kerja naik motor.|I ride a scooter to work.
安全帽|helm|helmet|騎機車要戴安全帽。|Naik motor harus pakai helm.|Wear a helmet on a scooter.
悠遊卡|kartu transportasi EasyCard|EasyCard|坐捷運可以用悠遊卡。|Naik MRT bisa pakai EasyCard.|You can use an EasyCard on the MRT.
轉車|pindah kendaraan, transit|to transfer|我們要在這一站轉車。|Kita harus transit di stasiun ini.|We transfer at this station.
高鐵|kereta cepat|high-speed rail|坐高鐵很快。|Naik kereta cepat itu cepat.|The high-speed rail is fast.
紅綠燈|lampu lalu lintas|traffic light|前面有紅綠燈。|Di depan ada lampu merah.|There is a traffic light ahead.
塞車|macet|traffic jam|現在路上很塞車。|Sekarang jalanan macet.|There is a lot of traffic now.
加油站|pom bensin|gas station|附近有加油站嗎？|Di dekat sini ada pom bensin?|Is there a gas station nearby?
迷路|tersesat|to get lost|我迷路了。|Aku tersesat.|I am lost.
月台|peron|platform|火車在第二月台。|Keretanya di peron dua.|The train is at platform two.`,
  8: `外套|jaket|jacket|外面很冷，穿外套吧。|Di luar dingin, pakai jaket.|It is cold out, wear a jacket.
牛仔褲|celana jeans|jeans|我買了一條牛仔褲。|Aku membeli satu celana jeans.|I bought a pair of jeans.
帽子|topi|hat|他戴帽子很好看。|Dia bagus pakai topi.|He looks good in a hat.
尺寸|ukuran|size|有大一點的尺寸嗎？|Ada ukuran yang lebih besar?|Do you have a larger size?
試穿|mencoba pakai|to try on|我可以試穿嗎？|Boleh aku coba?|May I try it on?
退貨|mengembalikan barang|to return goods|我想退貨。|Aku mau mengembalikan barang.|I want to return this.
網購|belanja online|online shopping|網購很方便。|Belanja online itu praktis.|Online shopping is convenient.
週年慶|obral ulang tahun toko|anniversary sale|百貨公司週年慶人很多。|Saat obral ulang tahun, mal ramai.|The anniversary sale is crowded.
款式|model, gaya|style|我喜歡這個款式。|Aku suka model ini.|I like this style.
合身|pas di badan|to fit well|這件衣服很合身。|Baju ini pas sekali.|This fits well.`,
  9: `單字|kosakata|vocabulary word|我每天學十個單字。|Setiap hari aku belajar sepuluh kata.|I learn ten words a day.
發音|pelafalan|pronunciation|老師，我的發音對嗎？|Guru, pelafalanku benar?|Teacher, is my pronunciation right?
聲調|nada|tone|中文有四個聲調。|Bahasa Mandarin punya empat nada.|Chinese has four tones.
筆記|catatan|notes|上課要寫筆記。|Di kelas harus mencatat.|Take notes in class.
預習|belajar sebelum kelas|to preview|上課以前要預習。|Sebelum kelas pelajari dulu.|Preview before class.
複習|mengulang pelajaran|to review|下課以後要複習。|Sesudah kelas ulangi lagi.|Review after class.
翻譯|menerjemahkan|to translate|請幫我翻譯這個句子。|Tolong terjemahkan kalimat ini.|Please translate this sentence.
及格|lulus (nilai cukup)|to pass|這次考試我及格了！|Ujian kali ini aku lulus!|I passed the exam!
簡報|presentasi|presentation|我明天要做簡報。|Besok aku presentasi.|I have a presentation tomorrow.
重點|poin penting|key point|老師說這是重點。|Guru bilang ini poin pentingnya.|The teacher says this is the key point.`,
  10: `診所|klinik|clinic|附近有診所嗎？|Di dekat sini ada klinik?|Is there a clinic nearby?
掛號|daftar periksa|to register|你好，我要掛號。|Halo, aku mau daftar periksa.|Hello, I would like to register.
健保卡|kartu asuransi kesehatan|health insurance card|請給我您的健保卡。|Tolong kartu asuransi Anda.|Your health card, please.
藥局|apotek|pharmacy|我去藥局買藥。|Aku ke apotek beli obat.|I go to the pharmacy for medicine.
喉嚨|tenggorokan|throat|我的喉嚨很痛。|Tenggorokanku sakit.|My throat hurts.
流鼻水|ingusan|runny nose|我一直流鼻水。|Hidungku meler terus.|My nose keeps running.
拉肚子|diare|diarrhea|他昨天拉肚子。|Kemarin dia diare.|He had diarrhea yesterday.
過敏|alergi|allergic|我對牛奶過敏。|Aku alergi susu.|I am allergic to milk.
體溫|suhu badan|body temperature|護士幫我量體溫。|Perawat mengukur suhu badanku.|The nurse takes my temperature.
急診|unit gawat darurat|emergency room|快帶他去急診！|Cepat bawa dia ke UGD!|Take him to the ER, quick!`,
  11: `訊息|pesan|message|我晚一點傳訊息給你。|Nanti aku kirim pesan ke kamu.|I will message you later.
群組|grup chat|group chat|我們班有一個群組。|Kelas kami punya grup chat.|Our class has a group chat.
貼圖|stiker chat|chat sticker|這個貼圖很可愛。|Stiker ini imut.|This sticker is cute.
已讀不回|dibaca tapi tidak dibalas|left on read|他又已讀不回了。|Dia baca lagi tanpa balas.|He left me on read again.
帳號|akun|account|我忘記我的帳號了。|Aku lupa akunku.|I forgot my account name.
密碼|kata sandi|password|請問網路密碼是什麼？|Permisi, sandi internetnya apa?|What is the Wi-Fi password?
視訊|panggilan video|video call|我每個禮拜跟家人視訊。|Setiap minggu aku video call keluarga.|I video call my family weekly.
充電|mengisi daya|to charge|我的手機要充電。|HP-ku perlu dicas.|My phone needs charging.
取消|membatalkan|to cancel|他取消了今天的約會。|Dia membatalkan kencan hari ini.|He canceled today’s date.
分享|berbagi|to share|我想跟你分享一首歌。|Aku mau berbagi satu lagu denganmu.|I want to share a song with you.`,
  12: `面試|wawancara kerja|job interview|我明天有一個面試。|Besok aku ada wawancara.|I have an interview tomorrow.
履歷|CV, riwayat hidup|resume|你寫好履歷了嗎？|CV-mu sudah jadi?|Have you written your resume?
薪水|gaji|salary|這個工作的薪水很高。|Gaji pekerjaan ini tinggi.|This job pays well.
加班|lembur|to work overtime|他今天要加班。|Hari ini dia lembur.|He is working overtime today.
休假|cuti|to take leave|我下個禮拜休假。|Minggu depan aku cuti.|I am on leave next week.
實習|magang|internship|我在工廠實習。|Aku magang di pabrik.|I am interning at a factory.
主管|atasan|supervisor|我的主管對我很好。|Atasanku baik padaku.|My supervisor is nice to me.
會議|rapat|meeting|會議幾點開始？|Rapatnya mulai jam berapa?|When does the meeting start?
輪班|kerja shift|to work shifts|工廠的工作要輪班。|Kerja di pabrik pakai shift.|Factory work is in shifts.
工程師|insinyur, teknisi|engineer|他是設備工程師。|Dia insinyur peralatan.|He is an equipment engineer.`,
  13: `入口|pintu masuk|entrance|入口在右邊。|Pintu masuk di sebelah kanan.|The entrance is on the right.
出口|pintu keluar|exit|三號出口在哪裡？|Pintu keluar tiga di mana?|Where is exit three?
直走|jalan lurus|go straight|往前直走就到了。|Jalan lurus ke depan, langsung sampai.|Go straight and you are there.
右轉|belok kanan|turn right|在路口右轉。|Belok kanan di persimpangan.|Turn right at the corner.
左轉|belok kiri|turn left|第二個路口左轉。|Belok kiri di persimpangan kedua.|Turn left at the second corner.
服務台|meja informasi|information desk|你可以去服務台問。|Kamu bisa tanya di meja informasi.|You can ask at the information desk.
洗手間|toilet|restroom|請問洗手間在哪裡？|Permisi, toilet di mana?|Excuse me, where is the restroom?
免費|gratis|free of charge|學生可以免費參觀。|Mahasiswa bisa berkunjung gratis.|Students can visit for free.
學生票|tiket pelajar|student ticket|我要買兩張學生票。|Aku mau beli dua tiket pelajar.|Two student tickets, please.
休息時間|waktu istirahat|break time|休息時間是中午。|Waktu istirahatnya siang.|The break is at noon.`,
  14: `煙火|kembang api|fireworks|跨年的時候可以看煙火。|Malam tahun baru bisa lihat kembang api.|You can see fireworks on New Year’s Eve.
倒數|hitung mundur|countdown|我們一起倒數吧！|Ayo hitung mundur bareng!|Let us count down together!
紅包|angpao|red envelope|新年的時候大人給小孩紅包。|Saat tahun baru orang dewasa memberi angpao.|Adults give children red envelopes.
願望|harapan, keinginan|a wish|你有什麼新年願望？|Apa harapanmu di tahun baru?|What is your New Year’s wish?
颱風|topan|typhoon|明天有颱風，不用上課。|Besok ada topan, tidak ada kelas.|A typhoon tomorrow, no class.
地震|gempa bumi|earthquake|昨天晚上有地震。|Tadi malam ada gempa.|There was an earthquake last night.
下雨|hujan|to rain|外面下雨了。|Di luar hujan.|It is raining outside.
雨傘|payung|umbrella|記得帶雨傘。|Ingat bawa payung.|Remember your umbrella.
假期|liburan|holiday|這個假期我想去旅行。|Liburan ini aku mau traveling.|I want to travel this holiday.
擠|sesak, penuh|crowded|捷運上很擠。|Di MRT penuh sesak.|The MRT is packed.`,
  15: `老鼠|tikus|rat, mouse|老鼠是第一個生肖。|Tikus adalah shio pertama.|The rat is the first zodiac sign.
猴子|monyet|monkey|山上有很多猴子。|Di gunung banyak monyet.|There are many monkeys on the mountain.
蛇|ular|snake|我很怕蛇。|Aku takut ular.|I am scared of snakes.
雞|ayam|chicken, rooster|他屬雞。|Shionya ayam.|He was born in the Year of the Rooster.
豬|babi|pig|我妹妹屬豬。|Adikku shio babi.|My sister was born in the Year of the Pig.
農曆|kalender lunar|lunar calendar|今天是農曆幾號？|Hari ini tanggal berapa kalender lunar?|What is the lunar date today?
過年|merayakan Imlek|to celebrate New Year|過年的時候大家都回家。|Saat Imlek semua pulang.|Everyone goes home for New Year.
中秋節|Festival Pertengahan Musim Gugur|Mid-Autumn Festival|中秋節大家一起看月亮。|Saat Zhongqiu semua melihat bulan.|At Mid-Autumn everyone watches the moon.
月餅|kue bulan|mooncake|這個月餅很好吃。|Kue bulan ini enak.|This mooncake is tasty.
傳統|tradisi, tradisional|tradition|這是印尼的傳統衣服。|Ini baju tradisional Indonesia.|This is traditional Indonesian clothing.`
};
