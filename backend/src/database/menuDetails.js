/*
 * Har bir taomning qisqa tavsifi, tarkibi va qanday tayyorlanishi.
 * Mahsulot oynasida (Mini App) ko'rsatiladi.
 *
 * DIQQAT — QORALAMA: matnlar menyu rasmlari va taomlarning odatiy retseptlari asosida yozilgan.
 * Oshpaz bilan tekshirib, haqiqiy tarkibga moslang (ayniqsa allergenlar: yong'oq, sut, tuxum, kunjut).
 * O'zgartirgach bazaga yozish:  npm run menu:details
 */

const d = (description, ingredients, preparation) => ({ description, ingredients, preparation });

const tea = (fruit, list) =>
  d(
    `Shaffof choynakda damlangan ${fruit} meva choyi — issiq va xushbo'y.`,
    [...list, 'Yalpiz', 'Qaynoq suv'],
    "Choynakka yangi mevalar va yalpiz solinadi, ustidan qaynoq suv quyilib 5–7 daqiqa damlanadi. Issiq holda tortiladi."
  );

const mojito = (taste, list) =>
  d(
    `${taste} ta'mli muzdek moxito — tetiklantiruvchi gazli ichimlik.`,
    [...list, 'Laym', 'Yalpiz', 'Muz', 'Gazli suv', 'Sirop'],
    "Laym va yalpiz ezilib, mevalar va sirop bilan aralashtiriladi, ustiga maydalangan muz va gazli suv quyiladi."
  );

module.exports = {
  // ───────────── Pitsalar ─────────────
  'assorti-pizza': d(
    "To'rt xil ta'm bitta pitsada: har bir bo'lagi o'zgacha.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Pepperoni', "Qo'ziqorin", 'Kolbasa', 'Bolgar qalampiri', 'Zaytun', "Makkajo'xori"],
    "Xamir qo'lda yoyiladi, pomidor sousi va mozzarella surtilib, to'rt qismga har xil masalliq teriladi. Pechda qobig'i qizarguncha pishiriladi."
  ),
  'goshtli-pizza': d(
    "Go'sht ishqibozlari uchun: uch xil go'shtli to'yimli pitsa.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Kolbasa', "Mol go'shti qiymasi", "Tolali mol go'shti", "Ko'katlar"],
    "Qiyma ziravorlar bilan qovuriladi, xamir ustiga sous, pishloq va go'shtlar teriladi. Pechda pishiriladi, ustiga ko'kat sepiladi."
  ),
  'tushonka-pizza': d(
    "Yumshoq dimlangan go'sht va qo'ziqorinli pitsa.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', "Tushonka (dimlangan mol go'shti)", "Qo'ziqorin", 'Piyoz', 'Ukrop'],
    "Uzoq dimlangan go'sht tolalarga ajratiladi, qo'ziqorin va piyoz bilan xamir ustiga teriladi va pechda pishiriladi."
  ),
  'tovuqli-pizza': d(
    "Grilda pishgan tovuq va oq sousli yengil pitsa.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Tovuq filesi', "Makkajo'xori", 'Bolgar qalampiri', 'Qizil piyoz', 'Oq sous', 'Kashnich'],
    "Tovuq filesi marinadlanib grilda pishiriladi, bo'laklab xamir ustiga teriladi. Pechdan chiqqach oq sous va kashnich qo'shiladi."
  ),
  'pepperoni-pizza': d(
    "Klassika: achchiqroq pepperoni va ko'p mozzarella.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Pepperoni', 'Oregano'],
    "Xamir ustiga pomidor sousi va mozzarella surtiladi, pepperoni bo'laklari teriladi. Pechda pishloq eriguncha pishiriladi."
  ),
  'kombi-pizza': d(
    "Go'sht va sabzavotlar uyg'unligi — hammasidan bir oz.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Kolbasa', "Tolali go'sht", "Qo'ziqorin", 'Bolgar qalampiri', 'Zaytun', "Makkajo'xori", 'Pomidor', 'Qizil piyoz'],
    "Barcha masalliqlar xamir ustiga teng taqsimlanadi va pechda qizarguncha pishiriladi."
  ),
  'maxsus-pizza': d(
    "Oshpazdan maxsus: eng boy tarkibli pitsamiz.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Kolbasa', 'Tovuq', "Tolali go'sht", "Qo'ziqorin", 'Cherri pomidor', 'Zaytun', "Makkajo'xori", 'Rukola', 'Parmezan', 'Rayhon', 'Balzamik sous'],
    "Go'sht va sabzavotlar bilan pechda pishiriladi, chiqqach ustiga rukola, parmezan, rayhon va balzamik sous qo'shiladi."
  ),
  'qazili-pizza': d(
    "Milliy ta'm: qazi bo'lakli pitsa.",
    ['Pitsa xamiri', 'Pomidor sousi', 'Mozzarella', 'Qazi', 'Qizil piyoz', 'Yashil qalampir', 'Kashnich'],
    "Qazi yupqa doira qilib to'g'raladi, piyoz va qalampir bilan xamir ustiga teriladi va pechda pishiriladi."
  ),

  // ───────────── Pide ─────────────
  'goshtli-pide': d(
    "Turkcha qayiqsimon pide — qiyma va sabzavotlar bilan.",
    ['Xamir', "Mol go'shti qiymasi", 'Pomidor', 'Bolgar qalampiri', 'Piyoz', 'Mozzarella', "Ko'katlar"],
    "Xamir qayiq shaklida yoyiladi, ichiga ziravorli qiyma va sabzavotlar solinadi. Pechda qirralari qizarguncha pishiriladi."
  ),
  'sirli-pide': d(
    "Cho'ziluvchan pishloqli issiq pide.",
    ['Xamir', 'Mozzarella', 'Qattiq pishloq', "Sariyog'", "Ko'katlar"],
    "Qayiqsimon xamir ichi pishloq bilan to'ldiriladi va pechda pishiriladi, chiqqach sariyog' surtiladi."
  ),
  xachapuri: d(
    "Gruzincha xachapuri — pishloq, tuxum va sariyog' bilan.",
    ['Xamir', 'Pishloq aralashmasi', 'Tuxum', "Sariyog'", "Ko'katlar"],
    "Qayiqsimon xamir pishloq bilan pechda pishiriladi. Tayyor bo'lishiga yaqin o'rtasiga tuxum va sariyog' qo'yiladi."
  ),

  // ───────────── Lavash ─────────────
  'mini-lavash': d(
    "Kichik ishtaha uchun — klassik lavashning ixcham varianti.",
    ['Lavash noni', "Go'sht", 'Karam-sabzi salati', 'Pomidor', 'Maxsus sous'],
    "Go'sht grilda qovuriladi, sabzavotlar va sous bilan lavashga o'raladi va grilda qizartiriladi."
  ),
  lavash: d(
    "Eng mashhur lavashimiz: go'sht, yangi sabzavot va sous.",
    ['Lavash noni', "Go'sht", 'Salat bargi', 'Pomidor', 'Tuzlangan piyoz', 'Maxsus sous'],
    "Go'sht ziravorlar bilan qovuriladi, sabzavotlar va sous bilan lavashga o'raladi, grilda chiziqlar tushguncha qizartiriladi."
  ),
  'big-lavash': d(
    "Katta lavash — ko'proq go'sht, to'yimliroq.",
    ['Katta lavash noni', "Go'sht (ko'proq)", 'Pomidor', 'Tuzlangan bodring', 'Pishloq', 'Maxsus sous'],
    "Ikki hissa go'sht sabzavot va sous bilan katta lavashga o'raladi va grilda qizartiriladi."
  ),
  'sirli-lavash': d(
    "Pishloqli lavash — eritilgan pishloq bilan.",
    ['Lavash noni', "Go'sht", 'Pishloq', 'Pomidor', "Ko'katlar", 'Maxsus sous'],
    "Go'sht, pishloq va sabzavotlar lavashga o'raladi, pishloq eriguncha grilda qizdiriladi."
  ),
  'tandir-lavash': d(
    "Tandirda pishgan, usti qarsildoq lavash.",
    ['Lavash noni', "Go'sht", 'Pomidor', 'Pishloq', 'Kunjut', 'Maxsus sous'],
    "O'ralgan lavash usti pishloq va kunjut bilan qoplanadi va tandirda qizarguncha pishiriladi."
  ),
  'boritto-lavash': d(
    "Burrito uslubidagi to'yimli lavash.",
    ['Lavash noni', "Go'sht", 'Salat bargi', 'Pomidor', 'Pishloq', 'Oq sous'],
    "Go'sht va sabzavotlar qalin qilib o'raladi va grilda ikki tomoni qizartiriladi."
  ),
  'tovuqli-lavash': d(
    "Tovuq go'shtli yengil lavash.",
    ['Lavash noni', "Tovuq go'shti", 'Karam-sabzi salati', 'Pomidor', 'Maxsus sous'],
    "Tovuq marinadlanib qovuriladi, salat va sous bilan lavashga o'raladi va grilda qizartiriladi."
  ),
  'non-burger': d(
    "Tandir nonidagi go'shtli burger.",
    ['Non', "Go'sht", 'Pomidor', 'Piyoz', 'Salat bargi', 'Sous'],
    "Non ochilib ichiga qovurilgan go'sht va yangi sabzavotlar solinadi."
  ),
  'big-non-burger': d(
    "Katta non burger — ikki hissa to'yimli.",
    ['Katta non', "Go'sht (ko'proq)", 'Pomidor', 'Piyoz', 'Salat bargi', 'Sous'],
    "Katta non ichiga ko'proq go'sht va sabzavotlar solinib tortiladi."
  ),
  'turk-kabob': d(
    "Turkcha kabob — pita ichida go'sht va sabzavotlar.",
    ['Pita non', "Go'sht", 'Pomidor', 'Qizil piyoz', 'Salat bargi', 'Oq sous', 'Achchiq sous'],
    "Go'sht yupqa kesilib qovuriladi, sabzavotlar va souslar bilan pita ichiga solinadi."
  ),

  // ───────────── Burgerlar ─────────────
  gamburger: d(
    "Klassik gamburger — sershira mol go'shti kotleti bilan.",
    ['Kunjutli bulochka', "Mol go'shti kotleti", 'Salat bargi', 'Pomidor', 'Piyoz', 'Sous'],
    "Kotlet grilda pishiriladi, qizartirilgan bulochkaga sabzavotlar va sous bilan teriladi."
  ),
  chizburger: d(
    "Gamburger + eritilgan cheddar pishlog'i.",
    ['Kunjutli bulochka', "Mol go'shti kotleti", 'Cheddar', 'Salat bargi', 'Pomidor', 'Qizil piyoz', 'Sous'],
    "Kotlet grilda pishib, ustida pishloq eritiladi va bulochkaga sabzavotlar bilan teriladi."
  ),
  'dabl-burger': d(
    "Ikki kotletli to'yimli burger.",
    ['Bulochka', "2 ta mol go'shti kotleti", 'Pishloq', 'Tuzlangan bodring', 'Qovurilgan piyoz', 'Sous'],
    "Ikki kotlet grilda pishiriladi va bulochkaga bodring, piyoz va sous bilan qavatma-qavat teriladi."
  ),
  'chiz-dablburger': d(
    "Ikki kotlet va ikki qavat eritilgan pishloq.",
    ['Bulochka', "2 ta mol go'shti kotleti", 'Ikki qavat cheddar', 'Salat bargi', 'Pomidor', 'Sous'],
    "Har bir kotlet ustida pishloq eritiladi, so'ng sabzavotlar bilan bulochkaga teriladi."
  ),

  // ───────────── Hot-dog ─────────────
  'hot-dog': d(
    "Klassik hot-dog — sosiska, bodring va souslar.",
    ['Hot-dog bulochkasi', 'Sosiska', 'Tuzlangan bodring', 'Ketchup', 'Xantal'],
    "Sosiska grilda qizdiriladi, isitilgan bulochkaga bodring va souslar bilan solinadi."
  ),
  korolevskiy: d(
    "Qirollik hot-dog — go'sht, pishloq va sabzavotlar bilan.",
    ['Non', "Go'sht", 'Pishloq', 'Sabzavotlar', 'Sous'],
    "Non grilda qizartiriladi va ichiga go'sht, pishloq va sabzavotlar solinadi."
  ),
  'talaba-hot-dog': d(
    "Grilda qizartirilgan dumaloq nonda sosiska va eritilgan pishloq.",
    ['Dumaloq non', 'Sosiska', 'Pishloq', 'Ketchup', 'Mayonez', 'Kartoshka chipslari'],
    "Sosiskalar pishloq va souslar bilan non ichiga solinadi va press-grilda qizartiriladi."
  ),
  'sirniy-hot-dog': d(
    "Pishloqli hot-dog — bodring va qarsildoq piyoz bilan.",
    ['Uzun bulochka', 'Sosiska', 'Pishloq', 'Tuzlangan bodring', 'Qovurilgan piyoz', 'Mayonez'],
    "Sosiska bulochkaga solinadi, ustiga pishloq, bodring va qovurilgan piyoz sepilib souslanadi."
  ),
  'mesnoy-sir': d(
    "Go'shtli-pishloqli hot-dog — qovurilgan qiyma bilan.",
    ['Uzun bulochka', 'Sosiska', 'Qovurilgan qiyma', 'Pishloqli sous', 'Pomidor'],
    "Qiyma ziravorlar bilan qovuriladi, bulochkadagi sosiska ustiga solinib pishloqli sous quyiladi."
  ),
  'legenda-dog': d(
    "Afsonaviy hot-dog — pomidor va pishloq bilan.",
    ['Uzun non', "Go'sht", 'Pomidor', 'Pishloq', 'Karam', 'Sous'],
    "Non grilda qizartirilib ichiga go'sht, pomidor, karam va pishloq solinadi."
  ),
  'assorti-dog': d(
    "Assorti hot-dog — bir nechta go'sht mahsuloti va sabzavotlar.",
    ['Uzun non', 'Sosiska', 'Kolbasa', "Dudlangan go'sht", 'Koreyscha sabzi', 'Bodring', 'Salat bargi', 'Xantal'],
    "Uzun non ichiga go'sht mahsulotlari va sabzavotlar teriladi, ustidan sous quyiladi."
  ),
  'byd-dog': d(
    "Go'shtli baget — yupqa kesilgan go'sht, piyoz va ko'kat.",
    ['Baget non', "Go'sht", 'Piyoz', 'Pomidor', "Ko'katlar"],
    "Go'sht yupqa kesilib qovuriladi va qizartirilgan bagetga piyoz va ko'kat bilan solinadi."
  ),
  'k5-dog': d(
    "Qizartirilgan nonda go'sht, karam va sous.",
    ['Non', "Go'sht", 'Karam', 'Sabzavotlar', 'Sous'],
    "Non grilda qizartiriladi, ichiga go'sht, karam va sabzavotlar solinib sous quyiladi."
  ),
  'gentra-dog': d(
    "Sosiska, dudlangan go'sht va qarsildoq kartoshka somoni.",
    ['Uzun non', 'Sosiska', "Dudlangan go'sht", 'Kartoshka somoni', 'Salat bargi', 'Mayonez', 'Ketchup', 'Xantal'],
    "Non ichiga sosiska va go'sht teriladi, ustiga kartoshka somoni va souslar qo'shiladi."
  ),
  'jetour-dog': d(
    "Boy tarkibli hot-dog — kolbasa, qazi va sabzavotlar.",
    ['Uzun non', 'Kolbasa', 'Qazi', "Dudlangan go'sht", 'Kartoshka somoni', "Makkajo'xori", 'Bodring', 'Pomidor', 'Qizil piyoz', 'Souslar'],
    "Go'sht mahsulotlari non ichiga teriladi, ustiga sabzavotlar, kartoshka somoni va souslar qo'shiladi."
  ),
  'lamborghini-dog': d(
    "Eng katta hot-dog — ustida kartoshka fri bilan.",
    ['Uzun non', 'Kolbasa', 'Salyami', "Dudlangan go'sht", 'Kartoshka fri', 'Salat bargi', 'Souslar'],
    "Non ichiga go'sht mahsulotlari teriladi, ustiga issiq kartoshka fri qo'yilib souslanadi."
  ),

  // ───────────── KFC va fri ─────────────
  kfc: d(
    "Qarsildoq qobiqli tovuq bo'laklari.",
    ["Tovuq bo'laklari", 'Ziravorli panirovka', 'Un', 'Ziravorlar'],
    "Tovuq ziravorlarda marinadlanadi, panirovkaga ag'darilib chuqur yog'da oltin rang bo'lguncha qovuriladi."
  ),
  'kartoshka-fri': d(
    "Qarsildoq kartoshka fri — ketchup va mayonez bilan.",
    ['Kartoshka', "O'simlik yog'i", 'Tuz', 'Ketchup', 'Mayonez'],
    "Kartoshka tayoqcha qilib kesiladi va chuqur yog'da qarsildoq bo'lguncha qovuriladi."
  ),

  // ───────────── Sho'rvalar ─────────────
  shorva: d(
    "An'anaviy o'zbek sho'rvasi — suyakli go'sht va no'xat bilan.",
    ["Mol go'shti (suyagi bilan)", 'Kartoshka', 'Sabzi', "No'xat", 'Piyoz', "Ko'katlar"],
    "Go'sht suyagi bilan uzoq qaynatiladi, so'ng sabzavotlar va no'xat qo'shilib sekin olovda pishiriladi."
  ),
  'teftel-shorva': d(
    "Teftelli sho'rva — mayin qiyma koptokchalari bilan.",
    ["Go'sht qiymasi", 'Guruch', 'Kartoshka', 'Sabzi', 'Pomidor', 'Piyoz', "Ko'katlar"],
    "Qiyma guruch bilan aralashtirilib teftel qilinadi va sabzavotli sho'rvada pishiriladi."
  ),
  pelmen: d(
    "Pelmenli sho'rva — smetana va ko'kat bilan.",
    ['Pelmen (xamir va go\'sht qiymasi)', "Sho'rva", 'Smetana', "Ko'katlar", 'Qora murch'],
    "Qo'lda tugilgan pelmenlar qaynab turgan sho'rvada pishiriladi, smetana va ko'kat bilan tortiladi."
  ),
  xarcho: d(
    "Gruzincha xarcho — go'shtli, achchiqroq sho'rva.",
    ["Mol go'shti", 'Guruch', 'Pomidor', 'Bolgar qalampiri', 'Sarimsoq', "Ko'katlar", 'Smetana'],
    "Go'sht qaynatilib, guruch, pomidor va ziravorlar bilan quyuq sho'rva pishiriladi."
  ),
  lagmon: d(
    "Suyuq lag'mon — qo'lda cho'zilgan lag'mon bilan.",
    ["Qo'lda cho'zilgan lag'mon", "Mol go'shti", 'Bolgar qalampiri', 'Sabzi', 'Piyoz', 'Pomidor', 'Sarimsoq'],
    "Go'sht va sabzavotlardan vaja tayyorlanadi, qaynatilgan lag'mon ustiga sho'rvasi bilan quyiladi."
  ),

  // ───────────── Taomlar ─────────────
  bishteks: d(
    "Bishteks — kotlet, qovurilgan tuxum va garnirlar.",
    ["Go'sht kotleti", 'Tuxum', 'Grechka', 'Makaron', 'Kartoshka pyuresi', 'Koreyscha sabzi'],
    "Kotlet qovuriladi, ustiga tuxum qo'yiladi va uch xil garnir hamda salat bilan tortiladi."
  ),
  'qovurma-lagmon': d(
    "Qovurma lag'mon — go'sht va sabzavotlar bilan qovurilgan.",
    ["Lag'mon", "Mol go'shti", 'Bolgar qalampiri', 'Sabzi', 'Piyoz', 'Bedana tuxumi', 'Ukrop'],
    "Lag'mon qaynatilib, go'sht va sabzavotlar bilan qozonda baland olovda qovuriladi."
  ),
  'porsiviy-osh': d(
    "Porsiya osh — an'anaviy o'zbek palovi.",
    ['Guruch', "Go'sht", 'Sariq sabzi', "No'xat", 'Sarimsoq', "O'simlik yog'i", 'Zira'],
    "Go'sht va sabzi qozonda qovurilib zirvak tayyorlanadi, ustiga guruch solinib dimlanadi."
  ),
  'somsa-katta': d(
    "Katta tandir somsa — go'sht va piyozli.",
    ['Qatlamli xamir', "Go'sht", 'Piyoz', 'Dumba', 'Ziravorlar', 'Sedana'],
    "Qatlamli xamirga to'g'ralgan go'sht va piyoz solinib, tandir devoriga yopiladi va qizarguncha pishiriladi."
  ),
  'somsa-kichkina': d(
    "Kichik tandir somsa — go'sht va piyozli.",
    ['Qatlamli xamir', "Go'sht", 'Piyoz', 'Dumba', 'Ziravorlar', 'Sedana'],
    "Somsa tugilib tandirda qizarguncha pishiriladi."
  ),
  katlet: d(
    "Uy uslubidagi kotletlar — tomat sousida kartoshka bilan.",
    ["Mol go'shti qiymasi", 'Piyoz', 'Tomat sousi', 'Kartoshka', "Ko'katlar"],
    "Kotletlar qovurilib, tomat sousida kartoshka bilan dimlanadi."
  ),
  'jiz-pors': d(
    "Jiz porsiya — qovurilgan go'sht, kartoshka va sabzavotlar.",
    ["Qo'y go'shti", 'Qovurg\'a', 'Kartoshka', 'Piyoz', 'Limon', 'Pomidor', "Ko'katlar"],
    "Go'sht va qovurg'a o'z yog'ida qovuriladi, kartoshka, piyoz va limon bilan tortiladi."
  ),
  'kilogramlik-jiz': d(
    "Davra uchun jiz — kilolab, taxtada tortiladi.",
    ["Qo'y go'shti", "Qovurg'a", 'Kartoshka', 'Piyoz', 'Limon', 'Pomidor', 'Bodring', "Ko'katlar"],
    "Go'sht o'z yog'ida qovuriladi va kartoshka, piyoz halqalari va sabzavotlar bilan taxtada tortiladi."
  ),
  tushonka: d(
    "Tushonka — uzoq dimlangan yumshoq go'sht.",
    ["Mol go'shti", 'Piyoz', 'Pomidor', 'Bodring', "Ko'katlar"],
    "Go'sht ziravorlar bilan past olovda soatlab dimlanadi va sabzavotlar bilan tortiladi."
  ),
  tabaka: d(
    "Tabaka — yassilab qovurilgan tovuq, sous bilan.",
    ['Tovuq', 'Sarimsoq', 'Ziravorlar', 'Tomat sousi', 'Limon', 'Pomidor', "Ko'katlar"],
    "Tovuq yassilanib ziravorlarda marinadlanadi va og'ir yuk ostida ikki tomoni qizarguncha qovuriladi."
  ),
  baliq: d(
    "Grilda pishirilgan butun baliq — limon va sabzavotlar bilan.",
    ['Baliq', 'Limon', 'Ziravorlar', 'Salat bargi', 'Pomidor', 'Grilda pishgan sabzavotlar', 'Oq sous'],
    "Baliq tozalanib ziravor va limonda marinadlanadi, grilda ikki tomoni pishiriladi."
  ),

  // ───────────── Kuskalar ─────────────
  'mol-kuska': d(
    "Mol go'shtidan kuska kabob.",
    ["Mol go'shti", 'Dumba', 'Piyoz', 'Ziravorlar'],
    "Go'sht bo'laklari piyoz va ziravorlarda marinadlanadi, sixga terilib manqalda pishiriladi."
  ),
  'qoy-kuska': d(
    "Qo'y go'shtidan kuska kabob.",
    ["Qo'y go'shti", 'Dumba', 'Piyoz', 'Ziravorlar'],
    "Go'sht va dumba navbatma-navbat sixga teriladi va manqalda pishiriladi."
  ),
  qiyma: d(
    "Qiyma kabob — ziravorli qiymadan.",
    ["Mol go'shti qiymasi", 'Dumba', 'Piyoz', 'Ziravorlar'],
    "Qiyma piyoz va ziravorlar bilan yaxshilab qoriladi, sixga yopishtirilib manqalda pishiriladi."
  ),
  'tovuq-kuska': d(
    "Tovuq go'shtidan kuska kabob.",
    ["Tovuq go'shti", 'Ziravorli marinad', 'Piyoz'],
    "Tovuq bo'laklari ziravorli marinadda saqlanadi va sixda manqalda pishiriladi."
  ),
  'tovuq-qanot': d(
    "Grilda pishgan tovuq qanotlari.",
    ['Tovuq qanotlari', 'Marinad', 'Tomat sousi', 'Pomidor', 'Bodring', 'Piyoz'],
    "Qanotlar marinadlanib grilda qizarguncha pishiriladi va sous bilan tortiladi."
  ),
  'tovuq-qiyma': d(
    "Tovuq qiymasidan kabob.",
    ['Tovuq qiymasi', 'Piyoz', 'Ziravorlar'],
    "Tovuq qiymasi piyoz va ziravorlar bilan qoriladi, sixda manqalda pishiriladi."
  ),
  jigar: d(
    "Jigar kabob — piyoz salati bilan.",
    ['Mol jigari', 'Piyoz', 'Ziravorlar', 'Lavash noni'],
    "Jigar bo'laklari piyoz bilan sixga teriladi va manqalda tez pishiriladi, piyoz salati bilan tortiladi."
  ),

  // ───────────── Salatlar ─────────────
  nejniy: d(
    "Mayin salat — kolbasa, makkajo'xori va bodring.",
    ['Kolbasa', 'Bodring', "Makkajo'xori", 'Pishloq', 'Mayonez'],
    "Masalliqlar somoncha qilib to'g'raladi va mayonez bilan aralashtiriladi."
  ),
  oliviya: d(
    "Klassik Oliviye salati.",
    ['Kartoshka', 'Sabzi', 'Kolbasa', 'Tuzlangan bodring', 'Tuxum', "Ko'k no'xat", 'Mayonez'],
    "Qaynatilgan sabzavotlar va kolbasa kubik qilib to'g'raladi, mayonez bilan aralashtiriladi."
  ),
  sezar: d(
    "Sezar — tovuq, suxarik va pishloq bilan.",
    ['Tovuq filesi', 'Salat bargi', 'Suxarik', 'Pishloq', 'Bedana tuxumi', 'Pomidor', 'Zaytun', 'Sezar sousi'],
    "Tovuq grilda pishiriladi, salat bargi va suxarik bilan sousga aralashtirilib, ustiga pishloq sepiladi."
  ),
  'mujskoy-kapriz': d(
    "Erkaklar injiqligi — go'sht va pishloqli to'yimli salat.",
    ["Mol go'shti", 'Kolbasa', 'Pishloq', 'Zaytun', 'Mayonez'],
    "Go'sht va kolbasa somoncha qilib to'g'raladi, mayonez bilan aralashtirilib ustiga pishloq va zaytun qo'yiladi."
  ),
  smak: d(
    "Smak — suxarik, pomidor va kolbasali salat.",
    ['Suxarik', 'Pomidor', 'Kolbasa', 'Salat bargi', 'Pishloq', 'Mayonez'],
    "Masalliqlar aralashtiriladi, suxariklar qarsildoq qolishi uchun oxirida qo'shiladi."
  ),
  yaponskiy: d(
    "Yaponcha salat — go'sht va sabzavotlar, kunjut bilan.",
    ["Mol go'shti", 'Pomidor', 'Bodring', 'Koreyscha sabzi', 'Kunjut', 'Soya sousi'],
    "Go'sht qovurilib, sabzavotlar bilan soya sousida aralashtiriladi va kunjut sepiladi."
  ),
  orzu: d(
    "Orzu salati — go'sht, kolbasa va bodring.",
    ["Go'sht", 'Kolbasa', 'Bodring', 'Pishloq', 'Mayonez'],
    "Masalliqlar somoncha qilib to'g'raladi va mayonez bilan aralashtiriladi."
  ),
  grecheskiy: d(
    "Grekcha salat — yangi sabzavot, pishloq va zaytun.",
    ['Pomidor', 'Bodring', 'Bolgar qalampiri', 'Brinza pishloq', 'Zaytun', 'Salat bargi', 'Limon', "Zaytun moyi"],
    "Sabzavotlar yirik to'g'raladi, pishloq va zaytun qo'shilib zaytun moyi va limon bilan tortiladi."
  ),
  'qush-uyasi': d(
    "Qush uyasi — qarsildoq kartoshka va bedana tuxumi bilan.",
    ['Kartoshka somoni', "Tovuq go'shti", 'Bodring', "Ko'katlar", 'Mayonez', 'Bedana tuxumi'],
    "Masalliqlar mayonez bilan aralashtirilib uya shaklida teriladi, o'rtasiga bedana tuxumlari qo'yiladi."
  ),
  gribi: d(
    "Qo'ziqorinli salat — piyoz va ko'katlar bilan.",
    ["Qo'ziqorin", 'Qizil piyoz', "Ko'katlar", 'Ziravorlar', "O'simlik yog'i"],
    "Qo'ziqorinlar marinadlanadi, piyoz va ko'katlar bilan aralashtiriladi."
  ),
  afsona: d(
    "Afsona — go'sht, pishloq va bodringli salat.",
    ["Mol go'shti", 'Pishloq', 'Bodring', 'Salat bargi', 'Mayonez'],
    "Go'sht va pishloq bo'laklab to'g'raladi, bodring va salat bargi bilan mayonezda aralashtiriladi."
  ),
  marokko: d(
    "Marokko — mol go'shti tolalari bilan salat.",
    ["Mol go'shti", 'Bodring', 'Salat bargi', 'Mayonez', 'Ziravorlar'],
    "Qaynatilgan go'sht tolalarga ajratiladi va masalliqlar bilan mayonezda aralashtiriladi."
  ),
  'quduqcha-salat': d(
    "Bizning firmaviy salatimiz.",
    ["Mol go'shti", 'Kolbasa', 'Pishloq', 'Bodring', 'Bolgar qalampiri', 'Kartoshka somoni', "Ko'katlar", 'Sous'],
    "Masalliqlar somoncha to'g'raladi, sous bilan aralashtiriladi va ustiga qarsildoq kartoshka sepiladi."
  ),
  'myasnoy-assorti': d(
    "Go'shtli assorti — davra uchun nozik go'sht mahsulotlari.",
    ["Dudlangan go'sht", 'Qazi', 'Kolbasa', 'Pishloq', 'Zaytun', 'Salat bargi'],
    "Go'sht mahsulotlari yupqa kesilib, pishloq va zaytun bilan chiroyli qilib teriladi."
  ),

  // ───────────── Choylar ─────────────
  'choy-assorti': tea('aralash', ['Qulupnay', 'Apelsin', "Ko'k mevalar", 'Kivi', 'Limon']),
  'choy-behili': tea('behili', ['Behi', 'Limon']),
  'choy-kivili': tea('kivili', ['Kivi', 'Laym']),
  'choy-qulupnayli': tea('qulupnayli', ['Qulupnay', 'Limon']),
  'choy-malinali': tea('malinali', ['Malina']),
  'choy-ananasli': tea('ananasli', ['Ananas', 'Apelsin']),

  // ───────────── Moxito ─────────────
  'moxito-mango': mojito('Mango va marakuya', ['Mango', 'Marakuya']),
  'moxito-kivi': mojito('Kivi', ['Kivi']),
  'moxito-apelsin': mojito('Apelsin', ['Apelsin']),
  'moxito-gilos': mojito('Gilos', ['Gilos']),
  'moxito-tarxun': mojito('Tarxun va bazilik', ['Tarxun', 'Bazilik']),
  'moxito-blueberry': mojito("Ko'k meva (blueberry)", ["Ko'k meva"]),
  'moxito-klassik': mojito('Klassik limon-laym', ['Limon']),
  'moxito-qulupnay': mojito('Qulupnay', ['Qulupnay']),
};
