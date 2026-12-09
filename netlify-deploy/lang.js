/* Dil: AZ (əsas) / EN. Düymə seçimi yadda saxlayır və səhifəni yenidən yükləyir.
   EN rejimində mətn düyünləri və atributlar lüğətlə tərcümə olunur; data.js açarlarına toxunulmur. */
(() => {
let L = 'az';
try { if (localStorage.getItem('bc-lang') === 'en') L = 'en'; } catch (e) {}
document.documentElement.lang = L;
window.BC_LANG = L;

const btn = document.getElementById('langT');
if (btn) {
  btn.textContent = L === 'en' ? 'AZ' : 'EN';
  btn.lang = L === 'en' ? 'az' : 'en';
  btn.setAttribute('aria-label', L === 'en' ? 'Azərbaycan dilinə keç' : 'Switch to English');
  btn.addEventListener('click', () => { try { localStorage.setItem('bc-lang', L === 'en' ? 'az' : 'en'); } catch (e) {} location.reload(); });
}
if (L === 'az') return;

/* tam mətn → tərcümə */
const T = {
  // səhifə, naviqasiya
  'Barista & Chef, Crescent Mall, konsept dizayn': 'Barista & Chef, Crescent Mall, concept design',
  'Konsept dizayn, rəsmi sayt deyil. Nyu-York üslubunda kofe və şef mətbəxi. Crescent Mall, Bakı.': 'Concept design, not the official site. New York style coffee and a chef’s kitchen. Crescent Mall, Baku.',
  'Kafenin rəsmi saytı deyil.': 'Not the café’s official site.',
  'Konsept dizayn, kafenin rəsmi saytı deyil': 'Concept design, not the official site',
  'Barista & Chef, səhifənin əvvəli': 'Barista & Chef, top of page',
  'Əsas': 'Main', 'Bağla': 'Close', 'Tərkib': 'Ingredients', 'Əvvəlki': 'Previous', 'Növbəti': 'Next', 'Dən': 'Bean',
  'Menyuya keç': 'Skip to menu', 'Bakı': 'Baku', 'Menyu': 'Menu', 'Ünvan': 'Address', 'Raf': 'Raf',
  'Masa ayırt': 'Book a table', 'Gecə rejimi': 'Night mode', 'Gündüz rejimi': 'Day mode',
  '🌙 Axşamdır: gecə rejimi açıldı': '🌙 It’s evening: night mode is on',
  // hero
  'Nyu-York': 'New York', 'kofesi,': 'coffee,', 'Bakıda': 'in Baku',
  'Səhər yeməyi, şef mətbəxi və raf. Kursoru fincanın üstündə gəzdir.': 'Breakfast, a chef’s kitchen and raf. Move your cursor over the cup.',
  'Menyuya bax': 'See the menu', 'Hər gün 9:00–23:00': 'Daily 9:00–23:00', '· Crescent Mall': '· Crescent Mall',
  'İndi açıqdır, 23:00-dək': 'Open now, until 23:00', 'İndi bağlıdır, 9:00-da açılır': 'Closed now, opens at 9:00',
  'Hər şey bir': 'It all starts', 'shot-dan başlayır': 'with one shot',
  'Americano, flat white, latte, raf. Hamısının əsası espressodur.': 'Americano, flat white, latte, raf. Every one of them starts with espresso.',
  'Raf, 8 dad': 'Raf, 8 flavours', 'Səhər': 'Morning', 'yeməyi': 'plates',
  'Kruasanlar, Benedikt, şakşuka və Nyu-York səhər yeməyi.': 'Croissants, Benedict, shakshuka and the New York breakfast.',
  'Şefin': 'The chef’s', 'yeni menyusu': 'new menu',
  'Rokfeller, trüfel və Beşinci prospekt: yeməklərin adları Nyu-Yorkdandır.': 'Rockefeller, truffle and Fifth Avenue: the dishes take their names from New York.',
  'Bir kofe içək?': 'Coffee?', 'Hər gün 9:00–23:00. Masanı indi ayır, kofe masanda hazır olsun.': 'Daily 9:00–23:00. Book now and your coffee will be ready at the table.',
  'Nyu-Yorkdan Bakıya': 'From New York to Baku', 'Fincan': 'Cup', 'Kruasan': 'Croissant', 'Burger': 'Burger', 'Aşağı sürüşdür': 'Scroll down',
  // kofe divarı, anatomiya
  'Kofe divarı': 'Coffee wall',
  '12 kofenin səpələnmiş şəkilləri yerinə oturur; birinə toxunsan, haqqında oxuyarsan.': 'Twelve scattered coffee photos fall into place; tap one to read about it.',
  'Nə içim? 4 sual': 'What should I drink? 4 questions', 'Qat-qat': 'Layer by layer', 'kapuçino': 'cappuccino',
  'Aşağı sürüşdür, fincan qatlarına ayrılsın: nəlbəki, çini, espresso, süd, köpük və latte art.': 'Scroll down and the cup comes apart: saucer, porcelain, espresso, milk, foam and latte art.',
  'Kapuçino, üstündə rozetta latte art': 'Cappuccino with rosetta latte art',
  'Kapuçinonun qatları: nəlbəki, fincan, espresso, süd, mikroköpük və latte art': 'The layers of a cappuccino: saucer, cup, espresso, milk, microfoam and latte art',
  'rozetta, əl ilə': 'rosetta, poured by hand', 'Mikroköpük': 'Microfoam', '65 °C, ipək kimi': '65 °C, silky', 'Süd': 'Milk',
  '150 ml buxarla': '150 ml, steamed', '18 q · 25 san': '18 g · 25 s', '180 ml çini': '180 ml porcelain', 'Nəlbəki': 'Saucer', 'isti saxlayır': 'keeps it warm',
  // Nyu-York → Bakı
  'Əvvəlcə': 'It was', 'idi': 'first', 'İndi Bakıdadır.': 'Now it’s in Baku.', 'Crescent Mall, hər gün 9:00–23:00.': 'Crescent Mall, daily 9:00–23:00.',
  'Kursoru gəzdir, Xəzər dalğalansın.': 'Move your cursor and the Caspian ripples.',
  'Manhettenin mürəkkəblə çəkilmiş eskizi: Empire State, Chrysler və Bruklin körpüsü': 'Ink sketch of Manhattan: the Empire State, the Chrysler and the Brooklyn Bridge',
  'Axşam Bakı: Xəzər, Alov qüllələri, aypara formalı bina və masada iki kofe və kruasan': 'Baku in the evening: the Caspian, the Flame Towers, the crescent-shaped building, and two coffees and a croissant on the table',
  'XOŞ GƏLDİN': 'WELCOME', 'AÇIQDIR': 'OPEN', 'KOFE · KITCHEN · NEW YORK STYLE': 'COFFEE · KITCHEN · NEW YORK STYLE',
  // menyu rəfi
  'Menyu bölmələri': 'Menu sections',
  'Rəfdən bir kitab seç. Qiymətlər Crescent Mall filialının öz menyusundandır, hesaba 10% xidmət haqqı əlavə olunur.': 'Pick a book from the shelf. Prices are from the Crescent Mall branch’s own menu; a 10% service charge is added to the bill.',
  'Kofeni seçə bilmirsən? Test et': 'Can’t decide? Take the quiz', 'Kokteyllər, çaylar və bütün menyu': 'Cocktails, teas and the full menu',
  'Şefdən yeni': 'New from the chef', 'Səhər yeməyi': 'Breakfast', 'Qəlyanaltı və şorba': 'Starters and soups', 'Salat və boul': 'Salads and bowls',
  'Burger və isti': 'Burgers and mains', 'Şirniyyat': 'Desserts', 'Kofe': 'Coffee', 'Limonad və çay': 'Lemonades and tea',
  // raf
  'Raf pleylisti': 'Raf playlist', 'Rafın dadları': 'Raf flavours',
  'Raf espresso, qaymaq və vanil şəkəri birlikdə çalınaraq hazırlanır. Səkkiz dad, hər biri 7.90 ₼, isti və ya buzlu. Valın üstünə gəl, sonra rafını yığ.': 'Raf is espresso, cream and vanilla sugar whipped together. Eight flavours, 7.90 ₼ each, hot or iced. Hover a record, then build your raf.',
  'Dad': 'Flavour', 'spiralı': 'spiral', '20 içki. Sürüşdürdükcə fırlanır, birinə toxun.': '20 drinks. It turns as you scroll; tap one.',
  'Rafınızı yığın': 'Build your raf', 'Necə olsun?': 'How do you want it?', 'İsti': 'Hot', 'Buzlu': 'Iced', 'Adi süd': 'Regular milk',
  'Yulaf südü, +3 ₼': 'Oat milk, +3 ₼', 'Badam südü, +3 ₼': 'Almond milk, +3 ₼', 'Kokos südü, +3 ₼': 'Coconut milk, +3 ₼', 'Soya südü, +3 ₼': 'Soy milk, +3 ₼',
  'Fındıq südü, +3 ₼': 'Hazelnut milk, +3 ₼', 'Laktozasız süd, +3 ₼': 'Lactose-free milk, +3 ₼', 'Əlavə espresso shot, +2 ₼': 'Extra espresso shot, +2 ₼',
  'Cəmi': 'Total', 'Masaya əlavə et': 'Add to table', 'Dadını seç': 'Pick a flavour', 'Qiymət': 'Price', 'yeni': 'new',
  'Nümunədir, kafeyə heç nə göndərilmir.': 'This is a demo; nothing is sent to the café.',
  'Rəqəmlər təxminidir. Nümunədir, kafeyə heç nə göndərilmir.': 'Figures are estimates. This is a demo; nothing is sent to the café.',
  // kart
  'Həcm': 'Volume', 'Kofein': 'Caffeine', 'Necə': 'Served', 'Qab': 'Vessel', 'Güc': 'Strength', 'Şirinlik': 'Sweetness',
  'Kalori': 'Calories', 'Porsiya': 'Portion', 'Protein': 'Protein', 'Doyumluluq': 'Filling', 'Ədviyyat': 'Spice', 'Yüngüllük': 'Lightness',
  'Kremlilik': 'Creaminess', 'Turşluq': 'Tartness', 'Təravət': 'Freshness', 'kkal': 'kcal',
  'Demitas fincan': 'Demitasse cup', 'Kiçik fincan': 'Small cup', 'Hündür stəkan': 'Tall glass', 'Böyük fincan': 'Large cup',
  'İsti və ya buzlu': 'Hot or iced', 'Hayboll stəkan': 'Highball glass', 'Soyuq': 'Cold', 'İsti + soyuq': 'Hot + cold', 'Şüşə kasa': 'Glass bowl',
  'Latte art': 'Latte art', 'Sürüşdür, südü tök': 'Slide to pour the milk', 'Hazırdır, nuş olsun': 'Ready, enjoy', 'Özü töksün': 'Pour it for me',
  'Yenidən tök': 'Pour again', 'Kəsik': 'Pull-through', 'Rozetta': 'Rosetta',
  // kofe haqqında
  'Təzə üyüdülmüş dəndən 25–30 saniyəyə çəkilən qatı kofe. Üstündəki fındıqı krema dənin təzə olduğunu göstərir.': 'Strong coffee pulled in 25–30 seconds from freshly ground beans. The hazel-brown crema on top shows the beans are fresh.',
  'İkiqat espressonun üstünə isti su əlavə olunur. Dad yumşalır, aroma qalır; uzun içilən kofedir.': 'Hot water over a double espresso. The taste softens, the aroma stays; a coffee to sip slowly.',
  'Espresso, buxarda qızdırılmış süd və qalın köpük. Üstündə latte art, kənarında bir az kakao.': 'Espresso, steamed milk and thick foam. Latte art on top, a little cocoa at the rim.',
  'İkiqat espresso üzərinə nazik, parlaq mikroköpük. Süd var, amma kofenin dadı öndədir.': 'Thin, glossy microfoam over a double espresso. There is milk, but the coffee leads.',
  'Çox süd, az köpük. Yumşaq, yavaş içilən kofe; qatlar stəkanda görünür.': 'Lots of milk, little foam. A soft coffee to drink slowly; you can see the layers in the glass.',
  'Kapuçinonun böyük versiyası: ikiqat espresso, daha çox süd və hündür köpük papağı.': 'A big cappuccino: double espresso, more milk and a tall cap of foam.',
  'Espresso, qaymaq və vanil şəkəri birlikdə buxarla çalınır. Kremli və şirin; səkkiz dadı var.': 'Espresso, cream and vanilla sugar steamed and whipped together. Creamy and sweet; eight flavours.',
  'Lattenin üstündə şəkər yandırılır: qaşıqla qırılan karamel qabığı, altında yumşaq süd. Yanında peçenye.': 'Sugar is torched on top of a latte: a caramel crust you crack with a spoon, soft milk underneath. Served with a biscuit.',
  'Buz, tonik və üstündən yavaşca tökülən espresso. Acı, turş və köpüklü; yayın kofesi.': 'Ice, tonic and espresso poured slowly on top. Bitter, tart and fizzy; a summer coffee.',
  'Çizkeyk mussu, süd və espresso; içində manqo, üstündə yulaf peçenyesi. İçməli desert.': 'Cheesecake mousse, milk and espresso; mango inside, an oat biscuit on top. A dessert you drink.',
  'Altda karamel, ortada portağal suyu, üstdə espresso. Qatlar qarışmadan verilir, qarışdırıb için.': 'Caramel at the bottom, orange juice in the middle, espresso on top. Served in layers; stir before you drink.',
  'Bir top vanilli dondurma, üstünə isti espresso tökülür. Həm kofedir, həm desert.': 'A scoop of vanilla ice cream with hot espresso poured over it. Coffee and dessert at once.',
  'Şefin yeni yeməyi. Göstəricilər bir porsiya üçün təxminidir.': 'A new dish from the chef. Figures are estimates per portion.',
  'Səhər yeməyi bütün gün verilir. Göstəricilər bir porsiya üçün təxminidir.': 'Breakfast is served all day. Figures are estimates per portion.',
  'Bölüşmək və ya isinmək üçün. Göstəricilər bir porsiya üçün təxminidir.': 'For sharing or warming up. Figures are estimates per portion.',
  'Təzə göyərti və tərəvəzlə. Göstəricilər bir porsiya üçün təxminidir.': 'With fresh greens and vegetables. Figures are estimates per portion.',
  'İsti verilən doyumlu yeməklər. Göstəricilər bir porsiya üçün təxminidir.': 'Filling dishes served hot. Figures are estimates per portion.',
  'Kofenin yanına desert. Göstəricilər bir porsiya üçün təxminidir.': 'Dessert to go with your coffee. Figures are estimates per portion.',
  'Evdə hazırlanan limonad və çay. Göstəricilər bir stəkan üçün təxminidir.': 'House-made lemonade and tea. Figures are estimates per glass.',
  // test
  'Nə qədər güclü olsun?': 'How strong?', 'Yüngül': 'Light', 'Orta': 'Medium', 'Güclü': 'Strong', 'Süd olsun?': 'Milk?', 'Südsüz': 'No milk',
  'Bir az': 'A little', 'Çox süd': 'Lots of milk', 'İsti, yoxsa buzlu?': 'Hot or iced?', 'Şirinlik?': 'Sweetness?', 'Acı, təmiz': 'Bitter, clean',
  'Az şirin': 'A bit sweet', 'Desert kimi': 'Like dessert', 'Sənin kofen': 'Your coffee', '% uyğun': '% match', 'Bunlar da yaxındır:': 'These are close too:',
  'Kartını aç': 'Open its card', '↺ Yenidən': '↺ Start over', 'Geri': 'Back', '← Geri': '← Back',
  // masa
  'Masa': 'Book', 'ayırt': 'a table',
  'Çeki doldur, “Çapa ver” düyməsini bas. Kofeni də indi seçsən, oturanda hazır olar.': 'Fill in the receipt and press “Print”. Pick your coffee now and it will be ready when you sit down.',
  'Hər gün': 'Daily', 'Crescent Mall, Bakı': 'Crescent Mall, Baku', 'Zəng': 'Call', 'Masa sifarişi': 'Table booking', 'Ad': 'Name', 'adınız': 'your name',
  'Nəfər': 'Guests', 'Bir nəfər az': 'One guest fewer', 'Bir nəfər çox': 'One guest more', 'Tarix': 'Date', 'Saat': 'Time', 'Yer': 'Seat',
  'Fərqi yoxdur': 'No preference', 'Sakit yerdə': 'Somewhere quiet', 'Baristaya yaxın': 'Near the barista', 'Hər kəsə': 'For everyone', 'Kofe sonra': 'Coffee later',
  'Öncədən sifariş': 'Pre-order', 'Xidmət haqqı 10% hesaba əlavə olunur.': 'A 10% service charge is added to the bill.', 'Çapa ver': 'Print',
  'Nümunə': 'Demo', 'Bu gün': 'Today', 'Sabah': 'Tomorrow', 'Masanı kimin adına yazaq? Adınızı əlavə edin.': 'Whose name should the table go under? Add your name.',
  // footer
  'Xəritədə aç': 'Open in Maps', 'Hesaba 10% xidmət haqqı': '10% service charge on the bill',
  'Konsept dizayn, kafenin rəsmi saytı deyil. Şəkillər illüstrasiyadır. Qiymətlər Crescent Mall filialının menyusundandır, dekabr 2026.': 'Concept design, not the café’s official site. Images are illustrations. Prices are from the Crescent Mall branch’s menu, December 2026.',
};

/* yemək və içki adları: həm tam, həm mətn içində əvəz olunur */
const N = {
  'Trüfel Burger': 'Truffle Burger', 'Rokfeller Burger': 'Rockefeller Burger', '5ci Avenue Steyk': 'Fifth Avenue Steak', 'Limonlu sousda toyuq': 'Chicken in lemon sauce',
  'Forel, sitrus və yuzu': 'Trout, citrus and yuzu', 'Tribeca salatı': 'Tribeca salad', 'Broadway pate': 'Broadway pâté', 'Nyu-York səhər yeməyi': 'New York breakfast',
  'Səhər yeməyi seti, 2 nəfərlik': 'Breakfast set for 2', 'Yumurta Benedikt': 'Eggs Benedict', 'Kruasan Salmon': 'Salmon croissant', 'Ətli kruasan': 'Meat croissant',
  'Bekon və yumurta': 'Bacon and eggs', 'Şakşuka': 'Shakshuka', 'Pankeyk': 'Pancakes', 'Sirnik': 'Syrniki', 'Qranola': 'Granola', 'Yankis humus': 'Yankees hummus',
  'Yuxarı Manhetten': 'Upper Manhattan', 'Rokfeller fri': 'Rockefeller fries', 'Pendir lövhəsi': 'Cheese board', 'Endi Vorhol göbələk şorbası': 'Andy Warhol mushroom soup',
  'Gambino tomat şorbası': 'Gambino tomato soup', 'Vaşinqton şabalıd şorbası': 'Washington chestnut soup', 'Medison Garden': 'Madison Garden', 'Orqanik Soho': 'Organic Soho',
  'Uol Strit': 'Wall Street', 'Mərkəzi Park': 'Central Park', 'Boul': 'Bowl', 'Trump Steyk': 'Trump Steak', 'Staten Aylend ördəyi': 'Staten Island duck',
  'Vilyams Burger': 'Williams Burger', 'Vilyams bekon albalı': 'Williams bacon cherry', 'Çariston Burger': 'Charleston Burger', 'Park Avenyu ət': 'Park Avenue beef',
  'Çaynataun toyuğu': 'Chinatown chicken', 'Pizza Dörd Pendir': 'Four Cheese Pizza', 'Monro Brauni': 'Monroe Brownie', 'Nyu-York muss çizkeyk': 'New York mousse cheesecake',
  'Toffi çizkeyk': 'Toffee cheesecake', 'Lafayet fondan': 'Lafayette fondant', 'Ekler Bruklin': 'Brooklyn éclair', 'Vintur keyk': 'Vintur cake', 'Çia pudinq': 'Chia pudding',
  'Buşvik dondurması': 'Bushwick ice cream', 'Marakuya və sumaq': 'Passion fruit and sumac', 'Yuzu limonad': 'Yuzu lemonade', 'Şaftalı-bənövşə': 'Peach-violet',
  'Jasmin və manqo': 'Jasmine and mango', 'Liçi və qızılgül': 'Lychee and rose', 'Portağallı şokolad': 'Orange hot chocolate', 'Milkşeyk': 'Milkshake', 'Kofe Latte': 'Caffè Latte', 'Espresso Tonik': 'Espresso Tonic', 'Bambl Bi': 'Bumblebee',
  'Bananlı': 'Banana', 'Vanilli': 'Vanilla', 'Ballı': 'Honey', 'Şokoladlı': 'Chocolate', 'Ədviyyatlı': 'Spiced', 'Fındıqlı': 'Hazelnut', 'Zəncəfil-sarıkök': 'Ginger-turmeric',
  'bananlı': 'banana', 'vanilli': 'vanilla', 'ballı': 'honey', 'şokoladlı': 'chocolate', 'ədviyyatlı': 'spiced', 'şaftalı-bənövşə': 'peach-violet', 'fındıqlı': 'hazelnut', 'zəncəfil-sarıkök': 'ginger-turmeric',
};

/* tərkiblər: vergüllə ayrılmış siyahılar hissə-hissə tərcümə olunur */
const I = {
  'qara trüfel': 'black truffle', 'trüfel sousu': 'truffle sauce', '150 q kotlet': '150 g patty', 'kamamber pendiri': 'camembert', 'ikiqat mal əti kotleti': 'double beef patty',
  'ikiqat çedder': 'double cheddar', 'rokfeller sousu': 'Rockefeller sauce', 'aysberq': 'iceberg lettuce', 'tomat': 'tomato', 'fileto minyon': 'filet mignon',
  'balzamik karamel sousu': 'balsamic caramel sauce', 'parmezan': 'parmesan', 'rukkola': 'rocket', 'portağallı demi-qlas': 'orange demi-glace', 'qızılı kartof': 'golden potatoes',
  'çerri pomidor': 'cherry tomatoes', 'rostbif': 'roast beef', 'mozzarella': 'mozzarella', 'qaymaqlı əsas': 'cream base', 'mikroyaşıllar': 'microgreens', 'toyuq budu': 'chicken thigh',
  'ispanaq': 'spinach', 'yaşıl lobya': 'green beans', 'limonlu kərə yağı': 'lemon butter', 'forel': 'trout', 'yuzu yağı': 'yuzu oil', 'çerri': 'cherry tomatoes', 'ərik püresi': 'apricot purée',
  'krevet': 'shrimp', 'kalamar': 'squid', 'kapers': 'capers', 'portağal sousu': 'orange sauce', 'feta mussu': 'feta mousse', 'toyuq qaraciyəri': 'chicken liver', 'qırmızı çaxır': 'red wine',
  'albalılı soğan': 'sour cherry onions', 'krem pendirli simit': 'cream cheese bagel', 'hisə verilmiş qızılbalıq': 'smoked salmon', 'avokado': 'avocado', 'yumurta': 'egg', 'qızılbalıq': 'salmon',
  'trüfelli kərə yağı': 'truffle butter', 'paşot yumurta': 'poached egg', 'hollandez sousu': 'hollandaise', 'qaymaqlı pendir': 'cream cheese', 'hisə verilmiş ət': 'smoked beef',
  'trüfelli omlet': 'truffle omelette', 'sumaq': 'sumac', 'ağ tost': 'white toast', 'qayğanaq': 'scrambled eggs', 'yaşıl yağ': 'herb oil', 'bolqar bibəri': 'bell pepper', 'soğan': 'onion',
  'göyərti': 'herbs', 'vanilli pankeyk': 'vanilla pancakes', 'Nutella': 'Nutella', 'ağcaqayın siropu': 'maple syrup', 'marşmellou': 'marshmallow', 'krem çiz': 'cream cheese',
  'giləmeyvə sousu': 'berry sauce', 'fıstıq': 'pistachio', 'yulaf': 'oats', 'banan': 'banana', 'alma': 'apple', 'çia toxumu': 'chia seeds', 'badam lopaları': 'almond flakes',
  'noxud əzməsi': 'chickpea purée', 'paprika': 'paprika', 'limon qabığı': 'lemon zest', 'pita': 'pita', 'qurudulmuş tomatlı pendir mussu': 'sun-dried tomato cheese mousse',
  'zeytun tozu': 'olive dust', 'fri kartof': 'fries', 'trüfel yağı': 'truffle oil', 'bal-xardal sousu': 'honey mustard sauce', 'tartar sousu': 'tartare sauce', 'blu pendir': 'blue cheese',
  'kamamber': 'camembert', 'qril hallumi': 'grilled halloumi', 'əncir': 'fig', 'keşyu': 'cashews', 'şampinyon': 'champignons', 'kəvər': 'thyme', 'qaymaq': 'cream', 'pomidor': 'tomato',
  'tomat konfi': 'tomato confit', 'şabalıd': 'chestnut', 'qırmızı soğan': 'red onion', 'muskat qozu': 'nutmeg', 'miks salat': 'mixed leaves', 'yaşıl və qırmızı alma': 'green and red apple',
  'toxumlar': 'seeds', 'paprikalı toyuq': 'paprika chicken', 'kinoa': 'quinoa', 'gül kələm': 'cauliflower', 'ribay əti': 'ribeye', 'küncüt sousu': 'sesame sauce',
  'hisə verilmiş ördək': 'smoked duck', 'albalı sousu': 'sour cherry sauce', 'narşərab': 'pomegranate molasses', 'humus': 'hummus', 'zeytun': 'olives', 'rəngli bibər': 'mixed peppers',
  'qarğıdalı': 'corn', 'ribay 250 q': 'ribeye 250 g', 'tərəvəzlər': 'vegetables', 'BBQ və tartar sousu': 'BBQ and tartare sauce', 'ördək filesi': 'duck breast', '5 pita': '5 pitas',
  'yaşıl soğan': 'spring onion', 'xiyar': 'cucumber', 'mal əti kotleti': 'beef patty', 'çedder': 'cheddar', 'şefin sousu': 'chef’s sauce', 'kartof fri': 'fries', 'bekon': 'bacon',
  'albalı': 'sour cherry', 'xırtıldayan toyuq filesi': 'crispy chicken breast', 'ribay': 'ribeye', 'göbələk': 'mushrooms', 'soya və barbekyu sousu': 'soy and barbecue sauce',
  'toyuq filesi': 'chicken breast', 'brokkoli': 'broccoli', 'svit çili sousu': 'sweet chilli sauce', 'pizza sousu': 'pizza sauce', 'Belçika şokoladlı keks': 'Belgian chocolate cake',
  'dondurma': 'ice cream', 'yeməli qızıl və gümüş': 'edible gold and silver', 'krambl': 'crumble', 'krem': 'cream', 'mövsümi giləmeyvə': 'seasonal berries', 'qozlu keyk': 'walnut cake',
  'manqo-marakuya sousu': 'mango-passion fruit sauce', 'soya südü': 'soy milk', 'şaftalı siropu': 'peach syrup', 'banan və ya giləmeyvə': 'banana or berries',
  'karamel və ya şokolad sousu': 'caramel or chocolate sauce', 'espresso': 'espresso', 'isti su': 'hot water', 'süd': 'milk', 'köpük': 'foam', 'ikiqat espresso': 'double espresso',
  'nazik köpük': 'thin foam', 'çox süd': 'lots of milk', 'böyük fincan': 'large cup', 'vanil': 'vanilla', 'bal': 'honey', 'şokolad': 'chocolate', 'ədviyyat': 'spice',
  'şaftalı-bənövşə': 'peach-violet', 'fındıq…': 'hazelnut…', 'peçenye ilə': 'with a biscuit', 'buzlu': 'iced', 'espresso və tonik': 'espresso and tonic', 'çizkeyk mussu': 'cheesecake mousse',
  'yulaf peçenyesi': 'oat biscuit', 'manqo': 'mango', 'karamel': 'caramel', 'portağal suyu': 'orange juice', 'dondurma üstündə espresso': 'espresso over ice cream', 'qreypfrut': 'grapefruit',
  'marakuya': 'passion fruit', 'limon': 'lemon', 'portağal': 'orange', 'tonik': 'tonic', 'qazlı su': 'sparkling water', 'yuzu': 'yuzu', 'kivi': 'kiwi', 'ananas': 'pineapple',
  'şaftalı': 'peach', 'bənövşə': 'violet', 'buzlu çay': 'iced tea', 'isti şokolad': 'hot chocolate', 'çiyələk': 'strawberry', 'ikiqat espresso 5.00 ₼': 'double espresso 5.00 ₼',
};

const M = { yanvar: 'January', fevral: 'February', mart: 'March', aprel: 'April', may: 'May', iyun: 'June', iyul: 'July', avqust: 'August', sentyabr: 'September', oktyabr: 'October', noyabr: 'November', dekabr: 'December' };
const W = { 'bazar ertəsi': 'Monday', 'çərşənbə axşamı': 'Tuesday', 'çərşənbə': 'Wednesday', 'cümə axşamı': 'Thursday', 'cümə': 'Friday', 'şənbə': 'Saturday', 'bazar': 'Sunday' };
const SEAT = { 'sakit yerdə': 'somewhere quiet', 'baristaya yaxın': 'near the barista' };

const names = Object.entries(N).sort((a, b) => b[0].length - a[0].length);
const one = s => T[s] ?? N[s] ?? I[s];
const sub = s => { for (const [a, b] of names) if (s.includes(a)) s = s.split(a).join(b); return s; };

const R = [
  [/^(\d+) (\S+), (.+)$/, (m, d, mo, w) => M[mo] && W[w] ? `${d} ${M[mo]}, ${W[w]}` : m],
  [/^Cild (\S+) · (\S+)$/, (m, a, b) => `Vol. ${a} · ${b}`],
  [/^(\d+) ad · (.+)$/, (m, a, b) => `${a} items · ${b}`],
  [/^Sual (\d+) \/ (\d+)$/, (m, a, b) => `Question ${a} / ${b}`],
  [/^(.+) · (\d+ \/ \d+)$/, (m, a, b) => one(a) ? `${one(a)} · ${b}` : m],
  [/^(.+): 5-dən (\d+)$/, (m, a, b) => `${one(a) || a}: ${b} of 5`],
  [/^(.+), ([\d.]+ ₼): ətraflı$/, (m, a, b) => `${tr(a)}, ${b}: details`],
  [/^(.+) raf, ([\d.]+ ₼): rafını yığ$/, (m, a, b) => `${tr(a)} raf, ${b}: build your raf`],
  [/^(.+): ətraflı$/, (m, a) => `${tr(a)}: details`],
  [/^~(\d+) mq$/, (m, a) => `~${a} mg`],
  [/^~?(\d+) q$/, m => m.replace(/ q$/, ' g')],
  [/^(.+), (\d+) nəfər · (.+?), (\d+:\d+)(?:, (.+?))?\.(?: (\d+) (.+?) masada gözləyəcək\.)? Nümunədir: masa ayrılmadı, kafeyə heç nə getmədi\.$/,
    (m, who, n, d, t, seat, cn, c) => `${who}, ${n} ${n === '1' ? 'guest' : 'guests'} · ${one(d) || tr(d)}, ${t}${seat ? ', ' + (SEAT[seat] || seat) : ''}.${cn ? ` ${cn} × ${sub(c)} will be waiting at the table.` : ''} This is a demo: no table was booked and nothing was sent to the café.`],
  [/^Buzlu (.+) raf( [\d.]+)?$/, (m, a, p) => `Iced ${sub(a)} raf${p || ''}`],
];

function tr(s) {
  if (!/[A-Za-zƏəİıŞşÇçĞğÖöÜü]/.test(s)) return s;
  const h = one(s); if (h !== undefined) return h;
  if (s.includes(',')) { const p = s.split(/,\s*/); if (p.every(x => one(x) !== undefined)) return p.map(one).join(', '); }
  for (const [re, f] of R) if (re.test(s)) { const o = s.replace(re, f); if (o !== s) return o; }
  return sub(s);
}
const trWs = s => { const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); if (!m[2]) return s; const o = tr(m[2]); return o === m[2] ? s : m[1] + o + m[3]; };

const ATTR = ['alt', 'aria-label', 'placeholder', 'title', 'content'];
const skip = el => !el || el.closest('script,style,[data-notr]');
const doText = n => { if (skip(n.parentElement)) return; const o = trWs(n.nodeValue); if (o !== n.nodeValue) n.nodeValue = o; };
const doEl = el => { if (skip(el)) return; for (const a of ATTR) { const v = el.getAttribute(a); if (v) { const o = trWs(v); if (o !== v) el.setAttribute(a, o); } } };
const walk = root => {
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  doEl(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? doText(n) : doEl(n);
};

walk(document.head); walk(document.body);
document.title = trWs(document.title);
new MutationObserver(ms => { for (const m of ms) {
  if (m.type === 'characterData') doText(m.target);
  else if (m.type === 'attributes') doEl(m.target);
  else m.addedNodes.forEach(walk);
} }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
})();
