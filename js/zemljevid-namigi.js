/* Zemljevid sveta: podatki in besedila za igro Skrivnostna država (js/zemljevid-novo.js). Tu je Evropa (47 držav igre) in vsa pravila; ostali svet doda js/zemljevid-namigi-svet.js.

   POLJA: rod = ime v rodilniku (»zahodno od Avstrije«), pr = prebivalci v tisočih (igra jih ne pokaže, samo izpusti zelo majhne sosede), morje = '' pomeni brez morja,
   jez = uradni jeziki, vrh = [ime, višina v metrih], brez = mejna država samo prek čezmorskega ozemlja (se ne šteje),
   fora = zabaven namig, ki velja samo za to državo,
   del = del Evrope (S, SR, Z, V, J, JV), znan = znamenitost (s + na začetku, kadar je v množini: »Tam so …«),
   kraj = večje mesto, ki ni glavno, oseba = znana oseba, rojena na ozemlju današnje države (»Tam se je …«). Reke so v NAMIGI_REKE.
   Sosede niso tu: igra jih prebere z zemljevida (js/svet-50m.js).

   VIRI (pregledano 27. 12. 2026):
   - prebivalci: Eurostat, demo_gind, 1. 1. 2026 (Turčija 1. 1. 2025); Belorusija, BiH, Kosovo, Rusija in Ukrajina: Svetovna banka, SP.POP.TOTL, 2025.
     Vatikan (manj kot tisoč) ni v nobeni od obeh zbirk. Eurostat in Svetovna banka se po zaokrožitvi ujemata povsod razen pri Cipru.
   - najvišji vrhovi: Wikidata (P610) in slovenska Wikipedija, Seznam najvišjih vrhov evropskih držav; dodatno CIA World Factbook in angleška Wikipedija
   - uradni jeziki: Wikidata (P37) in zbirka world-countries (mledoze); dodatno CIA World Factbook
   - morje: world-countries (landlocked) in angleška Wikipedija (Landlocked country); imena morij: CIA World Factbook (Location) in splošni atlas
   - deli Evrope: poimenovanje po učnem načrtu za geografijo (gov.si, 2011 in 2025); razporeditev držav je šolsko običajna, meje pa niso povsod enake (glej dogovore)
   - znamenitosti: vsaka preverjena v Wikidata (P17, država) in v opisu na angleški Wikipediji
   - večja mesta in rojstni kraji oseb: Wikidata (P17 mesta, P19 osebe in P17 rojstnega kraja; velja današnja država)
   - reke: Wikidata (P17); ročno dodani Ukrajina pri Donavi ter Švedska in Finska pri reki Torne (mejni reki)
   - sosede z zemljevida so primerjane z world-countries (borders) in CIA World Factbook (Land boundaries)

   - zabavni namigi (fora) in LASTNOSTI (evro od 1. 1. 2026 tudi Bolgarija, zastave, kralji, morja): splošno znano, zapisal Claudio; Nino naj jih pregleda

   DOGOVORI PRI SPORNIH PODATKIH:
   - Francija ima 8 sosed (samo v Evropi, brez Brazilije in Surinama). Španija ima 3 (brez Gibraltarja in meje z Marokom pri Ceuti in Melilli).
     Danska ima 1 (brez otočka Hans na meji s Kanado). Rusija ima 14 (tudi v Aziji in prek Kaliningrada).
   - Kosovo je samostojna država, zato ima Srbija najvišji vrh Midžor in 8 sosed.
     Najvišji vrh Kosova je po novejših meritvah Velika Rudoka (starejši viri: Đeravica, 2656 m).
   - Najvišji vrh Španije je Teide (Kanarski otoki), Portugalske Pico (Azori), Nizozemske Vaalserberg (samo evropski del), Danske Møllehøj (brez Grenlandije).
     Mont Blanc velja za najvišji vrh Francije in Italije (meja na vrhu je sporna); višina se z ledom spreminja, zapisana je 4807 m.
   - Ciper: prebivalci so šteti brez severnega dela (cel otok ima okoli 1,4 milijona).
   - Ukrajina: število prebivalcev je zaradi vojne samo ocena.
   - Osebe so vezane na ozemlje današnje države, ne na narodnost: mati Terezija (Skopje), Ivo Andrić (Bosna in Hercegovina), Marc Chagall (Belorusija).
   - Deli Evrope: Estonija, Latvija in Litva so v Vzhodni Evropi (drugod tudi v Severni), Hrvaška in Romunija v Jugovzhodni (tudi v Srednji ali Vzhodni),
     Grčija v Južni (tudi v Jugovzhodni), Danska v Severni, Nemčija v Srednji.
   - Gora Matterhorn stoji na meji Švice in Italije; namig velja za Švico, zato Italija nanjo nima kartice.
   - Rusija leži v Evropi in Aziji. Turčija tudi, vendar večinoma v Aziji, zato je ne iščemo. */
const NAMIGI_PODATKI = {
  al: { rod: 'Albanije', pr: 2336, morje: 'Jadransko in Jonsko morje', jez: ['albanščina'], vrh: ['Veliki Korab', 2764], del: 'JV', znan: 'mesto Berat, mesto tisočerih oken', kraj: 'Drač', oseba: 'rodil pisatelj Ismail Kadare', fora: 'Na rdeči zastavi je črn dvoglavi orel.' },
  ad: { rod: 'Andore', pr: 89, morje: '', jez: ['katalonščina'], vrh: ['Coma Pedrosa', 2942], del: 'J', znan: 'smučišče Grandvalira' },
  at: { rod: 'Avstrije', pr: 9216, morje: '', jez: ['nemščina'], vrh: ['Veliki Klek (Grossglockner)', 3798], del: 'SR', znan: 'dvorec Schönbrunn', kraj: 'Gradec', oseba: 'rodil skladatelj Wolfgang Amadeus Mozart', fora: 'Od tam so Mozartove kroglice.' },
  be: { rod: 'Belgije', pr: 11955, morje: 'Severno morje', jez: ['nizozemščina', 'francoščina', 'nemščina'], vrh: ['Signal de Botrange', 694], del: 'Z', znan: 'Atomium, stavba v obliki atoma', kraj: 'Antwerpen', oseba: 'rodil Adolphe Sax, izumitelj saksofona', fora: 'Od tam so Smrkci, znana pa je tudi po vafljih.' },
  by: { rod: 'Belorusije', pr: 9083, morje: '', jez: ['beloruščina', 'ruščina'], vrh: ['Dzeržinska gora', 345], del: 'V', znan: 'grad Mir', kraj: 'Gomel', oseba: 'rodil slikar Marc Chagall', fora: 'Na zastavi ima ob robu rdeč vzorec, kot bi bil vezen.' },
  bg: { rod: 'Bolgarije', pr: 6423, morje: 'Črno morje', jez: ['bolgarščina'], vrh: ['Musala', 2925], del: 'JV', znan: 'Rilski samostan', kraj: 'Plovdiv', oseba: 'rodil narodni junak Vasil Levski', fora: 'Znana je po vrtnicah in rožnem olju.' },
  ba: { rod: 'Bosne in Hercegovine', pr: 3140, morje: 'Jadransko morje', jez: ['bosanščina', 'hrvaščina', 'srbščina'], vrh: ['Maglić', 2386], del: 'JV', znan: 'Stari most v Mostarju', kraj: 'Banjaluka', oseba: 'rodil pisatelj Ivo Andrić', fora: 'V glavnem mestu so bile zimske olimpijske igre leta 1984.' },
  cy: { rod: 'Cipra', pr: 997, morje: 'Sredozemsko morje', jez: ['grščina', 'turščina'], vrh: ['Olimp (na Cipru)', 1952], del: 'J', znan: 'Afroditina skala', kraj: 'Limassol' },
  dk: { rod: 'Danske', pr: 6026, morje: 'Severno in Baltsko morje', jez: ['danščina'], vrh: ['Møllehøj', 171], del: 'S', znan: 'kip Male morske deklice', kraj: 'Aarhus', oseba: 'rodil pravljičar Hans Christian Andersen', fora: 'Tam so izumili kocke LEGO.' },
  ee: { rod: 'Estonije', pr: 1361, morje: 'Baltsko morje', jez: ['estonščina'], vrh: ['Suur Munamägi', 318], del: 'V', znan: 'otok Saaremaa', kraj: 'Tartu', oseba: 'rodil šahist Paul Keres', fora: 'Tam lahko odrasli že od leta 2005 volijo po internetu.' },
  fi: { rod: 'Finske', pr: 5653, morje: 'Baltsko morje', jez: ['finščina', 'švedščina'], vrh: ['Halti', 1324], del: 'S', znan: 'Božičkova vas v mestu Rovaniemi', kraj: 'Tampere', oseba: 'rodila Tove Jansson, avtorica Muminov', fora: 'Od tam so Mumini, tam pa ima vas tudi Božiček.' },
  fr: { rod: 'Francije', pr: 69112, morje: 'Atlantski ocean in Sredozemsko morje', jez: ['francoščina'], vrh: ['Mont Blanc', 4807], brez: ['br', 'sr'], del: 'Z', znan: 'Eifflov stolp', kraj: 'Marseille', oseba: 'rodil pisatelj Jules Verne', fora: 'Znana je po bagetah in kolesarski dirki Tour.' },
  gr: { rod: 'Grčije', pr: 10367, morje: 'Egejsko in Jonsko morje', jez: ['grščina'], vrh: ['Olimp', 2917], del: 'J', znan: 'starodavna Akropola', kraj: 'Solun', oseba: 'rodil matematik Pitagora', fora: 'Tam so bile prve olimpijske igre.' },
  hr: { rod: 'Hrvaške', pr: 3876, morje: 'Jadransko morje', jez: ['hrvaščina'], vrh: ['Dinara', 1831], del: 'JV', znan: '+Plitviška jezera', kraj: 'Split', oseba: 'rodila pisateljica Ivana Brlić-Mažuranić', fora: 'Nogometaši imajo na dresih rdeče-bele kvadratke.' },
  ie: { rod: 'Irske', pr: 5511, morje: 'Atlantski ocean in Irsko morje', jez: ['irščina', 'angleščina'], vrh: ['Carrauntoohil', 1039], del: 'Z', znan: '+Moherski klifi, visoke stene nad morjem', kraj: 'Cork', oseba: 'rodil Jonathan Swift, avtor Guliverjevih potovanj', fora: 'Njen znak je triperesna deteljica.' },
  is: { rod: 'Islandije', pr: 394, morje: 'Atlantski ocean', jez: ['islandščina'], vrh: ['Hvannadalshnúkur', 2110], del: 'S', znan: 'gejzir Geysir', kraj: 'Akureyri', oseba: 'rodil pisatelj Halldór Laxness', fora: 'Znana je po vulkanih in gejzirjih.' },
  it: { rod: 'Italije', pr: 58943, morje: 'Sredozemsko in Jadransko morje', jez: ['italijanščina'], vrh: ['Mont Blanc', 4807], del: 'J', znan: 'poševni stolp v Pisi', kraj: 'Milano', oseba: 'rodil umetnik in izumitelj Leonardo da Vinci', fora: 'Na zemljevidu je podobna škornju.' },
  xk: { rod: 'Kosova', pr: 1584, morje: '', jez: ['albanščina', 'srbščina'], vrh: ['Velika Rudoka', 2658], del: 'JV', znan: 'staro mesto Prizren', kraj: 'Peć', oseba: 'rodil politik Ibrahim Rugova', fora: 'Na modri zastavi je obris države s šestimi zvezdami.' },
  lv: { rod: 'Latvije', pr: 1845, morje: 'Baltsko morje', jez: ['latvijščina'], vrh: ['Gaiziņkalns', 312], del: 'V', znan: 'zelo širok slap Ventas rumba', kraj: 'Daugavpils', oseba: 'rodil Jacob Davis, eden od izumiteljev kavbojk', fora: 'Zastava je temno rdeča z belo črto na sredini.' },
  li: { rod: 'Lihtenštajna', pr: 41, morje: '', jez: ['nemščina'], vrh: ['Grauspitz', 2599], del: 'SR', znan: 'gora Vorder Grauspitz' },
  lt: { rod: 'Litve', pr: 2888, morje: 'Baltsko morje', jez: ['litovščina'], vrh: ['Aukštojas', 294], del: 'V', znan: 'Hrib križev', kraj: 'Kaunas', oseba: 'rodil slikar in skladatelj Čiurlionis', fora: 'Najbolj priljubljen šport je tam košarka.' },
  lu: { rod: 'Luksemburga', pr: 691, morje: '', jez: ['luksemburščina', 'francoščina', 'nemščina'], vrh: ['Kneiff', 560], del: 'Z', znan: 'grad Vianden' },
  hu: { rod: 'Madžarske', pr: 9488, morje: '', jez: ['madžarščina'], vrh: ['Kékes', 1014], del: 'SR', znan: 'Blatno jezero (Balaton)', kraj: 'Debrecen', oseba: 'rodil Ernő Rubik, izumitelj Rubikove kocke', fora: 'Od tam sta golaž in Rubikova kocka.' },
  mt: { rod: 'Malte', pr: 588, morje: 'Sredozemsko morje', jez: ['malteščina', 'angleščina'], vrh: ['Ta’ Dmejrek', 253], del: 'J', znan: '+templji Ġgantija' },
  md: { rod: 'Moldavije', pr: 2366, morje: '', jez: ['romunščina'], vrh: ['Bălănești', 430], del: 'V', znan: 'skalni samostan Orheiul Vechi', kraj: 'Bălți', oseba: 'rodila operna pevka Maria Cebotari', fora: 'Pod zemljo ima ogromne vinske kleti.' },
  mc: { rod: 'Monaka', pr: 39, morje: 'Sredozemsko morje', jez: ['francoščina'], vrh: ['Chemin des Révoires', 162], del: 'Z', znan: 'dirkališče formule 1 po mestnih ulicah' },
  de: { rod: 'Nemčije', pr: 83467, morje: 'Severno in Baltsko morje', jez: ['nemščina'], vrh: ['Zugspitze', 2962], del: 'SR', znan: 'grad Neuschwanstein', kraj: 'Hamburg', oseba: 'rodil skladatelj Ludwig van Beethoven', fora: 'Od tam so pravljice bratov Grimm.' },
  nl: { rod: 'Nizozemske', pr: 18130, morje: 'Severno morje', jez: ['nizozemščina'], vrh: ['Vaalserberg', 322], del: 'Z', znan: '+mlini na veter v Kinderdijku', kraj: 'Rotterdam', oseba: 'rodil slikar Vincent van Gogh', fora: 'Znana je po tulipanih, mlinih na veter in coklah.' },
  no: { rod: 'Norveške', pr: 5627, morje: 'Severno in Norveško morje', jez: ['norveščina'], vrh: ['Galdhøpiggen', 2469], del: 'S', znan: 'zaliv Geirangerfjord', kraj: 'Bergen', oseba: 'rodil polarni raziskovalec Roald Amundsen', fora: 'Znana je po fjordih in smučarskih tekačih.' },
  pl: { rod: 'Poljske', pr: 36333, morje: 'Baltsko morje', jez: ['poljščina'], vrh: ['Rysy', 2499], del: 'SR', znan: 'grad Wawel v Krakovu', kraj: 'Gdansk', oseba: 'rodila znanstvenica Marie Curie', fora: 'Od tam je astronom Nikolaj Kopernik.' },
  pt: { rod: 'Portugalske', pr: 11424, morje: 'Atlantski ocean', jez: ['portugalščina'], vrh: ['Pico (na Azorih)', 2351], del: 'J', znan: 'rt Roca, najzahodnejša točka celinske Evrope', kraj: 'Porto', oseba: 'rodil pomorščak Vasco da Gama', fora: 'Od tam je nogometaš Cristiano Ronaldo.' },
  ro: { rod: 'Romunije', pr: 19041, morje: 'Črno morje', jez: ['romunščina'], vrh: ['Moldoveanu', 2544], del: 'JV', znan: 'grad Bran, znan kot Drakulov grad', kraj: 'Cluj-Napoca', oseba: 'rodila telovadka Nadia Comăneci', fora: 'Tam je grad, ki ga povezujejo z grofom Drakulo.' },
  ru: { rod: 'Rusije', pr: 143513, morje: 'Baltsko morje, Črno morje in druga', jez: ['ruščina'], vrh: ['Elbrus', 5642], del: 'V', znan: 'Rdeči trg', kraj: 'Sankt Peterburg', oseba: 'rodil Jurij Gagarin, prvi človek v vesolju', fora: 'Je največja država na svetu.' },
  sm: { rod: 'San Marina', pr: 34, morje: '', jez: ['italijanščina'], vrh: ['Monte Titano', 739], del: 'J', znan: 'gora Monte Titano' },
  mk: { rod: 'Severne Makedonije', pr: 1819, morje: '', jez: ['makedonščina', 'albanščina'], vrh: ['Veliki Korab', 2764], del: 'JV', znan: 'mesto Ohrid ob Ohridskem jezeru', kraj: 'Bitola', oseba: 'rodila mati Terezija', fora: 'Na rdeči zastavi je rumeno sonce.' },
  sk: { rod: 'Slovaške', pr: 5409, morje: '', jez: ['slovaščina'], vrh: ['Gerlachovský štít', 2655], del: 'SR', znan: 'Spiški grad', kraj: 'Košice', oseba: 'rodil letalec in astronom Milan Rastislav Štefánik', fora: 'Od tam je kolesar Peter Sagan.' },
  si: { rod: 'Slovenije', pr: 2135, morje: 'Jadransko morje', jez: ['slovenščina'], vrh: ['Triglav', 2864], del: 'SR', znan: 'Blejsko jezero', kraj: 'Maribor', oseba: 'rodil pesnik France Prešeren' },
  rs: { rod: 'Srbije', pr: 6532, morje: '', jez: ['srbščina'], vrh: ['Midžor', 2169], del: 'JV', znan: '+skalni stolpi Đavolja varoš', kraj: 'Novi Sad', oseba: 'rodil izumitelj Mihajlo Pupin', fora: 'Od tam je tenisač Novak Đoković.' },
  tr: { rod: 'Turčije', pr: 85665, morje: 'Sredozemsko, Egejsko in Črno morje', jez: ['turščina'], vrh: ['Ararat', 5137], del: 'JV', znan: 'pokrajina Kapadokija', kraj: 'Carigrad (Istanbul)' },
  ua: { rod: 'Ukrajine', pr: 38980, morje: 'Črno in Azovsko morje', jez: ['ukrajinščina'], vrh: ['Goverla', 2061], del: 'V', znan: '+Potemkinove stopnice v Odesi', kraj: 'Harkov', oseba: 'rodil pesnik Taras Ševčenko', fora: 'Zastava je kot modro nebo nad žitnim poljem.' },
  va: { rod: 'Vatikana', pr: .8, morje: '', jez: ['italijanščina'], vrh: ['Vatikanski grič', 75], del: 'J', znan: 'bazilika svetega Petra' },
  gb: { rod: 'Združenega kraljestva', pr: 69554, morje: 'Atlantski ocean in Severno morje', jez: ['angleščina'], vrh: ['Ben Nevis', 1345], del: 'Z', znan: 'kamniti krog Stonehenge', kraj: 'Manchester', oseba: 'rodil pisatelj William Shakespeare', fora: 'Od tam je Harry Potter.' },
  cz: { rod: 'Češke', pr: 10916, morje: '', jez: ['češčina'], vrh: ['Sněžka', 1603], del: 'SR', znan: 'Karlov most', kraj: 'Brno', oseba: 'rodil učitelj Jan Amos Komenský', fora: 'Od tam je risani junak Krtek.' },
  me: { rod: 'Črne gore', pr: 623, morje: 'Jadransko morje', jez: ['črnogorščina'], vrh: ['Zla Kolata', 2534], del: 'JV', znan: 'zaliv Boka Kotorska', kraj: 'Nikšić', oseba: 'rodil pesnik in vladar Petar Petrović Njegoš', fora: 'Tam je otoček Sveti Štefan.' },
  es: { rod: 'Španije', pr: 49590, morje: 'Sredozemsko morje in Atlantski ocean', jez: ['španščina'], vrh: ['Teide (na Kanarskih otokih)', 3715], del: 'J', znan: 'cerkev Sagrada Família', kraj: 'Barcelona', oseba: 'rodil slikar Pablo Picasso', fora: 'Znana je po plesu flamenko in jedi paella.' },
  se: { rod: 'Švedske', pr: 10606, morje: 'Baltsko in Severno morje', jez: ['švedščina'], vrh: ['Kebnekaise', 2097], del: 'S', znan: 'ledeni hotel v kraju Jukkasjärvi', kraj: 'Göteborg', oseba: 'rodila Astrid Lindgren, avtorica Pike Nogavičke', fora: 'Od tam sta Pika Nogavička in trgovina IKEA.' },
  ch: { rod: 'Švice', pr: 9124, morje: '', jez: ['nemščina', 'francoščina', 'italijanščina', 'retoromanščina'], vrh: ['Dufourspitze (Monte Rosa)', 4634], del: 'SR', znan: 'gora Matterhorn', kraj: 'Zürich', oseba: 'rodil Henri Dunant, ustanovitelj Rdečega križa', fora: 'Znana je po urah, čokoladi in siru z luknjami.' },
};

/* reke: v katerih državah teče (tudi po meji) */
const NAMIGI_REKE = {
  'Donava': 'de at sk hu hr rs ro bg md ua',
  'Ren': 'ch li at de fr nl',
  'Sava': 'si hr ba rs',
  'Drava': 'it at si hr hu',
  'Drina': 'ba rs',
  'Visla': 'pl',
  'Odra': 'cz pl de',
  'Laba': 'cz de',
  'Dneper': 'ru by ua',
  'Volga': 'ru',
  'Daugava': 'lv by ru',
  'Njemen': 'by lt ru',
  'Maas': 'fr be nl',
  'Šelda': 'fr be nl',
  'Sena': 'fr',
  'Temza': 'gb',
  'Shannon': 'ie',
  'Tajo': 'es pt',
  'Duero': 'es pt',
  'Ebro': 'es',
  'Pad': 'it',
  'Tibera': 'it',
  'Vardar': 'mk gr',
  'Marica': 'bg gr tr',
  'Struma': 'bg gr',
  'Črni Drim': 'mk al',
  'Beli Drim': 'xk al',
  'Glomma': 'no',
  'Torne': 'se fi',
  'Kemijoki': 'fi',
  'Dalälven': 'se',
  'Gudenå': 'dk',
  'Narva': 'ee ru',
  'Tara': 'me ba',
  'Dnester': 'ua md',
  'Prut': 'ua ro md',
  'Vltava': 'cz',
  'Váh': 'sk',
  'Tisa': 'ua ro sk hu rs',
  'Rona': 'ch fr',
  'Mozela': 'fr lu de',
  'Þjórsá': 'is',
  'Neretva': 'ba hr',
};

/* LASTNOSTI: široki namigi, ki veljajo za več držav. da = velja, morda = ni jasno (del države, druga razdelitev Evrope, barva v grbu ...):
   pri »morda« namig nikoli ne velja za napako in ga iskana država ne dobi. ne = namig za države, za katere lastnost ne velja (če manjka, ga ni).
   Lega glede na Slovenijo je izračunana z zemljevida (največji del države, vsa država onkraj sredine Slovenije). */
const NAMIGI_LASTNOSTI = {
  sever: { ikona: '⬆️', namig: 'Leži severneje od Slovenije.', zakaj: 'ne leži severneje od Slovenije', da: 'gb se sk pl no nl lu lt li lv ie is de fi ee dk cz be by at', morda: 'si ua ch ru ro md hu fr' },
  jug: { ikona: '⬇️', namig: 'Leži južneje od Slovenije.', zakaj: 'ne leži južneje od Slovenije', da: 'va tr es rs sm pt me mc mt mk xk gr cy bg ba ad al', morda: 'si ch ro md it hu fr hr' },
  vzhod: { ikona: '➡️', namig: 'Leži vzhodneje od Slovenije.', zakaj: 'ne leži vzhodneje od Slovenije', da: 'ua tr sk rs ru ro me md mk lt lv xk hu gr fi ee cy bg ba by al', morda: 'si se pl no cz hr at it' },
  zahod: { ikona: '⬅️', namig: 'Leži zahodneje od Slovenije.', zakaj: 'ne leži zahodneje od Slovenije', da: 'va gb ch es sm pt nl mc mt lu li ie is de fr dk be ad', morda: 'si it cz at hr no se' },
  morje: { ikona: '🌊', namig: 'Ima morje.', ne: 'Nima morja.', zakaj: 'nima morja', zakajNe: 'ima morje', da: '', morda: '' },
  baltik: { ikona: '🌊', namig: 'Ima obalo ob Baltskem morju.', zakaj: 'ne leži ob Baltskem morju', da: 'dk de pl lt lv ee ru fi se', morda: '' },
  jadran: { ikona: '🌊', namig: 'Ima obalo ob Jadranskem morju.', zakaj: 'ne leži ob Jadranskem morju', da: 'it si hr ba me al', morda: '' },
  crno: { ikona: '🌊', namig: 'Ima obalo ob Črnem morju.', zakaj: 'ne leži ob Črnem morju', da: 'bg ro ua ru tr', morda: '' },
  severno: { ikona: '🌊', namig: 'Ima obalo ob Severnem morju.', zakaj: 'ne leži ob Severnem morju', da: 'gb be nl de dk no fr', morda: 'se' },
  atlantik: { ikona: '🌊', namig: 'Ima obalo ob Atlantskem oceanu.', zakaj: 'ne leži ob Atlantskem oceanu', da: 'pt es fr ie gb is', morda: 'no nl be de dk' },
  otok: { ikona: '🏝️', namig: 'Leži na otoku.', zakaj: 'ne leži na otoku', da: 'is ie gb cy mt', morda: 'dk' },
  eu: { ikona: '🇪🇺', namig: 'Je v Evropski uniji.', ne: 'Ni v Evropski uniji.', zakaj: 'ni v Evropski uniji', zakajNe: 'je v Evropski uniji', da: 'at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se', morda: '' },
  evro: { ikona: '💶', namig: 'Tam plačujejo z evrom.', ne: 'Tam ne plačujejo z evrom.', zakaj: 'nima evra', zakajNe: 'ima evro', da: 'at be bg hr cy ee fi fr de gr ie it lv lt lu mt nl pt sk si es me xk ad mc sm va', morda: '' },
  rdeca: { ikona: '🚩', namig: 'Na zastavi ima rdečo barvo.', ne: 'Na zastavi nima rdeče barve.', zakaj: 'na zastavi nima rdeče barve', zakajNe: 'ima na zastavi rdečo barvo', da: 'al ad at be bg by ch cz de dk es fr gb hr hu is it li lt lu lv mc md me mk mt nl no pl pt ro rs ru si sk tr', morda: 'sm va cy' },
  slov: { ikona: '💬', namig: 'Tam govorijo slovanski jezik, soroden slovenščini.', zakaj: 'nima slovanskega jezika', da: 'pl cz sk si hr ba rs me mk bg ua ru by', morda: 'xk md lv ee lt' },
  kralj: { ikona: '👑', namig: 'Tam imajo kralja ali kraljico.', zakaj: 'nima kralja', da: 'gb es nl be dk no se', morda: 'lu mc li ad va' },
  jugo: { ikona: '🧩', namig: 'Nekoč je bila v isti državi kot Slovenija: v Jugoslaviji.', zakaj: 'ni del nekdanje Jugoslavije', da: 'si hr ba rs me mk xk', morda: '' },
};
/* deli Evrope se v virih razlikujejo: tu dotik ne velja za napako */
const NAMIGI_DEL_TUDI = { ee: 'S', lv: 'S', lt: 'S', gb: 'S', ie: 'S', hr: 'SR J', ro: 'V SR', gr: 'JV', bg: 'V J', al: 'J', ba: 'J', me: 'J', mk: 'J', rs: 'J', xk: 'J', de: 'Z', at: 'Z', ch: 'Z', li: 'Z', si: 'J JV', pl: 'V', cz: 'V', sk: 'V', hu: 'V', md: 'JV', cy: 'JV', tr: 'J', mc: 'J', fr: 'J' };
/* osebe, ki jih učenci od 3. do 5. razreda lahko poznajo; druge so samo na kartici */
const NAMIGI_OSEBE = 'at be ch de dk es fi fr gb gr hu it mk nl no pl pt ru se'.split(' ');

const NAMIGI_ISKANE = 'al at ba be bg by ch cz de dk ee es fi fr gb gr hr hu ie is it lt lv md me mk nl no pl pt ro rs ru se sk ua xk'.split(' ');

/* Namigi, točke in izbor držav dneva. Brez brskalnika, da jih lahko preveri tudi orodja/preveri_namige.js.

   PRAVILO IGRE (Nino, 27. 12. 2026): otrok se dotakne države, ki ustreza vsem namigom. Če ustreza, dobi nov namig zastonj; če ne ustreza, mu igra zadnji namig vzame.
   Namig je { id, x } in se izbere sproti: nov namig nikoli ne velja za državo, ki se je je otrok pravkar dotaknil, iskanih držav pa ostane približno pol. */
const NAMIGI = (() => {
  const P = NAMIGI_PODATKI, REKE = NAMIGI_REKE, EVR = Object.keys(P), CELINE = ['Azija', 'Afrika', 'Severna Amerika', 'Južna Amerika'];
  const ko = s => s.split(' ').filter(Boolean);
  let vse = [], SV = null;   // vse države igre; SV = NAMIGI_SVET, če je naložen
  /* področje igre: Evropa ali svet; U = { id, VSE, L, ima, morda, iskane } */
  let U = null; const narejena = {};
  function naredi(id) {
    if (narejena[id]) return narejena[id];
    const evr = id === 'Evropa', L = {}, dodaj = (k, l, da, morda) => { L[k] = Object.assign({}, l, { da, morda }); };
    const zunaj = vse.filter(k => !P[k]);
    Object.entries(NAMIGI_LASTNOSTI).forEach(([k, l]) => dodaj(k, l, k === 'morje' ? EVR.filter(x => P[x].morje) : ko(l.da), [...ko(l.morda), ...(evr ? [] : zunaj)]));
    if (!evr) {
      Object.entries(SV.lastnosti).forEach(([k, l]) => dodaj(k, l, k === 'severnaP' ? vse.filter(x => !ko(SV.lastnosti.juznaP.da + ' ' + l.morda).includes(x)) : ko(l.da), ko(l.morda)));
      Object.entries(SV.pokrajine).forEach(([k, l]) => dodaj(k, { ikona: '🌍', namig: `Leži ${l.kje}.`, zakaj: `ne leži ${l.kje}` }, ko(l.da), ko(l.morda)));
      dodaj('morje', NAMIGI_LASTNOSTI.morje, vse.filter(k => !ko(SV.brezMorja + ' ' + SV.kaspijske).includes(k)), ko(SV.kaspijske));
    }
    const ima = {}, morda = {}; Object.keys(L).forEach(k => { ima[k] = new Set(L[k].da); morda[k] = new Set(L[k].morda); });
    return narejena[id] = { id, VSE: evr ? EVR : vse, L, ima, morda, iskane: evr ? NAMIGI_ISKANE : [...NAMIGI_ISKANE, ...Object.keys(SV.fora)] };
  }
  const celina = k => k === 'tr' ? 'Azija' : drz(k).c.find(c => SV.celine[c]), vCelini = k => 'v ' + SV.celine[celina(k)];
  let drz = null, sos = null;   // drz(k) = zapis iz IGRA_DRZAVE, sos(k) = Set kod sosed
  const nasteti = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' in ' + a[a.length - 1];
  const sklon = (n, e, d, t, p) => { const m = n % 100; return m === 1 ? e : m === 2 ? d : m === 3 || m === 4 ? t : p; };
  const DELI = { S: ['Severna', 'Severni'], SR: ['Srednja', 'Srednji'], Z: ['Zahodna', 'Zahodni'], V: ['Vzhodna', 'Vzhodni'], J: ['Južna', 'Južni'], JV: ['Jugovzhodna', 'Jugovzhodni'] };
  const delIme = k => DELI[P[k].del][0] + ' Evropa', vDelu = k => 'v ' + DELI[P[k].del][1] + ' Evropi';
  const vrh = k => `${P[k].vrh[0]}, ${P[k].vrh[1]}\u00a0m`;
  const vAziji = k => drz(k).c.includes('Azija');
  const znan = k => P[k].znan.replace(/^\+/, ''), jeZnan = k => `Tam ${P[k].znan[0] === '+' ? 'so' : 'je'} ${znan(k)}`;
  const MNOZINA = { 'Združeni arabski emirati': 'Združene arabske emirate', 'Marshallovi otoki': 'Marshallove otoke', 'Salomonovi otoki': 'Salomonove otoke', 'Zelenortski otoki': 'Zelenortske otoke', Bahami: 'Bahame', Filipini: 'Filipine', Komori: 'Komore', Maldivi: 'Maldive', 'Sejšeli': 'Sejšele', 'Sveti Tomaž in Princ': 'Svetega Tomaža in Princ', 'Sveti Krištof in Nevis': 'Svetega Krištofa in Nevis', 'Sveti Vincencij in Grenadine': 'Svetega Vincencija in Grenadine' };
  const V_MNOZINI = new Set('bs ph km mv sc mh sb cv ae us'.split(' '));
  const tozilnik = ime => MNOZINA[ime] || ime.replace(/a(?=\s|$)/g, 'o');   // Italija → Italijo, Črna gora → Črno goro; moška in srednja imena so enaka
  const prva = k => [...drz(k).sl][0].toLocaleUpperCase('sl');
  const crka = c => `<b class="crka">${c}</b>`;
  const fora = k => P[k] && P[k].fora || SV && SV.fora[k], sosed = (u, x) => sos(u).has(x) || !!(SV && ko(SV.brez[u] || '').includes(x));
  const reke = k => Object.keys(REKE).filter(x => REKE[x].split(' ').includes(k));
  const oseba = k => P[k].oseba && P[k].oseba.replace(/^rodila? /, '');

  /* ozki namigi veljajo samo za iskano državo */
  const OZKI = {
    fora: { ikona: '⭐', namig: fora }, znan: { ikona: '📸', namig: k => jeZnan(k) + '.' }, kraj: { ikona: '🏙️', namig: k => `Eno večjih mest je ${P[k].kraj}.` },
    oseba: { ikona: '👤', namig: k => `Tam se je ${P[k].oseba}.` }, mesto: { ikona: '🏛️', namig: k => { const a = brezNagl(drz(k).p), b = brezNagl(drz(k).sl); return a === b ? 'Glavno mesto ima enako ime kot država.' : a.includes(b) ? 'V imenu glavnega mesta je tudi ime države.' : `Glavno mesto je ${drz(k).p}.`; } },
  };
  const brezNagl = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const izda = (n, c) => ` ${drz(n).sl} `.includes(` ${drz(c).sl} `);   // Južni Sudan izda Sudan, Gvineja Bissau Gvinejo
  const kljuc = h => h.id + ':' + h.x;
  const ikona = h => h.id === 'del' || h.id === 'celina' ? '🌍' : h.id === 'soseda' ? '🤝' : h.id === 'reka' ? '🏞️' : h.id === 'prva' ? '🔤' : (U.L[h.id] || OZKI[h.id]).ikona;
  /* ali namig h o iskani državi c dovoljuje državo u */
  function ustreza(h, u, c) {
    if (u === c) return true;
    if (h.id === 'celina') return drz(u).c.includes(h.x);
    if (U.L[h.id]) return U.morda[h.id].has(u) || U.ima[h.id].has(u) === h.x;
    if (h.id === 'del') return !!P[u] && P[u].del === h.x || (NAMIGI_DEL_TUDI[u] || '').split(' ').includes(h.x);
    if (h.id === 'soseda') return sosed(u, h.x);
    if (h.id === 'reka') return REKE[h.x].split(' ').includes(u);
    return h.id === 'prva' && prva(u) === h.x;
  }
  function besedilo(h, c) {
    if (h.id === 'celina') return `Leži ${vCelini(c)}.`;
    if (U.L[h.id]) return h.x ? U.L[h.id].namig : U.L[h.id].ne;
    if (h.id === 'del') return `Leži ${vDelu(c)}.`;
    if (h.id === 'soseda') return `Meji na ${tozilnik(drz(h.x).sl)}.`;
    if (h.id === 'reka') return `Tam teče reka ${h.x}.`;
    if (h.id === 'prva') return `Ime se začne na črko ${crka(h.x)}.`;
    return OZKI[h.id].namig(c);
  }
  /* zakaj država u ne ustreza namigu */
  function zakaj(h, u, c) {
    const ime = `${V_MNOZINI.has(u) ? 'Država ' : ''}<b>${drz(u).sl}</b> `;   // množinska imena: »Država Maldivi leži …«
    if (h.id === 'celina') return `${ime}leži ${vCelini(u)}.`;
    if (U.L[h.id]) return ime + (h.x ? U.L[h.id].zakaj : U.L[h.id].zakajNe) + '.';
    if (h.id === 'del') return `${ime}leži ${P[u] ? vDelu(u) : vCelini(u)}.`;
    if (h.id === 'soseda') return u === h.x ? `Iskana država meji na ${tozilnik(drz(u).sl)}, zato to ni ona.` : `${ime}ne meji na ${tozilnik(drz(h.x).sl)}.`;
    if (h.id === 'reka') return `Reka ${h.x} ne teče skozi ${tozilnik(drz(u).sl)}.`;
    if (h.id === 'prva') return `${ime}se ne začne na ${crka(h.x)}.`;
    return `Namig »${besedilo(h, c)}« ne velja za ${tozilnik(drz(u).sl)}.`;
  }
  const siroki = c => [...(U.id === 'svet' ? [{ id: 'celina', x: celina(c) }] : []), ...(P[c] && c !== 'tr' ? [{ id: 'del', x: P[c].del }] : []),
    ...Object.keys(U.L).filter(id => !U.morda[id].has(c) && (U.ima[id].has(c) || U.L[id].ne)).map(id => ({ id, x: U.ima[id].has(c) })),
    ...[...sos(c)].filter(n => (!P[n] || P[n].pr >= 1000) && !izda(n, c)).map(x => ({ id: 'soseda', x })),
    ...reke(c).filter(x => REKE[x].split(' ').length > 2).map(x => ({ id: 'reka', x })), { id: 'prva', x: prva(c) }];
  const ozki = c => ['fora', 'znan', 'kraj', 'oseba'].filter(id => id === 'fora' ? fora(c) : P[c] && P[c][id] && (id !== 'oseba' || NAMIGI_OSEBE.includes(c))).map(id => ({ id, x: null }));

  /* Nov namig. odkriti = namigi na zaslonu, zadnja = država, ki je pravkar ustrezala, poskusi = vse že dotaknjene države, videni = ključi že videnih namigov */
  function naslednji(c, { odkriti = [], zadnja = null, poskusi = [], videni = [] } = {}, nak = Math.random) {
    const izb = a => a[Math.floor(nak() * a.length)], ima1 = odkriti.map(kljuc), nov = h => !ima1.includes(kljuc(h));
    if (U.id === 'svet' && !odkriti.length) return { id: 'celina', x: celina(c) };   // na svetu se vedno začne s celino
    const mozne = U.VSE.filter(u => u === c || !poskusi.includes(u) && odkriti.every(h => ustreza(h, u, c))), izloci = h => !zadnja || !ustreza(h, zadnja, c);
    const s = siroki(c).filter(h => nov(h) && izloci(h)).map(h => ({ h, st: mozne.filter(u => ustreza(h, u, c)).length, v: videni.includes(kljuc(h)) }));
    const raje = a => { if (!a.length) a = s; const n = a.filter(x => !x.v); return izb(n.length ? n : a).h; };
    if (!odkriti.length) return raje(s.filter(x => x.st >= Math.floor(U.VSE.length * .16) && x.st <= U.VSE.length * .53 && x.h.id !== 'prva'));
    const pol = s.filter(x => x.st > 1 && x.st >= mozne.length * .2 && x.st <= mozne.length * .7), vec = s.filter(x => x.st > 1 && x.st < mozne.length || x.st > 2);
    if (pol.some(x => !x.v)) return raje(pol);
    if (vec.some(x => !x.v)) return raje(vec);
    const o = ozki(c).filter(h => nov(h)), on = o.filter(h => !videni.includes(kljuc(h))), mesto = { id: 'mesto', x: null };
    return on.length ? izb(on) : nov(mesto) ? mesto : o.length ? izb(o) : s.length ? raje(s) : null;
  }

  /* točke: 100 za državo brez napake, napaka −15, najdena nikoli pod 20. Strežnik (sola/supabase_zemljevid_skrivnostna.sql) računa po starem zapisu
     90 − 10·(n − 2) − 15·u + 10·spomin, zato nova igra vedno pošlje n = 2 in spomin = najdena; stari rezultati (n > 2, komp) se seštejejo kot prej. */
  const TOC = { najvec: 100, napaka: 15, zlat: 70, srebrn: 40 };
  const zapis = (k, ok, napak) => ({ k, ok, n: 2, u: Math.min(46, napak), komp: false, spomin: ok });
  const tocke = r => r.ok ? Math.max(10, 90 - 10 * Math.max(0, r.n - 2) - 15 * r.u - (r.komp ? 10 : 0)) + (r.spomin ? 10 : 0) : 0;
  const zig = t => t >= TOC.zlat ? 'zlat' : t >= TOC.srebrn ? 'srebrn' : t > 0 ? 'bronast' : null;

  /* tri države dneva: prva je za vse enaka (v 37 dneh se ne ponovi), drugi dve sta izpeljani iz računa in datuma, najprej iz še nerešenih */
  const NA_DAN = 3;
  /* tri naključne države; na svetu vsaka z druge celine (Oceanija ima malo iskanih držav, zato pride redkeje), najprej države brez žiga (resene = z žigom).
     Ko manjkajo žigi le še na eni ali dveh celinah, se celina lahko ponovi, da otrok še vedno dobiva nove države. */
  function izberi(nak = Math.random, resene = []) {
    if (U.id !== 'svet') return mesaj(U.iskane, nak).slice(0, NA_DAN);
    const nove = mesaj(U.iskane.filter(k => !resene.includes(k)), nak), c = [...new Set(mesaj(['Evropa', ...CELINE, 'Evropa', ...CELINE, 'Oceanija'], nak))];
    const izb = c.map(x => nove.find(k => celina(k) === x)).filter(Boolean).slice(0, NA_DAN);
    izb.push(...nove.filter(k => !izb.includes(k)).slice(0, NA_DAN - izb.length));
    c.forEach(x => { if (izb.length < NA_DAN && !izb.some(k => celina(k) === x)) { const a = U.iskane.filter(k => celina(k) === x); izb.push(a[Math.floor(nak() * a.length)]); } });
    return mesaj(izb, nak);
  }
  /* države, ki imajo žig v albumu: 37 evropskih in 126 drugih */
  const zaZige = () => [...NAMIGI_ISKANE, ...Object.keys(SV.fora)];
  const seme = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; h = (h + 0x6D2B79F5) | 0; return (h >>> 0) / 4294967296; }; };
  const mesaj = (a, nak) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(nak() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function skupnaDneva(kljuc) {
    const [y, m, d] = kljuc.split('-').map(Number), dan = Math.floor(Date.UTC(y, m - 1, d) / 864e5), n = NAMIGI_ISKANE.length;
    return mesaj(NAMIGI_ISKANE, seme('krog' + Math.floor(dan / n)))[dan % n];
  }
  function drzaveDneva(kljuc, racun, resene = []) {
    const prva1 = skupnaDneva(kljuc), nak = seme(kljuc + ':' + racun), ost = mesaj(NAMIGI_ISKANE.filter(k => k !== prva1), nak);
    return [prva1, ...ost.filter(k => !resene.includes(k)), ...ost.filter(k => resene.includes(k))].slice(0, NA_DAN);
  }

  const lega = k => { if (P[k] && k !== 'tr') return delIme(k); const p = SV && Object.values(SV.pokrajine).find(x => ko(x.da).includes(k)); return p ? p.ime : celina(k); };
  const imaMorje = k => !ko(SV.brezMorja).includes(k);
  return { nastavi(d, s, v, svet) { drz = d; sos = s; vse = v; SV = svet || null; U = naredi('Evropa'); }, obmocje(id) { U = naredi(id); return U; }, izberi, zaZige, celina, lega, imaMorje, fora,
    naslednji, ustreza, besedilo, zakaj, ikona, kljuc, siroki, ozki, zapis, TOC, tocke, zig, seme, NA_DAN, drzaveDneva, skupnaDneva, reke, oseba, znan, delIme, nasteti, sklon, vrh, vAziji };
})();
if (typeof module !== 'undefined') module.exports = { NAMIGI_PODATKI, NAMIGI_REKE, NAMIGI_LASTNOSTI, NAMIGI_ISKANE, NAMIGI };
