/* Zemljevid sveta: podatki in besedila za igro Skrivnostne države (js/zemljevid-novo.js). Zaenkrat samo Evropa (47 držav igre).

   POLJA: rod = ime v rodilniku (»zahodno od Avstrije«), pr = prebivalci v tisočih (igra jih zaokroži), morje = '' pomeni brez morja,
   jez = uradni jeziki, vrh = [ime, višina v metrih], brez = mejna država samo prek čezmorskega ozemlja (se ne šteje),
   ll = točka za smer in toploto, kadar središče cele države ni v Evropi (Rusija).
   Sosede niso tu: igra jih prebere z zemljevida (js/svet-50m.js).

   VIRI (pregledano 27. 12. 2026):
   - prebivalci: Eurostat, demo_gind, 1. 1. 2026 (Turčija 1. 1. 2025); Belorusija, BiH, Kosovo, Rusija in Ukrajina: Svetovna banka, SP.POP.TOTL, 2025.
     Vatikan (manj kot tisoč) ni v nobeni od obeh zbirk. Eurostat in Svetovna banka se po zaokrožitvi ujemata povsod razen pri Cipru.
   - najvišji vrhovi: Wikidata (P610) in slovenska Wikipedija, Seznam najvišjih vrhov evropskih držav; dodatno CIA World Factbook in angleška Wikipedija
   - uradni jeziki: Wikidata (P37) in zbirka world-countries (mledoze); dodatno CIA World Factbook
   - morje: world-countries (landlocked) in angleška Wikipedija (Landlocked country); imena morij: CIA World Factbook (Location) in splošni atlas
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
   - Rusija leži v Evropi in Aziji. Turčija tudi, vendar večinoma v Aziji, zato je ne iščemo. */
const NAMIGI_PODATKI = {
  al: { rod: 'Albanije', pr: 2336, morje: 'Jadransko in Jonsko morje', jez: ['albanščina'], vrh: ['Veliki Korab', 2764] },
  ad: { rod: 'Andore', pr: 89, morje: '', jez: ['katalonščina'], vrh: ['Coma Pedrosa', 2942] },
  at: { rod: 'Avstrije', pr: 9216, morje: '', jez: ['nemščina'], vrh: ['Veliki Klek (Grossglockner)', 3798] },
  be: { rod: 'Belgije', pr: 11955, morje: 'Severno morje', jez: ['nizozemščina', 'francoščina', 'nemščina'], vrh: ['Signal de Botrange', 694] },
  by: { rod: 'Belorusije', pr: 9083, morje: '', jez: ['beloruščina', 'ruščina'], vrh: ['Dzeržinska gora', 345] },
  bg: { rod: 'Bolgarije', pr: 6423, morje: 'Črno morje', jez: ['bolgarščina'], vrh: ['Musala', 2925] },
  ba: { rod: 'Bosne in Hercegovine', pr: 3140, morje: 'Jadransko morje', jez: ['bosanščina', 'hrvaščina', 'srbščina'], vrh: ['Maglić', 2386] },
  cy: { rod: 'Cipra', pr: 997, morje: 'Sredozemsko morje', jez: ['grščina', 'turščina'], vrh: ['Olimp (na Cipru)', 1952] },
  dk: { rod: 'Danske', pr: 6026, morje: 'Severno in Baltsko morje', jez: ['danščina'], vrh: ['Møllehøj', 171] },
  ee: { rod: 'Estonije', pr: 1361, morje: 'Baltsko morje', jez: ['estonščina'], vrh: ['Suur Munamägi', 318] },
  fi: { rod: 'Finske', pr: 5653, morje: 'Baltsko morje', jez: ['finščina', 'švedščina'], vrh: ['Halti', 1324] },
  fr: { rod: 'Francije', pr: 69112, morje: 'Atlantski ocean in Sredozemsko morje', jez: ['francoščina'], vrh: ['Mont Blanc', 4807], brez: ['br', 'sr'] },
  gr: { rod: 'Grčije', pr: 10367, morje: 'Egejsko in Jonsko morje', jez: ['grščina'], vrh: ['Olimp', 2917] },
  hr: { rod: 'Hrvaške', pr: 3876, morje: 'Jadransko morje', jez: ['hrvaščina'], vrh: ['Dinara', 1831] },
  ie: { rod: 'Irske', pr: 5511, morje: 'Atlantski ocean in Irsko morje', jez: ['irščina', 'angleščina'], vrh: ['Carrauntoohil', 1039] },
  is: { rod: 'Islandije', pr: 394, morje: 'Atlantski ocean', jez: ['islandščina'], vrh: ['Hvannadalshnúkur', 2110] },
  it: { rod: 'Italije', pr: 58943, morje: 'Sredozemsko in Jadransko morje', jez: ['italijanščina'], vrh: ['Mont Blanc', 4807] },
  xk: { rod: 'Kosova', pr: 1584, morje: '', jez: ['albanščina', 'srbščina'], vrh: ['Velika Rudoka', 2658] },
  lv: { rod: 'Latvije', pr: 1845, morje: 'Baltsko morje', jez: ['latvijščina'], vrh: ['Gaiziņkalns', 312] },
  li: { rod: 'Lihtenštajna', pr: 41, morje: '', jez: ['nemščina'], vrh: ['Grauspitz', 2599] },
  lt: { rod: 'Litve', pr: 2888, morje: 'Baltsko morje', jez: ['litovščina'], vrh: ['Aukštojas', 294] },
  lu: { rod: 'Luksemburga', pr: 691, morje: '', jez: ['luksemburščina', 'francoščina', 'nemščina'], vrh: ['Kneiff', 560] },
  hu: { rod: 'Madžarske', pr: 9488, morje: '', jez: ['madžarščina'], vrh: ['Kékes', 1014] },
  mt: { rod: 'Malte', pr: 588, morje: 'Sredozemsko morje', jez: ['malteščina', 'angleščina'], vrh: ['Ta’ Dmejrek', 253] },
  md: { rod: 'Moldavije', pr: 2366, morje: '', jez: ['romunščina'], vrh: ['Bălănești', 430] },
  mc: { rod: 'Monaka', pr: 39, morje: 'Sredozemsko morje', jez: ['francoščina'], vrh: ['Chemin des Révoires', 162] },
  de: { rod: 'Nemčije', pr: 83467, morje: 'Severno in Baltsko morje', jez: ['nemščina'], vrh: ['Zugspitze', 2962] },
  nl: { rod: 'Nizozemske', pr: 18130, morje: 'Severno morje', jez: ['nizozemščina'], vrh: ['Vaalserberg', 322] },
  no: { rod: 'Norveške', pr: 5627, morje: 'Severno in Norveško morje', jez: ['norveščina'], vrh: ['Galdhøpiggen', 2469] },
  pl: { rod: 'Poljske', pr: 36333, morje: 'Baltsko morje', jez: ['poljščina'], vrh: ['Rysy', 2499] },
  pt: { rod: 'Portugalske', pr: 11424, morje: 'Atlantski ocean', jez: ['portugalščina'], vrh: ['Pico (na Azorih)', 2351] },
  ro: { rod: 'Romunije', pr: 19041, morje: 'Črno morje', jez: ['romunščina'], vrh: ['Moldoveanu', 2544] },
  ru: { rod: 'Rusije', pr: 143513, morje: 'Baltsko morje, Črno morje in druga', jez: ['ruščina'], vrh: ['Elbrus', 5642], ll: [56, 40] },
  sm: { rod: 'San Marina', pr: 34, morje: '', jez: ['italijanščina'], vrh: ['Monte Titano', 739] },
  mk: { rod: 'Severne Makedonije', pr: 1819, morje: '', jez: ['makedonščina', 'albanščina'], vrh: ['Veliki Korab', 2764] },
  sk: { rod: 'Slovaške', pr: 5409, morje: '', jez: ['slovaščina'], vrh: ['Gerlachovský štít', 2655] },
  si: { rod: 'Slovenije', pr: 2135, morje: 'Jadransko morje', jez: ['slovenščina'], vrh: ['Triglav', 2864] },
  rs: { rod: 'Srbije', pr: 6532, morje: '', jez: ['srbščina'], vrh: ['Midžor', 2169] },
  tr: { rod: 'Turčije', pr: 85665, morje: 'Sredozemsko, Egejsko in Črno morje', jez: ['turščina'], vrh: ['Ararat', 5137] },
  ua: { rod: 'Ukrajine', pr: 38980, morje: 'Črno in Azovsko morje', jez: ['ukrajinščina'], vrh: ['Goverla', 2061] },
  va: { rod: 'Vatikana', pr: .8, morje: '', jez: ['italijanščina'], vrh: ['Vatikanski grič', 75] },
  gb: { rod: 'Združenega kraljestva', pr: 69554, morje: 'Atlantski ocean in Severno morje', jez: ['angleščina'], vrh: ['Ben Nevis', 1345] },
  cz: { rod: 'Češke', pr: 10916, morje: '', jez: ['češčina'], vrh: ['Sněžka', 1603] },
  me: { rod: 'Črne gore', pr: 623, morje: 'Jadransko morje', jez: ['črnogorščina'], vrh: ['Zla Kolata', 2534] },
  es: { rod: 'Španije', pr: 49590, morje: 'Sredozemsko morje in Atlantski ocean', jez: ['španščina'], vrh: ['Teide (na Kanarskih otokih)', 3715] },
  se: { rod: 'Švedske', pr: 10606, morje: 'Baltsko in Severno morje', jez: ['švedščina'], vrh: ['Kebnekaise', 2097] },
  ch: { rod: 'Švice', pr: 9124, morje: '', jez: ['nemščina', 'francoščina', 'italijanščina', 'retoromanščina'], vrh: ['Dufourspitze (Monte Rosa)', 4634] },
};
/* Iskane države (37). Niso med njimi: zelo majhne (Andora, Lihtenštajn, Luksemburg, Malta, Monako, San Marino, Vatikan in Ciper),
   Slovenija (z njo primerjamo prebivalce) in Turčija (večinoma v Aziji). Njihove kartice vseeno delujejo.
   Vrstnega reda ne spreminjaj: iz njega se izračuna primer dneva. */
const NAMIGI_ISKANE = 'al at ba be bg by ch cz de dk ee es fi fr gb gr hr hu ie is it lt lv md me mk nl no pl pt ro rs ru se sk ua xk'.split(' ');

/* Besedila namigov in primerjave ugiba z iskano državo. Brez brskalnika, da jih lahko preveri tudi orodja/preveri_namige.js. */
const NAMIGI = (() => {
  const P = NAMIGI_PODATKI, SLO = P.si.pr;
  let drz = null, sos = null;   // drz(k) = zapis iz IGRA_DRZAVE, sos(k) = Set kod sosed
  const nasteti = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' in ' + a[a.length - 1];
  const sklon = (n, e, d, t, p) => { const m = n % 100; return m === 1 ? e : m === 2 ? d : m === 3 || m === 4 ? t : p; };
  /* prebivalci v tisočih: nad 20 milijonov na 5, nad 10 na 1, nad 1 na pol milijona, manj na 100 ali 10 tisoč */
  const zaokr = n => { const na = n >= 20000 ? 5000 : n >= 10000 ? 1000 : n >= 950 ? 500 : n >= 100 ? 100 : 10; return n < 1 ? 0 : Math.round(n / na) * na; };
  function prebivalci(k) {
    const n = zaokr(P[k].pr);
    if (!n) return 'manj kot tisoč';
    if (n < 1000) return n + ' tisoč';
    const m = Math.floor(n / 1000);
    return `${m} ${sklon(m, 'milijon', 'milijona', 'milijone', 'milijonov')}${n % 1000 ? ' in pol' : ''}`;
  }
  const priblizno = k => (P[k].pr < 1 ? '' : 'približno ') + prebivalci(k);
  function kolikoSlo(k) {
    const r = P[k].pr / SLO;
    if (r < .5) return 'To je precej manj, kot jih ima Slovenija.';
    if (r < .8) return 'To je manj, kot jih ima Slovenija.';
    if (r < .95) return 'To je malo manj, kot jih ima Slovenija.';
    if (r <= 1.05) return 'To je približno toliko, kot jih ima Slovenija.';
    if (r < 1.2) return 'To je malo več, kot jih ima Slovenija.';
    if (r < 1.75) return 'To je več, kot jih ima Slovenija, a manj kot 2\u2011krat toliko.';
    return `To je približno ${r >= 20 ? Math.round(r / 10) * 10 : Math.round(r)}\u2011krat toliko, kot jih ima Slovenija.`;
  }
  const nSosed = k => sos(k).size;
  const sosede = n => n ? `${n} ${sklon(n, 'sosedo', 'sosedi', 'sosede', 'sosed')}` : 'nobene sosede';
  const jeziki = k => { const j = P[k].jez; return (j.length === 1 ? 'Uradni jezik je ' : j.length === 2 ? 'Uradna jezika sta ' : 'Uradni jeziki so ') + nasteti(j); };
  const vrh = k => `${P[k].vrh[0]}, ${P[k].vrh[1]}\u00a0m`;
  const vAziji = k => drz(k).c.includes('Azija');

  const VRSTE = [
    { id: 'morje', ikona: '🌍', ime: 'Celina in morje',
      kljuc: k => [vAziji(k), !!P[k].morje].join(),
      namig: k => `Leži v ${vAziji(k) ? 'Evropi in Aziji' : 'Evropi'}. ${P[k].morje ? 'Ima morje.' : 'Nima morja.'}` },
    { id: 'preb', ikona: '👥', ime: 'Prebivalci',
      kljuc: k => zaokr(P[k].pr),
      namig: k => `Ima ${priblizno(k)} prebivalcev. ${kolikoSlo(k)}` },
    { id: 'sosede', ikona: '🤝', ime: 'Sosede',
      kljuc: k => nSosed(k),
      namig: k => nSosed(k) ? `Ima ${sosede(nSosed(k))}.` : 'Nima nobene sosede na kopnem.' },
    { id: 'jezik', ikona: '💬', ime: 'Jezik',
      kljuc: k => P[k].jez.slice().sort().join(),
      namig: k => jeziki(k) + '.' },
    { id: 'vrh', ikona: '⛰️', ime: 'Najvišji vrh',
      kljuc: k => P[k].vrh.join(),
      namig: k => `Najvišji vrh je ${vrh(k)}.` },
    { id: 'mesto', ikona: '🏛️', ime: 'Glavno mesto',
      kljuc: k => drz(k).p,
      namig: k => `Glavno mesto je ${drz(k).p}.` },
  ];

  /* vrstice za povratno informacijo: samo o namigih, ki so že odkriti; u = ugibana, c = iskana */
  function primerjaj(i, u, c) {
    const v = VRSTE[i], enako = v.kljuc(u) === v.kljuc(c), r = (ok, t) => ({ ok, t });
    if (v.id === 'morje') {
      const a = [];
      if (vAziji(u) !== vAziji(c)) a.push(r(false, vAziji(u) ? 'Leži tudi v Aziji, iskana država pa ne.' : 'Ne leži v Aziji, iskana država pa tudi tam.'));
      a.push(!!P[u].morje === !!P[c].morje ? r(true, P[u].morje ? 'Tudi ima morje.' : 'Tudi nima morja.')
        : r(false, P[u].morje ? 'Ima morje, iskana država pa ne.' : 'Nima morja, iskana država pa ga ima.'));
      return a;
    }
    if (v.id === 'preb') return [enako ? r(true, `Prav tako ima ${priblizno(u)} prebivalcev.`) : r(false, `Ima ${priblizno(u)} prebivalcev, ne ${prebivalci(c)}.`)];
    if (v.id === 'sosede') { const a = nSosed(u), b = nSosed(c);
      return [enako ? r(true, a ? `Prav tako ima ${sosede(a)}.` : 'Tudi nima nobene sosede.') : r(false, !a ? `Nima nobene sosede, iskana država pa ima ${sosede(b)}.` : !b ? `Ima ${sosede(a)}, iskana država pa nobene.` : `Ima ${sosede(a)}, ne ${b}.`)]; }
    if (v.id === 'jezik') {
      if (enako) return [r(true, `Tudi tam velja: ${jeziki(u)[0].toLowerCase() + jeziki(u).slice(1)}.`)];
      const sk = P[u].jez.filter(j => P[c].jez.includes(j));
      return [r(false, sk.length ? `${sk.length > 1 ? 'Skupni jeziki' : 'Skupni jezik'}: ${nasteti(sk)}. Drugo se ne ujema.` : `${jeziki(u)}, ne ${nasteti(P[c].jez)}.`)];
    }
    if (v.id === 'vrh') return [enako ? r(true, `Najvišji vrh je isti: ${P[u].vrh[0]}.`) : r(false, `Najvišji vrh je ${vrh(u)}, ne ${vrh(c)}.`)];
    return [r(false, `Glavno mesto je ${drz(u).p}, ne ${drz(c).p}.`)];
  }

  /* primer dneva: pet držav, za vse enake; v enem krogu (7 dni) se nobena ne ponovi */
  const NA_PRIMER = 5;
  function primerDneva(kljuc) {
    const [y, m, d] = kljuc.split('-').map(Number), dan = Math.floor(Date.UTC(y, m - 1, d) / 864e5), v = NAMIGI_ISKANE.slice(), krog = Math.floor(v.length / NA_PRIMER);
    let s = Math.floor(dan / krog) * 7919 + 17;
    const nak = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(nak() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
    return v.slice(dan % krog * NA_PRIMER, (dan % krog + 1) * NA_PRIMER);
  }

  const SMERI = ['severno', 'severovzhodno', 'vzhodno', 'jugovzhodno', 'južno', 'jugozahodno', 'zahodno', 'severozahodno'];
  const smer = kot => SMERI[Math.round(kot / 45) % 8];
  /* merilnik, umerjen za Evropo: soseda je vedno vroča, sicer odloča razdalja med središčema držav (km) */
  const TOPLOTA = [{ do: 650, ime: 'Vroče', ikona: '🔥', barva: '#d7301f' }, { do: 1200, ime: 'Toplo', ikona: '☀️', barva: '#ff9a3c' }, { do: 2000, ime: 'Hladno', ikona: '❄️', barva: '#a9d5ee' }, { do: Infinity, ime: 'Ledeno', ikona: '🧊', barva: '#5b8fd9' }];
  const toplota = (km, mejita) => mejita ? 0 : TOPLOTA.findIndex(t => km <= t.do);

  return { nastavi(d, s) { drz = d; sos = s; }, VRSTE, primerjaj, primerDneva, prebivalci, zaokr, priblizno, nSosed, nasteti, sklon, vrh, vAziji, smer, TOPLOTA, toplota };
})();
if (typeof module !== 'undefined') module.exports = { NAMIGI_PODATKI, NAMIGI_ISKANE, NAMIGI };
