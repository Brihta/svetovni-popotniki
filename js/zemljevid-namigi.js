/* Zemljevid sveta: podatki in besedila za igro Skrivnostna država (js/zemljevid-novo.js). Zaenkrat samo Evropa (47 držav igre).

   POLJA: rod = ime v rodilniku (»zahodno od Avstrije«), pr = prebivalci v tisočih (igra jih zaokroži), morje = '' pomeni brez morja,
   jez = uradni jeziki, vrh = [ime, višina v metrih], brez = mejna država samo prek čezmorskega ozemlja (se ne šteje),
   ll = točka za kompas, kadar središče cele države ni v Evropi (Rusija),
   del = del Evrope (S, SR, Z, V, J, JV), znan = znamenitost (s + na začetku, kadar je v množini: »Tam so …«).
   Sosede niso tu: igra jih prebere z zemljevida (js/svet-50m.js).

   VIRI (pregledano 27. 12. 2026):
   - prebivalci: Eurostat, demo_gind, 1. 1. 2026 (Turčija 1. 1. 2025); Belorusija, BiH, Kosovo, Rusija in Ukrajina: Svetovna banka, SP.POP.TOTL, 2025.
     Vatikan (manj kot tisoč) ni v nobeni od obeh zbirk. Eurostat in Svetovna banka se po zaokrožitvi ujemata povsod razen pri Cipru.
   - najvišji vrhovi: Wikidata (P610) in slovenska Wikipedija, Seznam najvišjih vrhov evropskih držav; dodatno CIA World Factbook in angleška Wikipedija
   - uradni jeziki: Wikidata (P37) in zbirka world-countries (mledoze); dodatno CIA World Factbook
   - morje: world-countries (landlocked) in angleška Wikipedija (Landlocked country); imena morij: CIA World Factbook (Location) in splošni atlas
   - deli Evrope: poimenovanje po učnem načrtu za geografijo (gov.si, 2011 in 2025); razporeditev držav je šolsko običajna, meje pa niso povsod enake (glej dogovore)
   - znamenitosti: vsaka preverjena v Wikidata (P17, država) in v opisu na angleški Wikipediji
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
   - Deli Evrope: Estonija, Latvija in Litva so v Vzhodni Evropi (drugod tudi v Severni), Hrvaška in Romunija v Jugovzhodni (tudi v Srednji ali Vzhodni),
     Grčija v Južni (tudi v Jugovzhodni), Danska v Severni, Nemčija v Srednji.
   - Gora Matterhorn stoji na meji Švice in Italije; namig velja za Švico, zato Italija nanjo nima kartice.
   - Rusija leži v Evropi in Aziji. Turčija tudi, vendar večinoma v Aziji, zato je ne iščemo. */
const NAMIGI_PODATKI = {
  al: { rod: 'Albanije', pr: 2336, morje: 'Jadransko in Jonsko morje', jez: ['albanščina'], vrh: ['Veliki Korab', 2764], del: 'JV', znan: 'mesto Berat, mesto tisočerih oken' },
  ad: { rod: 'Andore', pr: 89, morje: '', jez: ['katalonščina'], vrh: ['Coma Pedrosa', 2942], del: 'J', znan: 'smučišče Grandvalira' },
  at: { rod: 'Avstrije', pr: 9216, morje: '', jez: ['nemščina'], vrh: ['Veliki Klek (Grossglockner)', 3798], del: 'SR', znan: 'gora Veliki Klek (Grossglockner)' },
  be: { rod: 'Belgije', pr: 11955, morje: 'Severno morje', jez: ['nizozemščina', 'francoščina', 'nemščina'], vrh: ['Signal de Botrange', 694], del: 'Z', znan: 'Atomium, stavba v obliki atoma' },
  by: { rod: 'Belorusije', pr: 9083, morje: '', jez: ['beloruščina', 'ruščina'], vrh: ['Dzeržinska gora', 345], del: 'V', znan: 'grad Mir' },
  bg: { rod: 'Bolgarije', pr: 6423, morje: 'Črno morje', jez: ['bolgarščina'], vrh: ['Musala', 2925], del: 'JV', znan: 'Rilski samostan' },
  ba: { rod: 'Bosne in Hercegovine', pr: 3140, morje: 'Jadransko morje', jez: ['bosanščina', 'hrvaščina', 'srbščina'], vrh: ['Maglić', 2386], del: 'JV', znan: 'Stari most v Mostarju' },
  cy: { rod: 'Cipra', pr: 997, morje: 'Sredozemsko morje', jez: ['grščina', 'turščina'], vrh: ['Olimp (na Cipru)', 1952], del: 'J', znan: 'Afroditina skala' },
  dk: { rod: 'Danske', pr: 6026, morje: 'Severno in Baltsko morje', jez: ['danščina'], vrh: ['Møllehøj', 171], del: 'S', znan: 'kip Male morske deklice' },
  ee: { rod: 'Estonije', pr: 1361, morje: 'Baltsko morje', jez: ['estonščina'], vrh: ['Suur Munamägi', 318], del: 'V', znan: 'otok Saaremaa' },
  fi: { rod: 'Finske', pr: 5653, morje: 'Baltsko morje', jez: ['finščina', 'švedščina'], vrh: ['Halti', 1324], del: 'S', znan: 'Božičkova vas v mestu Rovaniemi' },
  fr: { rod: 'Francije', pr: 69112, morje: 'Atlantski ocean in Sredozemsko morje', jez: ['francoščina'], vrh: ['Mont Blanc', 4807], brez: ['br', 'sr'], del: 'Z', znan: 'Eifflov stolp' },
  gr: { rod: 'Grčije', pr: 10367, morje: 'Egejsko in Jonsko morje', jez: ['grščina'], vrh: ['Olimp', 2917], del: 'J', znan: 'starodavna Akropola' },
  hr: { rod: 'Hrvaške', pr: 3876, morje: 'Jadransko morje', jez: ['hrvaščina'], vrh: ['Dinara', 1831], del: 'JV', znan: '+Plitviška jezera' },
  ie: { rod: 'Irske', pr: 5511, morje: 'Atlantski ocean in Irsko morje', jez: ['irščina', 'angleščina'], vrh: ['Carrauntoohil', 1039], del: 'Z', znan: '+Moherski klifi, visoke stene nad morjem' },
  is: { rod: 'Islandije', pr: 394, morje: 'Atlantski ocean', jez: ['islandščina'], vrh: ['Hvannadalshnúkur', 2110], del: 'S', znan: 'gejzir Geysir' },
  it: { rod: 'Italije', pr: 58943, morje: 'Sredozemsko in Jadransko morje', jez: ['italijanščina'], vrh: ['Mont Blanc', 4807], del: 'J', znan: 'poševni stolp v Pisi' },
  xk: { rod: 'Kosova', pr: 1584, morje: '', jez: ['albanščina', 'srbščina'], vrh: ['Velika Rudoka', 2658], del: 'JV', znan: 'staro mesto Prizren' },
  lv: { rod: 'Latvije', pr: 1845, morje: 'Baltsko morje', jez: ['latvijščina'], vrh: ['Gaiziņkalns', 312], del: 'V', znan: 'zelo širok slap Ventas rumba' },
  li: { rod: 'Lihtenštajna', pr: 41, morje: '', jez: ['nemščina'], vrh: ['Grauspitz', 2599], del: 'SR', znan: 'gora Vorder Grauspitz' },
  lt: { rod: 'Litve', pr: 2888, morje: 'Baltsko morje', jez: ['litovščina'], vrh: ['Aukštojas', 294], del: 'V', znan: 'Hrib križev' },
  lu: { rod: 'Luksemburga', pr: 691, morje: '', jez: ['luksemburščina', 'francoščina', 'nemščina'], vrh: ['Kneiff', 560], del: 'Z', znan: 'grad Vianden' },
  hu: { rod: 'Madžarske', pr: 9488, morje: '', jez: ['madžarščina'], vrh: ['Kékes', 1014], del: 'SR', znan: 'Blatno jezero (Balaton)' },
  mt: { rod: 'Malte', pr: 588, morje: 'Sredozemsko morje', jez: ['malteščina', 'angleščina'], vrh: ['Ta’ Dmejrek', 253], del: 'J', znan: '+templji Ġgantija' },
  md: { rod: 'Moldavije', pr: 2366, morje: '', jez: ['romunščina'], vrh: ['Bălănești', 430], del: 'V', znan: 'skalni samostan Orheiul Vechi' },
  mc: { rod: 'Monaka', pr: 39, morje: 'Sredozemsko morje', jez: ['francoščina'], vrh: ['Chemin des Révoires', 162], del: 'Z', znan: 'dirkališče formule 1 po mestnih ulicah' },
  de: { rod: 'Nemčije', pr: 83467, morje: 'Severno in Baltsko morje', jez: ['nemščina'], vrh: ['Zugspitze', 2962], del: 'SR', znan: 'grad Neuschwanstein' },
  nl: { rod: 'Nizozemske', pr: 18130, morje: 'Severno morje', jez: ['nizozemščina'], vrh: ['Vaalserberg', 322], del: 'Z', znan: '+mlini na veter v Kinderdijku' },
  no: { rod: 'Norveške', pr: 5627, morje: 'Severno in Norveško morje', jez: ['norveščina'], vrh: ['Galdhøpiggen', 2469], del: 'S', znan: 'zaliv Geirangerfjord' },
  pl: { rod: 'Poljske', pr: 36333, morje: 'Baltsko morje', jez: ['poljščina'], vrh: ['Rysy', 2499], del: 'SR', znan: 'grad Wawel v Krakovu' },
  pt: { rod: 'Portugalske', pr: 11424, morje: 'Atlantski ocean', jez: ['portugalščina'], vrh: ['Pico (na Azorih)', 2351], del: 'J', znan: 'rt Roca, najzahodnejša točka celinske Evrope' },
  ro: { rod: 'Romunije', pr: 19041, morje: 'Črno morje', jez: ['romunščina'], vrh: ['Moldoveanu', 2544], del: 'JV', znan: 'grad Bran, znan kot Drakulov grad' },
  ru: { rod: 'Rusije', pr: 143513, morje: 'Baltsko morje, Črno morje in druga', jez: ['ruščina'], vrh: ['Elbrus', 5642], ll: [56, 40], del: 'V', znan: 'Rdeči trg' },
  sm: { rod: 'San Marina', pr: 34, morje: '', jez: ['italijanščina'], vrh: ['Monte Titano', 739], del: 'J', znan: 'gora Monte Titano' },
  mk: { rod: 'Severne Makedonije', pr: 1819, morje: '', jez: ['makedonščina', 'albanščina'], vrh: ['Veliki Korab', 2764], del: 'JV', znan: 'mesto Ohrid ob Ohridskem jezeru' },
  sk: { rod: 'Slovaške', pr: 5409, morje: '', jez: ['slovaščina'], vrh: ['Gerlachovský štít', 2655], del: 'SR', znan: 'Spiški grad' },
  si: { rod: 'Slovenije', pr: 2135, morje: 'Jadransko morje', jez: ['slovenščina'], vrh: ['Triglav', 2864], del: 'SR', znan: 'Blejsko jezero' },
  rs: { rod: 'Srbije', pr: 6532, morje: '', jez: ['srbščina'], vrh: ['Midžor', 2169], del: 'JV', znan: '+skalni stolpi Đavolja varoš' },
  tr: { rod: 'Turčije', pr: 85665, morje: 'Sredozemsko, Egejsko in Črno morje', jez: ['turščina'], vrh: ['Ararat', 5137], del: 'JV', znan: 'pokrajina Kapadokija' },
  ua: { rod: 'Ukrajine', pr: 38980, morje: 'Črno in Azovsko morje', jez: ['ukrajinščina'], vrh: ['Goverla', 2061], del: 'V', znan: '+Potemkinove stopnice v Odesi' },
  va: { rod: 'Vatikana', pr: .8, morje: '', jez: ['italijanščina'], vrh: ['Vatikanski grič', 75], del: 'J', znan: 'bazilika svetega Petra' },
  gb: { rod: 'Združenega kraljestva', pr: 69554, morje: 'Atlantski ocean in Severno morje', jez: ['angleščina'], vrh: ['Ben Nevis', 1345], del: 'Z', znan: 'kamniti krog Stonehenge' },
  cz: { rod: 'Češke', pr: 10916, morje: '', jez: ['češčina'], vrh: ['Sněžka', 1603], del: 'SR', znan: 'Karlov most' },
  me: { rod: 'Črne gore', pr: 623, morje: 'Jadransko morje', jez: ['črnogorščina'], vrh: ['Zla Kolata', 2534], del: 'JV', znan: 'zaliv Boka Kotorska' },
  es: { rod: 'Španije', pr: 49590, morje: 'Sredozemsko morje in Atlantski ocean', jez: ['španščina'], vrh: ['Teide (na Kanarskih otokih)', 3715], del: 'J', znan: 'cerkev Sagrada Família' },
  se: { rod: 'Švedske', pr: 10606, morje: 'Baltsko in Severno morje', jez: ['švedščina'], vrh: ['Kebnekaise', 2097], del: 'S', znan: 'ledeni hotel v kraju Jukkasjärvi' },
  ch: { rod: 'Švice', pr: 9124, morje: '', jez: ['nemščina', 'francoščina', 'italijanščina', 'retoromanščina'], vrh: ['Dufourspitze (Monte Rosa)', 4634], del: 'SR', znan: 'gora Matterhorn' },
};

const NAMIGI_ISKANE = 'al at ba be bg by ch cz de dk ee es fi fr gb gr hr hu ie is it lt lv md me mk nl no pl pt ro rs ru se sk ua xk'.split(' ');

/* Namigi, primerjave, vprašanje za spomin, točke in izbor držav dneva. Brez brskalnika, da jih lahko preveri tudi orodja/preveri_namige.js. */
const NAMIGI = (() => {
  const P = NAMIGI_PODATKI, VSE = Object.keys(P), SLO = P.si.pr;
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
  /* v primerjavi s Slovenijo, brez števil prebivalcev. Kartica pove »približno 4‑krat toliko«, namig pa razpon »4‑ do 9‑krat«:
     natančen namig bi skoraj vedno že sam izdal državo (preveri_namige.js). */
  const krat = k => { const r = P[k].pr / SLO; return r >= 25 ? Math.round(r / 10) * 10 : Math.round(r); };
  const RAZPONI = [
    [.95, 'Ima manj prebivalcev kot Slovenija.'], [1.05, 'Ima približno toliko prebivalcev kot Slovenija.'], [3.5, 'Ima več prebivalcev kot Slovenija, a največ 3\u2011krat toliko.'],
    [9.5, 'Ima 4\u2011 do 9\u2011krat toliko prebivalcev kot Slovenija.'], [Infinity, 'Ima več kot 10\u2011krat toliko prebivalcev kot Slovenija.']];
  const razpon = k => RAZPONI.findIndex(x => P[k].pr / SLO <= x[0]), imaPreb = k => RAZPONI[razpon(k)][1];
  function prebKartica(k) {
    const r = P[k].pr / SLO;
    if (k === 'si') return 'približno 2 milijona';
    return (r < .5 ? 'precej manj' : r < .95 ? 'manj' : r <= 1.05 ? 'približno toliko' : r < 1.2 ? 'malo več' : r < 1.75 ? 'več (a manj kot 2\u2011krat)' : `približno ${krat(k)}\u2011krat toliko`) + ' kot v Sloveniji';
  }
  const nSosed = k => sos(k).size;
  const jeziki = k => { const j = P[k].jez; return (j.length === 1 ? 'Uradni jezik je ' : j.length === 2 ? 'Uradna jezika sta ' : 'Uradni jeziki so ') + nasteti(j); };
  const vrh = k => `${P[k].vrh[0]}, ${P[k].vrh[1]}\u00a0m`;
  const vAziji = k => drz(k).c.includes('Azija');
  const znan = k => P[k].znan.replace(/^\+/, ''), jeZnan = k => `Tam ${P[k].znan[0] === '+' ? 'so' : 'je'} ${znan(k)}`;
  const tozilnik = ime => ime.replace(/a(?=\s|$)/g, 'o');   // Italija → Italijo, Črna gora → Črno goro; moška in srednja imena so enaka
  const prva = k => [...drz(k).sl][0].toLocaleUpperCase('sl'), zadnja = k => [...drz(k).sl].pop().toLocaleUpperCase('sl');
  const crka = c => `<b class="crka">${c}</b>`;
  const NA_OTOKU = ['cy', 'gb', 'ie', 'is', 'mt'];

  /* 3. namig: soseda, ki izbor zoži, a države (če se da) še ne izda. Primerja se s tem, kar ostane po prvih dveh namigih.
     Islandija, Irska in Združeno kraljestvo dobijo namig o otoku (edina soseda bi državo takoj izdala). */
  const sosedaMem = {};
  function soseda(c) {
    if (c in sosedaMem) return sosedaMem[c];
    if (NA_OTOKU.includes(c)) return sosedaMem[c] = null;
    const ost = VSE.filter(x => VRSTE[0].ustreza(x, c) && VRSTE[1].ustreza(x, c));
    const kand = [...sos(c)].map(n => ({ n, st: ost.filter(x => sos(x).has(n)).length, pr: P[n] ? P[n].pr : 0 })).filter(x => x.pr >= 1000 || sos(c).size === 1);
    const ocena = x => x.st > 1 && x.st < ost.length ? x.st : x.st === 1 ? 100 : 200;   // najprej zoži na dve ali več, potem na eno, nazadnje brez učinka
    kand.sort((a, b) => ocena(a) - ocena(b) || b.pr - a.pr);
    return sosedaMem[c] = kand[0].n;
  }

  /* ustreza(u, c): ali za državo u velja namig o iskani državi c */
  const VRSTE = [
    { id: 'lega', ikona: '🌍', ime: 'Lega in morje', ustreza: (u, c) => P[u].del === P[c].del && !P[u].morje === !P[c].morje,
      namig: k => `Leži ${vDelu(k)}. ${P[k].morje ? 'Ima morje.' : 'Nima morja.'}` },
    { id: 'preb', ikona: '👥', ime: 'Prebivalci', ustreza: (u, c) => razpon(u) === razpon(c), namig: imaPreb },
    { id: 'soseda', ikona: '🤝', ime: 'Soseda', ustreza: (u, c) => soseda(c) ? sos(u).has(soseda(c)) : NA_OTOKU.includes(u),
      namig: k => soseda(k) ? `Meji na ${tozilnik(drz(soseda(k)).sl)}.` : 'Leži na otoku.' },
    { id: 'zadnja', ikona: '…a', ime: 'Zadnja črka', ustreza: (u, c) => zadnja(u) === zadnja(c), namig: k => `Ime se konča na črko ${crka(zadnja(k))}.` },
    { id: 'jezik', ikona: '💬', ime: 'Jezik', ustreza: (u, c) => P[u].jez.slice().sort().join() === P[c].jez.slice().sort().join(), namig: k => jeziki(k) + '.' },
    { id: 'znan', ikona: '📸', ime: 'Znamenitost', ustreza: (u, c) => znan(u) === znan(c), namig: k => jeZnan(k) + '.' },
    { id: 'prva', ikona: 'A…', ime: 'Prva črka', ustreza: (u, c) => prva(u) === prva(c), namig: k => `Ime se začne na črko ${crka(prva(k))}.` },
    { id: 'mesto', ikona: '🏛️', ime: 'Glavno mesto', ustreza: (u, c) => drz(u).p === drz(c).p, namig: k => `Glavno mesto je ${drz(k).p}.` },
  ];
  const MESTO = VRSTE.length;   // glavno mesto je zadnji namig

  /* vrstice za povratno informacijo: samo o namigih, ki so že odkriti; u = ugibana, c = iskana */
  function primerjaj(i, u, c) {
    const v = VRSTE[i], ok = v.ustreza(u, c), r = (o, t) => ({ ok: o, t }), so = soseda(c);
    switch (v.id) {
      case 'lega': return [P[u].del === P[c].del ? r(true, `Tudi leži ${vDelu(u)}.`) : r(false, `Leži ${vDelu(u)}, ne ${vDelu(c).replace(' Evropi', '')}.`),
        !P[u].morje === !P[c].morje ? r(true, P[u].morje ? 'Tudi ima morje.' : 'Tudi nima morja.') : r(false, P[u].morje ? 'Ima morje, iskana država pa ne.' : 'Nima morja, iskana država pa ga ima.')];
      case 'preb': return [ok ? r(true, 'Število prebivalcev se ujema.') : r(false, `Število prebivalcev se ne ujema: ${prebKartica(u)}.`)];
      case 'soseda': return [so ? r(ok, u === so ? `To je ${drz(so).sl}, iskana država pa meji nanjo.` : `${ok ? 'Tudi meji' : 'Ne meji'} na ${tozilnik(drz(so).sl)}.`) : r(ok, ok ? 'Tudi leži na otoku.' : 'Ne leži na otoku.')];
      case 'zadnja': return [r(ok, ok ? `Tudi se konča na ${crka(zadnja(c))}.` : `Konča se na ${crka(zadnja(u))}, ne na ${crka(zadnja(c))}.`)];
      case 'prva': return [r(ok, ok ? `Tudi se začne na ${crka(prva(c))}.` : `Začne se na ${crka(prva(u))}, ne na ${crka(prva(c))}.`)];
      case 'jezik': { if (ok) return [r(true, 'Uradni jezik se ujema.')];
        const sk = P[u].jez.filter(j => P[c].jez.includes(j));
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

  return { nastavi(d, s) { drz = d; sos = s; Object.keys(sosedaMem).forEach(k => delete sosedaMem[k]); }, VRSTE, MESTO, primerjaj, soseda, vprasanja, vprasanje, TOC, vredna, tocke, zig, NA_DAN, drzaveDneva, skupnaDneva,
    delIme, prebKartica, prebivalci, priblizno, nSosed, nasteti, sklon, vrh, vAziji, znan, smer, TOPLOTA, toplota };
})();
if (typeof module !== 'undefined') module.exports = { NAMIGI_PODATKI, NAMIGI_ISKANE, NAMIGI };
