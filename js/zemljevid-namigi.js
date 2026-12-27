/* Zemljevid sveta: podatki in besedila za igro Skrivnostna država (js/zemljevid-novo.js). Zaenkrat samo Evropa (47 držav igre).

   POLJA: rod = ime v rodilniku (»zahodno od Avstrije«), pr = prebivalci v tisočih (igra jih zaokroži), morje = '' pomeni brez morja,
   jez = uradni jeziki, vrh = [ime, višina v metrih], brez = mejna država samo prek čezmorskega ozemlja (se ne šteje),
   ll = točka za kompas, kadar središče cele države ni v Evropi (Rusija),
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
  al: { rod: 'Albanije', pr: 2336, morje: 'Jadransko in Jonsko morje', jez: ['albanščina'], vrh: ['Veliki Korab', 2764], del: 'JV', znan: 'mesto Berat, mesto tisočerih oken', kraj: 'Drač', oseba: 'rodil pisatelj Ismail Kadare' },
  ad: { rod: 'Andore', pr: 89, morje: '', jez: ['katalonščina'], vrh: ['Coma Pedrosa', 2942], del: 'J', znan: 'smučišče Grandvalira' },
  at: { rod: 'Avstrije', pr: 9216, morje: '', jez: ['nemščina'], vrh: ['Veliki Klek (Grossglockner)', 3798], del: 'SR', znan: 'dvorec Schönbrunn', kraj: 'Gradec', oseba: 'rodil skladatelj Wolfgang Amadeus Mozart' },
  be: { rod: 'Belgije', pr: 11955, morje: 'Severno morje', jez: ['nizozemščina', 'francoščina', 'nemščina'], vrh: ['Signal de Botrange', 694], del: 'Z', znan: 'Atomium, stavba v obliki atoma', kraj: 'Antwerpen', oseba: 'rodil Adolphe Sax, izumitelj saksofona' },
  by: { rod: 'Belorusije', pr: 9083, morje: '', jez: ['beloruščina', 'ruščina'], vrh: ['Dzeržinska gora', 345], del: 'V', znan: 'grad Mir', kraj: 'Gomel', oseba: 'rodil slikar Marc Chagall' },
  bg: { rod: 'Bolgarije', pr: 6423, morje: 'Črno morje', jez: ['bolgarščina'], vrh: ['Musala', 2925], del: 'JV', znan: 'Rilski samostan', kraj: 'Plovdiv', oseba: 'rodil narodni junak Vasil Levski' },
  ba: { rod: 'Bosne in Hercegovine', pr: 3140, morje: 'Jadransko morje', jez: ['bosanščina', 'hrvaščina', 'srbščina'], vrh: ['Maglić', 2386], del: 'JV', znan: 'Stari most v Mostarju', kraj: 'Banjaluka', oseba: 'rodil pisatelj Ivo Andrić' },
  cy: { rod: 'Cipra', pr: 997, morje: 'Sredozemsko morje', jez: ['grščina', 'turščina'], vrh: ['Olimp (na Cipru)', 1952], del: 'J', znan: 'Afroditina skala', kraj: 'Limassol' },
  dk: { rod: 'Danske', pr: 6026, morje: 'Severno in Baltsko morje', jez: ['danščina'], vrh: ['Møllehøj', 171], del: 'S', znan: 'kip Male morske deklice', kraj: 'Aarhus', oseba: 'rodil pravljičar Hans Christian Andersen' },
  ee: { rod: 'Estonije', pr: 1361, morje: 'Baltsko morje', jez: ['estonščina'], vrh: ['Suur Munamägi', 318], del: 'V', znan: 'otok Saaremaa', kraj: 'Tartu', oseba: 'rodil šahist Paul Keres' },
  fi: { rod: 'Finske', pr: 5653, morje: 'Baltsko morje', jez: ['finščina', 'švedščina'], vrh: ['Halti', 1324], del: 'S', znan: 'Božičkova vas v mestu Rovaniemi', kraj: 'Tampere', oseba: 'rodila Tove Jansson, avtorica Muminov' },
  fr: { rod: 'Francije', pr: 69112, morje: 'Atlantski ocean in Sredozemsko morje', jez: ['francoščina'], vrh: ['Mont Blanc', 4807], brez: ['br', 'sr'], del: 'Z', znan: 'Eifflov stolp', kraj: 'Marseille', oseba: 'rodil pisatelj Jules Verne' },
  gr: { rod: 'Grčije', pr: 10367, morje: 'Egejsko in Jonsko morje', jez: ['grščina'], vrh: ['Olimp', 2917], del: 'J', znan: 'starodavna Akropola', kraj: 'Solun', oseba: 'rodil matematik Pitagora' },
  hr: { rod: 'Hrvaške', pr: 3876, morje: 'Jadransko morje', jez: ['hrvaščina'], vrh: ['Dinara', 1831], del: 'JV', znan: '+Plitviška jezera', kraj: 'Split', oseba: 'rodila pisateljica Ivana Brlić-Mažuranić' },
  ie: { rod: 'Irske', pr: 5511, morje: 'Atlantski ocean in Irsko morje', jez: ['irščina', 'angleščina'], vrh: ['Carrauntoohil', 1039], del: 'Z', znan: '+Moherski klifi, visoke stene nad morjem', kraj: 'Cork', oseba: 'rodil Jonathan Swift, avtor Guliverjevih potovanj' },
  is: { rod: 'Islandije', pr: 394, morje: 'Atlantski ocean', jez: ['islandščina'], vrh: ['Hvannadalshnúkur', 2110], del: 'S', znan: 'gejzir Geysir', kraj: 'Akureyri', oseba: 'rodil pisatelj Halldór Laxness' },
  it: { rod: 'Italije', pr: 58943, morje: 'Sredozemsko in Jadransko morje', jez: ['italijanščina'], vrh: ['Mont Blanc', 4807], del: 'J', znan: 'poševni stolp v Pisi', kraj: 'Milano', oseba: 'rodil umetnik in izumitelj Leonardo da Vinci' },
  xk: { rod: 'Kosova', pr: 1584, morje: '', jez: ['albanščina', 'srbščina'], vrh: ['Velika Rudoka', 2658], del: 'JV', znan: 'staro mesto Prizren', kraj: 'Peć', oseba: 'rodil politik Ibrahim Rugova' },
  lv: { rod: 'Latvije', pr: 1845, morje: 'Baltsko morje', jez: ['latvijščina'], vrh: ['Gaiziņkalns', 312], del: 'V', znan: 'zelo širok slap Ventas rumba', kraj: 'Daugavpils', oseba: 'rodil Jacob Davis, eden od izumiteljev kavbojk' },
  li: { rod: 'Lihtenštajna', pr: 41, morje: '', jez: ['nemščina'], vrh: ['Grauspitz', 2599], del: 'SR', znan: 'gora Vorder Grauspitz' },
  lt: { rod: 'Litve', pr: 2888, morje: 'Baltsko morje', jez: ['litovščina'], vrh: ['Aukštojas', 294], del: 'V', znan: 'Hrib križev', kraj: 'Kaunas', oseba: 'rodil slikar in skladatelj Čiurlionis' },
  lu: { rod: 'Luksemburga', pr: 691, morje: '', jez: ['luksemburščina', 'francoščina', 'nemščina'], vrh: ['Kneiff', 560], del: 'Z', znan: 'grad Vianden' },
  hu: { rod: 'Madžarske', pr: 9488, morje: '', jez: ['madžarščina'], vrh: ['Kékes', 1014], del: 'SR', znan: 'Blatno jezero (Balaton)', kraj: 'Debrecen', oseba: 'rodil Ernő Rubik, izumitelj Rubikove kocke' },
  mt: { rod: 'Malte', pr: 588, morje: 'Sredozemsko morje', jez: ['malteščina', 'angleščina'], vrh: ['Ta’ Dmejrek', 253], del: 'J', znan: '+templji Ġgantija' },
  md: { rod: 'Moldavije', pr: 2366, morje: '', jez: ['romunščina'], vrh: ['Bălănești', 430], del: 'V', znan: 'skalni samostan Orheiul Vechi', kraj: 'Bălți', oseba: 'rodila operna pevka Maria Cebotari' },
  mc: { rod: 'Monaka', pr: 39, morje: 'Sredozemsko morje', jez: ['francoščina'], vrh: ['Chemin des Révoires', 162], del: 'Z', znan: 'dirkališče formule 1 po mestnih ulicah' },
  de: { rod: 'Nemčije', pr: 83467, morje: 'Severno in Baltsko morje', jez: ['nemščina'], vrh: ['Zugspitze', 2962], del: 'SR', znan: 'grad Neuschwanstein', kraj: 'Hamburg', oseba: 'rodil skladatelj Ludwig van Beethoven' },
  nl: { rod: 'Nizozemske', pr: 18130, morje: 'Severno morje', jez: ['nizozemščina'], vrh: ['Vaalserberg', 322], del: 'Z', znan: '+mlini na veter v Kinderdijku', kraj: 'Rotterdam', oseba: 'rodil slikar Vincent van Gogh' },
  no: { rod: 'Norveške', pr: 5627, morje: 'Severno in Norveško morje', jez: ['norveščina'], vrh: ['Galdhøpiggen', 2469], del: 'S', znan: 'zaliv Geirangerfjord', kraj: 'Bergen', oseba: 'rodil polarni raziskovalec Roald Amundsen' },
  pl: { rod: 'Poljske', pr: 36333, morje: 'Baltsko morje', jez: ['poljščina'], vrh: ['Rysy', 2499], del: 'SR', znan: 'grad Wawel v Krakovu', kraj: 'Gdansk', oseba: 'rodila znanstvenica Marie Curie' },
  pt: { rod: 'Portugalske', pr: 11424, morje: 'Atlantski ocean', jez: ['portugalščina'], vrh: ['Pico (na Azorih)', 2351], del: 'J', znan: 'rt Roca, najzahodnejša točka celinske Evrope', kraj: 'Porto', oseba: 'rodil pomorščak Vasco da Gama' },
  ro: { rod: 'Romunije', pr: 19041, morje: 'Črno morje', jez: ['romunščina'], vrh: ['Moldoveanu', 2544], del: 'JV', znan: 'grad Bran, znan kot Drakulov grad', kraj: 'Cluj-Napoca', oseba: 'rodila telovadka Nadia Comăneci' },
  ru: { rod: 'Rusije', pr: 143513, morje: 'Baltsko morje, Črno morje in druga', jez: ['ruščina'], vrh: ['Elbrus', 5642], ll: [56, 40], del: 'V', znan: 'Rdeči trg', kraj: 'Sankt Peterburg', oseba: 'rodil Jurij Gagarin, prvi človek v vesolju' },
  sm: { rod: 'San Marina', pr: 34, morje: '', jez: ['italijanščina'], vrh: ['Monte Titano', 739], del: 'J', znan: 'gora Monte Titano' },
  mk: { rod: 'Severne Makedonije', pr: 1819, morje: '', jez: ['makedonščina', 'albanščina'], vrh: ['Veliki Korab', 2764], del: 'JV', znan: 'mesto Ohrid ob Ohridskem jezeru', kraj: 'Bitola', oseba: 'rodila mati Terezija' },
  sk: { rod: 'Slovaške', pr: 5409, morje: '', jez: ['slovaščina'], vrh: ['Gerlachovský štít', 2655], del: 'SR', znan: 'Spiški grad', kraj: 'Košice', oseba: 'rodil letalec in astronom Milan Rastislav Štefánik' },
  si: { rod: 'Slovenije', pr: 2135, morje: 'Jadransko morje', jez: ['slovenščina'], vrh: ['Triglav', 2864], del: 'SR', znan: 'Blejsko jezero', kraj: 'Maribor', oseba: 'rodil pesnik France Prešeren' },
  rs: { rod: 'Srbije', pr: 6532, morje: '', jez: ['srbščina'], vrh: ['Midžor', 2169], del: 'JV', znan: '+skalni stolpi Đavolja varoš', kraj: 'Novi Sad', oseba: 'rodil izumitelj Mihajlo Pupin' },
  tr: { rod: 'Turčije', pr: 85665, morje: 'Sredozemsko, Egejsko in Črno morje', jez: ['turščina'], vrh: ['Ararat', 5137], del: 'JV', znan: 'pokrajina Kapadokija', kraj: 'Carigrad (Istanbul)' },
  ua: { rod: 'Ukrajine', pr: 38980, morje: 'Črno in Azovsko morje', jez: ['ukrajinščina'], vrh: ['Goverla', 2061], del: 'V', znan: '+Potemkinove stopnice v Odesi', kraj: 'Harkov', oseba: 'rodil pesnik Taras Ševčenko' },
  va: { rod: 'Vatikana', pr: .8, morje: '', jez: ['italijanščina'], vrh: ['Vatikanski grič', 75], del: 'J', znan: 'bazilika svetega Petra' },
  gb: { rod: 'Združenega kraljestva', pr: 69554, morje: 'Atlantski ocean in Severno morje', jez: ['angleščina'], vrh: ['Ben Nevis', 1345], del: 'Z', znan: 'kamniti krog Stonehenge', kraj: 'Manchester', oseba: 'rodil pisatelj William Shakespeare' },
  cz: { rod: 'Češke', pr: 10916, morje: '', jez: ['češčina'], vrh: ['Sněžka', 1603], del: 'SR', znan: 'Karlov most', kraj: 'Brno', oseba: 'rodil učitelj Jan Amos Komenský' },
  me: { rod: 'Črne gore', pr: 623, morje: 'Jadransko morje', jez: ['črnogorščina'], vrh: ['Zla Kolata', 2534], del: 'JV', znan: 'zaliv Boka Kotorska', kraj: 'Nikšić', oseba: 'rodil pesnik in vladar Petar Petrović Njegoš' },
  es: { rod: 'Španije', pr: 49590, morje: 'Sredozemsko morje in Atlantski ocean', jez: ['španščina'], vrh: ['Teide (na Kanarskih otokih)', 3715], del: 'J', znan: 'cerkev Sagrada Família', kraj: 'Barcelona', oseba: 'rodil slikar Pablo Picasso' },
  se: { rod: 'Švedske', pr: 10606, morje: 'Baltsko in Severno morje', jez: ['švedščina'], vrh: ['Kebnekaise', 2097], del: 'S', znan: 'ledeni hotel v kraju Jukkasjärvi', kraj: 'Göteborg', oseba: 'rodila Astrid Lindgren, avtorica Pike Nogavičke' },
  ch: { rod: 'Švice', pr: 9124, morje: '', jez: ['nemščina', 'francoščina', 'italijanščina', 'retoromanščina'], vrh: ['Dufourspitze (Monte Rosa)', 4634], del: 'SR', znan: 'gora Matterhorn', kraj: 'Zürich', oseba: 'rodil Henri Dunant, ustanovitelj Rdečega križa' },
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

const NAMIGI_ISKANE = 'al at ba be bg by ch cz de dk ee es fi fr gb gr hr hu ie is it lt lv md me mk nl no pl pt ro rs ru se sk ua xk'.split(' ');

/* Namigi, primerjave, vprašanje za spomin, točke in izbor držav dneva. Brez brskalnika, da jih lahko preveri tudi orodja/preveri_namige.js. */
const NAMIGI = (() => {
  const P = NAMIGI_PODATKI, VSE = Object.keys(P), REKE = NAMIGI_REKE;
  let drz = null, sos = null;   // drz(k) = zapis iz IGRA_DRZAVE, sos(k) = Set kod sosed
  const nasteti = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' in ' + a[a.length - 1];
  const sklon = (n, e, d, t, p) => { const m = n % 100; return m === 1 ? e : m === 2 ? d : m === 3 || m === 4 ? t : p; };
  const DELI = { S: ['Severna', 'Severni'], SR: ['Srednja', 'Srednji'], Z: ['Zahodna', 'Zahodni'], V: ['Vzhodna', 'Vzhodni'], J: ['Južna', 'Južni'], JV: ['Jugovzhodna', 'Jugovzhodni'] };
  const delIme = k => DELI[P[k].del][0] + ' Evropa', vDelu = k => 'v ' + DELI[P[k].del][1] + ' Evropi';
  /* prebivalci v tisočih: nad 20 milijonov na 5, nad 10 na 1, nad 1 na pol milijona, manj na 100 ali 10 tisoč (samo za celo kartico) */
  const zaokr = n => { const na = n >= 20000 ? 5000 : n >= 10000 ? 1000 : n >= 950 ? 500 : n >= 100 ? 100 : 10; return n < 1 ? 0 : Math.round(n / na) * na; };
  function prebivalci(k) {
    const n = zaokr(P[k].pr);
    if (!n) return 'manj kot tisoč';
    if (n < 1000) return n + ' tisoč';
    const m = Math.floor(n / 1000);
    return `${m} ${sklon(m, 'milijon', 'milijona', 'milijone', 'milijonov')}${n % 1000 ? ' in pol' : ''}`;
  }
  const priblizno = k => (P[k].pr < 1 ? '' : 'približno ') + prebivalci(k);
  const nSosed = k => sos(k).size;
  const jeziki = k => { const j = P[k].jez; return (j.length === 1 ? 'Uradni jezik je ' : j.length === 2 ? 'Uradna jezika sta ' : 'Uradni jeziki so ') + nasteti(j); };
  /* Nemščina je uradna tudi v Švici, nizozemščina tudi v Belgiji …: tam mora namig povedati, da je v iskani državi uraden samo en jezik.
     »V vsej državi«, ker so ponekod krajevno uradni še drugi (slovenščina na avstrijskem Koroškem, valižanščina v Walesu). */
  const jezikNamig = k => { const j = P[k].jez; return j.length === 1 && VSE.some(x => P[x].jez.length > 1 && P[x].jez.includes(j[0])) ? `V vsej državi je uraden samo en jezik: ${j[0]}` : jeziki(k); };
  const vrh = k => `${P[k].vrh[0]}, ${P[k].vrh[1]}\u00a0m`;
  const vAziji = k => drz(k).c.includes('Azija');
  const znan = k => P[k].znan.replace(/^\+/, ''), jeZnan = k => `Tam ${P[k].znan[0] === '+' ? 'so' : 'je'} ${znan(k)}`;
  const tozilnik = ime => ime.replace(/a(?=\s|$)/g, 'o');   // Italija → Italijo, Črna gora → Črno goro; moška in srednja imena so enaka
  const prva = k => [...drz(k).sl][0].toLocaleUpperCase('sl'), zadnja = k => [...drz(k).sl].pop().toLocaleUpperCase('sl');
  const crka = c => `<b class="crka">${c}</b>`;
  const NA_OTOKU = ['cy', 'gb', 'ie', 'is', 'mt'];

  const reke = k => Object.keys(REKE).filter(x => REKE[x].split(' ').includes(k));
  const oseba = k => P[k].oseba && P[k].oseba.replace(/^rodila? /, '');

  /* Namig je { id, x }; x je soseda ali reka, ki je bila izbrana. ustreza(u, c, x): ali za državo u velja namig o iskani državi c. */
  const VRSTE = {
    lega: { ikona: '🌍', ime: 'lega in morje', ustreza: (u, c) => P[u].del === P[c].del && !P[u].morje === !P[c].morje, namig: k => `Leži ${vDelu(k)}. ${P[k].morje ? 'Ima morje.' : 'Nima morja.'}` },
    soseda: { ikona: '🤝', ime: 'soseda', ustreza: (u, c, x) => x ? sos(u).has(x) : NA_OTOKU.includes(u), namig: (k, x) => x ? `Meji na ${tozilnik(drz(x).sl)}.` : 'Leži na otoku.' },
    reka: { ikona: '🏞️', ime: 'reka', ustreza: (u, c, x) => reke(u).includes(x), namig: (k, x) => `Tam teče reka ${x}.` },
    kraj: { ikona: '🏙️', ime: 'večje mesto', ustreza: (u, c) => P[u].kraj === P[c].kraj, namig: k => `Eno večjih mest je ${P[k].kraj}.` },
    znan: { ikona: '📸', ime: 'znamenitost', ustreza: (u, c) => znan(u) === znan(c), namig: k => jeZnan(k) + '.' },
    vrh: { ikona: '⛰️', ime: 'najvišji vrh', ustreza: (u, c) => P[u].vrh[0] === P[c].vrh[0], namig: k => `Najvišji vrh je ${vrh(k)}.` },
    oseba: { ikona: '👤', ime: 'znana oseba', ustreza: (u, c) => P[u].oseba === P[c].oseba, namig: k => `Tam se je ${P[k].oseba}.` },
    jezik: { ikona: '💬', ime: 'jezik', ustreza: (u, c) => P[u].jez.slice().sort().join() === P[c].jez.slice().sort().join(), namig: k => jezikNamig(k) + '.' },
    zadnja: { ikona: '…a', ime: 'zadnja črka', ustreza: (u, c) => zadnja(u) === zadnja(c), namig: k => `Ime se konča na črko ${crka(zadnja(k))}.` },
    prva: { ikona: 'A…', ime: 'prva črka', ustreza: (u, c) => prva(u) === prva(c), namig: k => `Ime se začne na črko ${crka(prva(k))}.` },
    mesto: { ikona: '🏛️', ime: 'glavno mesto', ustreza: (u, c) => drz(u).p === drz(c).p, namig: k => `Glavno mesto je ${drz(k).p}.` },
  };
  const MESTO = 8;   // osem namigov, glavno mesto je zadnji
  const ustreza = (h, u, c) => VRSTE[h.id].ustreza(u, c, h.x), besedilo = (h, c) => VRSTE[h.id].namig(c, h.x), ikona = h => VRSTE[h.id].ikona;

  /* Zaporedje namigov (Nino, 27. 12. 2026: prebivalci mu ne povedo ničesar, raje naključno mesta, reke, vrhovi, znamenitosti in osebe):
     1. del Evrope, 2. soseda ali reka, 3. mesto, znamenitost, vrh ali oseba, 4. zadnja črka, 5. in 6. karkoli od preostalega, 7. prva črka, 8. glavno mesto.
     2. namig ima najraje sosedo ali reko, ki jo ima še katera država v tem delu Evrope, da je kaj prečrtavati. */
  function zaporedje(c, nak = Math.random) {
    const izb = a => a[Math.floor(nak() * a.length)], ost = VSE.filter(x => x !== c && VRSTE.lega.ustreza(x, c));
    const raje = (a, id) => { const s = a.filter(x => ost.some(u => VRSTE[id].ustreza(u, c, x))); return izb(s.length ? s : a); };
    const znane = [...sos(c)].filter(n => P[n] && P[n].pr >= 1000), otok = NA_OTOKU.includes(c);
    const siroki = [{ id: 'soseda', x: otok ? null : raje(znane.length ? znane : [...sos(c)], 'soseda') }];
    if (reke(c).length) siroki.push({ id: 'reka', x: raje(reke(c), 'reka') });
    const ozki = mesaj(['kraj', 'znan', 'vrh', 'oseba'].filter(id => P[c][id]).map(id => ({ id, x: null })), nak);
    const a = izb(siroki), b = ozki[0], d = mesaj([...siroki.filter(h => h !== a), ...ozki.slice(1), { id: 'jezik', x: null }], nak), n = id => ({ id, x: null });
    return [n('lega'), a, b, n('zadnja'), d[0], d[1], n('prva'), n('mesto')];
  }

  /* vrstice za povratno informacijo o enem odkritem namigu; u = ugibana, c = iskana */
  function primerjaj(h, u, c) {
    const ok = ustreza(h, u, c), x = h.x, r = (o, t) => ({ ok: o, t });
    switch (h.id) {
      case 'lega': return [P[u].del === P[c].del ? r(true, `Tudi leži ${vDelu(u)}.`) : r(false, `Leži ${vDelu(u)}, ne ${vDelu(c).replace(' Evropi', '')}.`),
        !P[u].morje === !P[c].morje ? r(true, P[u].morje ? 'Tudi ima morje.' : 'Tudi nima morja.') : r(false, P[u].morje ? 'Ima morje, iskana država pa ne.' : 'Nima morja, iskana država pa ga ima.')];
      case 'soseda': return [x ? r(ok, u === x ? `To je ${drz(x).sl}, iskana država pa meji nanjo.` : `${ok ? 'Tudi meji' : 'Ne meji'} na ${tozilnik(drz(x).sl)}.`) : r(ok, ok ? 'Tudi leži na otoku.' : 'Ne leži na otoku.')];
      case 'reka': return [r(ok, ok ? `Tudi tam teče reka ${x}.` : `Reka ${x} tam ne teče.`)];
      case 'kraj': return [r(ok, P[u].kraj ? `Eno večjih mest je ${P[u].kraj}.` : `${P[c].kraj} ni v tej državi.`)];
      case 'oseba': return [r(ok, P[u].oseba ? `Tam se je ${P[u].oseba}.` : 'Znana oseba iz namiga ni od tam.')];
      case 'vrh': return [r(ok, ok ? 'Najvišji vrh je isti.' : `Najvišji vrh je ${vrh(u)}.`)];
      case 'zadnja': return [r(ok, ok ? `Tudi se konča na ${crka(zadnja(c))}.` : `Konča se na ${crka(zadnja(u))}, ne na ${crka(zadnja(c))}.`)];
      case 'prva': return [r(ok, ok ? `Tudi se začne na ${crka(prva(c))}.` : `Začne se na ${crka(prva(u))}, ne na ${crka(prva(c))}.`)];
      case 'jezik': { if (ok) return [r(true, 'Uradni jezik se ujema.')];
        const sk = P[u].jez.filter(j => P[c].jez.includes(j));
        if (sk.length && P[c].jez.length === 1) return [r(false, `${jeziki(u)}, ne samo ${sk[0]}.`)];
        return [r(false, sk.length ? `${sk.length > 1 ? 'Skupni jeziki' : 'Skupni jezik'}: ${nasteti(sk)}. Drugo se ne ujema.` : `${jeziki(u)}, ne ${nasteti(P[c].jez)}.`)]; }
      case 'znan': return [r(ok, `${jeZnan(u)}.`)];
      default: return [r(ok, `Glavno mesto je ${drz(u).p}, ne ${drz(c).p}.`)];
    }
  }

  /* vprašanje za spomin: tri možnosti, natanko ena prava. Samo o dejstvih, ki jih je otrok lahko videl; o glavnem mestu le, če je bil ta namig odkrit.
     Jezika, ki se bere iz imena države (Finska, finščina), ne sprašuje. */
  function vprasanja(c, videlMesto) {
    const rod = P[c].rod, blizu = VSE.filter(x => x !== c && P[x].pr >= 300), v = [];
    const neS = blizu.filter(x => !sos(c).has(x)), blS = neS.filter(x => [...sos(c)].some(s => P[s] && sos(s).has(x)));
    const prave = [...sos(c)].filter(x => P[x] && P[x].pr >= 300);
    if (prave.length) v.push({ id: 'soseda', t: `Katera država je soseda ${rod}?`, prave: prave.map(x => drz(x).sl), krive: (blS.length > 3 ? blS : neS).map(x => drz(x).sl) });
    v.push({ id: 'lega', t: `V katerem delu Evrope leži ${drz(c).sl}?`, prave: [delIme(c)], krive: Object.values(DELI).map(d => d[0] + ' Evropa').filter(x => x !== delIme(c)) });
    v.push({ id: 'znan', t: `Katera znamenitost je v tej državi: ${drz(c).sl}?`, prave: [znan(c)], krive: blizu.filter(x => NAMIGI_ISKANE.includes(x)).map(znan) });
    const ime = drz(c).sl, zP = id => blizu.filter(x => P[x][id]);
    v.push({ id: 'kraj', t: `Katero mesto je v tej državi: ${ime}?`, prave: [P[c].kraj], krive: zP('kraj').map(x => P[x].kraj) });
    v.push({ id: 'oseba', t: `Kdo se je rodil v tej državi: ${ime}?`, prave: [oseba(c)], krive: zP('oseba').map(oseba) });
    if (reke(c).length) v.push({ id: 'reka', t: `Katera reka teče v tej državi: ${ime}?`, prave: reke(c), krive: Object.keys(REKE).filter(x => !reke(c).includes(x)) });
    if (!P[c].jez.some(j => j.slice(0, 3).toLowerCase() === drz(c).sl.slice(0, 3).toLowerCase())) {
      const moj = nasteti(P[c].jez), dr = [...new Set(blizu.filter(x => !P[x].jez.some(j => P[c].jez.includes(j))).map(x => nasteti(P[x].jez)))];
      v.push({ id: 'jezik', t: `${P[c].jez.length > 1 ? 'Kateri so uradni jeziki' : 'Kateri je uradni jezik'} ${rod}?`, prave: [moj], krive: dr });
    }
    if (videlMesto) v.push({ id: 'mesto', t: `Katero je glavno mesto ${rod}?`, prave: [drz(c).p], krive: blizu.map(x => drz(x).p) });
    return v;
  }
  /* bila = vrste vprašanj, ki so v tej igri že bile, da se ne ponavljajo */
  function vprasanje(c, videlMesto, bila = [], nak = Math.random) {
    const izb = a => a[Math.floor(nak() * a.length)], vsa = vprasanja(c, videlMesto), nova = vsa.filter(x => !bila.includes(x.id)), q = izb(nova.length ? nova : vsa), prava = izb(q.prave), m = [prava];
    while (m.length < 3) { const x = izb(q.krive); if (!m.includes(x)) m.push(x); }
    const mesto = Math.floor(nak() * 3); m.splice(0, 1); m.splice(mesto, 0, prava);
    return { id: q.id, t: q.t, moz: m, prava: mesto };
  }

  /* točke na državo (Nino, 27. 12. 2026). Strežnik jih izračuna enako: sola/supabase_zemljevid_skrivnostna.sql */
  const TOC = { zacetek: 90, zastonj: 2, namig: 10, ugib: 15, kompas: 10, spomin: 10, najmanj: 10, zlat: 70, srebrn: 40 };
  const vredna = r => Math.max(TOC.najmanj, TOC.zacetek - TOC.namig * Math.max(0, r.n - TOC.zastonj) - TOC.ugib * r.u - (r.komp ? TOC.kompas : 0));
  const tocke = r => r.ok ? vredna(r) + (r.spomin ? TOC.spomin : 0) : 0;
  const zig = t => t >= TOC.zlat ? 'zlat' : t >= TOC.srebrn ? 'srebrn' : t > 0 ? 'bronast' : null;

  /* tri države dneva: prva je za vse enaka (v 37 dneh se ne ponovi), drugi dve sta izpeljani iz računa in datuma, najprej iz še nerešenih */
  const NA_DAN = 3;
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

  const SMERI = ['severno', 'severovzhodno', 'vzhodno', 'jugovzhodno', 'južno', 'jugozahodno', 'zahodno', 'severozahodno'];
  const smer = kot => SMERI[Math.round(kot / 45) % 8];
  /* merilnik kompasa, umerjen za Evropo: soseda je vedno vroča, sicer odloča razdalja med središčema držav (km) */
  const TOPLOTA = [{ do: 650, ime: 'Vroče', ikona: '🔥', barva: '#d7301f' }, { do: 1200, ime: 'Toplo', ikona: '☀️', barva: '#ff9a3c' }, { do: 2000, ime: 'Hladno', ikona: '❄️', barva: '#a9d5ee' }, { do: Infinity, ime: 'Ledeno', ikona: '🧊', barva: '#5b8fd9' }];
  const toplota = (km, mejita) => mejita ? 0 : TOPLOTA.findIndex(t => km <= t.do);

  return { nastavi(d, s) { drz = d; sos = s; }, VRSTE, MESTO, zaporedje, ustreza, besedilo, ikona, primerjaj, seme, reke, oseba, vprasanja, vprasanje, TOC, vredna, tocke, zig, NA_DAN, drzaveDneva, skupnaDneva,
    delIme, prebivalci, priblizno, nSosed, nasteti, sklon, vrh, vAziji, znan, smer, TOPLOTA, toplota };
})();
if (typeof module !== 'undefined') module.exports = { NAMIGI_PODATKI, NAMIGI_REKE, NAMIGI_ISKANE, NAMIGI };
