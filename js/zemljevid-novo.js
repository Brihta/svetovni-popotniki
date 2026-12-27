/* Zemljevid sveta: novosti (Claudio, 27. 12. 2026). Naloži jih zemljevid-igra.html, zaenkrat SAMO za pik5 (NOVO_VIDI).
   Datoteka ovije funkcije iz zemljevid-igra.html (kot vadba.js v Brihta-MAT); brez nje je igra natanko takšna kot prej.
   1. dva nova načina: Obris (oblika države) in Poimenuj (država je označena, otrok izbere ime)
   2. posebne poti: Sosede Slovenije, Evropska unija, Nekdanja Jugoslavija, Sredozemlje, Velikani, Palčki, Ob ekvatorju
   3. smerokaz: po napaki pove smer neba in razdaljo do iskane države
   4. Skrivnostne države: pet držav v Evropi po namigih, na čas; vsak dan isti primer za vse in naključna vaja (podatki: js/zemljevid-namigi.js)
   5. zanimivosti v Raziskuj in na cilju, žigi za vsak način
   6. napredek za vsak račun posebej, shranjen tudi v Supabase (sola/supabase_zemljevid_napredek.sql)
   7. zemljevid se ob vrtenju tablice ali spremembi okna prilagodi */
'use strict';
{
/* ============ shramba po računu ============ */
if (ucenec) {
  const stari = KLJUC, prevzel = 'brihta-zemljevid-prevzel';
  KLJUC = stari + ':' + ucenec.id;
  let moj = null; try { moj = JSON.parse(localStorage.getItem(KLJUC)); } catch (e) {}
  if (!moj) {
    // stari napredek je bil skupen za napravo: prevzame ga prvi prijavljeni, naslednji na isti napravi začnejo sami
    let kdo = null; try { kdo = localStorage.getItem(prevzel); } catch (e) {}
    moj = !kdo ? S : { tiho: S.tiho, glasba: S.glasba };
    try { if (!kdo) localStorage.setItem(prevzel, ucenec.id); } catch (e) {}
  }
  S = moj;
  S.st = S.st || {}; S.rek = S.rek || {}; S.izbor = S.izbor || {}; S.tek = S.tek || {}; S.tekKonc = S.tekKonc || [];
  izbObm = S.izbor.obm || 'Evropa'; izbNac = S.izbor.nac || 'ime'; izbDol = S.izbor.dol ?? 10; tekObm = S.tekObm || 'Evropa';
}
S.skr = S.skr || {};   // stara igra Skrivnostna država (toplo–hladno, do 27. 12. 2026): { 'YYYY-MM-DD': število poskusov }; samo še hranimo, igra jih ne rabi

/* ============ posebne poti ============ */
const POTI = [
  { id: 'sosede', barva: '#1f9a55', ime: 'Sosede Slovenije', kratko: 'Sosede<br>Slovenije', toz: 'Slovenijo in vse sosede', ext: [[5, 35.5], [24, 50]], k: 'si it at hu hr' },
  { id: 'eu', barva: '#2f4fc6', ime: 'Evropska unija', kratko: 'Evropska<br>unija', toz: 'vso Evropsko unijo', ext: [[-11, 34], [35, 70]], k: 'at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se' },
  { id: 'jug', barva: '#7a3fc4', ime: 'Nekdanja Jugoslavija', kratko: 'Nekdanja<br>Jugoslavija', toz: 'vso nekdanjo Jugoslavijo', ext: [[12.5, 40.3], [24, 47.2]], k: 'si hr ba rs me mk xk' },
  { id: 'sred', barva: '#0b8fa8', ime: 'Ob Sredozemlju', kratko: 'Ob Sredo-<br>zemlju', toz: 'vse države ob Sredozemskem morju', ext: [[-13, 22], [43, 50]], k: 'es fr mc it si hr ba me al gr tr cy sy lb il ps eg ly tn dz ma mt' },
  { id: 'velikani', barva: '#d6452b', ime: 'Velikani sveta', kratko: 'Velikani<br>sveta', toz: 'vseh deset velikanov', ext: [[-170, -56], [180, 78]], k: 'ru ca cn us br au in ar kz dz' },
  { id: 'palcki', barva: '#c98a00', ime: 'Palčki sveta', kratko: 'Palčki<br>sveta', toz: 'vseh deset palčkov', ext: [[-170, -56], [180, 78]], k: 'va mc nr tv sm li mh kn mv mt' },
  { id: 'ekvator', barva: '#b0357e', ime: 'Ob ekvatorju', kratko: 'Ob<br>ekvatorju', toz: 'vse države na ekvatorju', ext: [[-95, -36], [142, 36]], k: 'ec co br st ga cg cd ug ke so id' },
];
const jePot = id => POTI.some(p => p.id === id);
POTI.forEach(p => {
  p.k.split(' ').forEach(k => PO_K.get(k).c.push(p.id));
  TOZILNIK[p.id] = p.toz; OBMOCJA.push(p);
});

/* ============ nova načina ============ */
NACINI.obris = 'Obris'; NACINI.poimenuj = 'Poimenuj';
const VSI_NACINI = Object.keys(NACINI);

/* ============ videz ============ */
document.head.insertAdjacentHTML('beforeend', `<style>
  .zigi { grid-template-columns: repeat(7, minmax(0, 1fr)); }
  .zigbtn.pot { font-size: .7rem; }
  .nacini { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
  .nacin { font-size: .9rem; padding: 8px 4px; line-height: 1.1; }
  #zacetek .stran { container-type: inline-size; }
  @media (min-width: 1000px) {
    #zacetek .potni { width: min(1040px, 100%); }
    #zacetek .dvoje { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 0 26px; align-items: start; }
  }
  .smer { position: absolute; left: 0; right: 0; top: calc(100% + 12px); display: none; align-items: center; justify-content: center; gap: 9px; background: var(--ink); color: #fff; border-radius: 12px; padding: 7px 14px; font-size: 1rem; line-height: 1.2; z-index: -1; }
  .smer.on { display: flex; }
  .smer svg { width: 24px; height: 24px; flex: none; color: var(--gold); }
  .vozovnica .obris svg { height: clamp(74px, 14vh, 120px); max-width: 260px; display: block; margin: 4px auto 0; }
  .vozovnica .obris path { fill: var(--gold); stroke: var(--ink); stroke-width: 2.2; stroke-linejoin: round; }
  .land.iskana, .mark.iskana { fill: var(--hover); stroke-width: 2.6; animation: iskana 1.1s ease-in-out infinite alternate; }
  @keyframes iskana { from { fill: #ffe89a; } to { fill: #ffbf1f; } }
  .izbire { position: fixed; left: 0; right: 0; bottom: 58px; z-index: 6; display: none; justify-content: center; pointer-events: none; padding: 0 70px; }
  .izbire.on { display: flex; }
  .izbire > div { display: grid; grid-template-columns: repeat(2, minmax(0, 270px)); gap: 10px 12px; pointer-events: auto; }
  .izbire button { min-height: 54px; padding: 6px 14px; font-weight: 900; font-size: 1.1rem; line-height: 1.1; }
  .izbire button:disabled { background: #ffd9d3; color: #a3261c; box-shadow: none; opacity: .75; text-decoration: line-through; cursor: default; }
  .izbire button.prava { background: var(--g1); color: #fff; opacity: 1; text-decoration: none; }
  .dejstvo { margin-top: 5px; padding-top: 5px; border-top: 2px dashed var(--line); font-size: .92rem; line-height: 1.25; }
  .skr-kartica { margin-top: 12px; background: linear-gradient(135deg, #2b3f73, var(--ink)); color: #fff; border: 3px solid var(--ink); border-radius: 16px; box-shadow: var(--hard); padding: 12px 14px; text-align: left; }
  .skr-kartica b { display: block; font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.35rem; line-height: 1.05; color: #ffd35c; }
  .skr-kartica p { margin: 4px 0 9px; font-size: .9rem; color: #dfe6f7; line-height: 1.25; }
  .skr-kartica button { color: var(--ink); padding: 8px 14px; font-weight: 900; margin: 0 6px 4px 0; }
  .skr-kartica .glavni { background: var(--gold); }
  .zbirka { margin-top: 12px; text-align: left; }
  .zbirka > div { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
  .zk { --p: 0; text-align: center; font-size: .72rem; line-height: 1.1; color: var(--muted); }
  .zk i { display: flex; align-items: center; justify-content: center; font-style: normal; width: 50px; height: 50px; margin: 0 auto 4px; border-radius: 50%; border: 2px solid var(--ink); font-size: .8rem; color: var(--ink);
    background: radial-gradient(closest-side, #fff 74%, transparent 76%), conic-gradient(var(--g1) calc(var(--p) * 1%), #ddd3bd 0); }
  .zk.polno i { background: var(--gold); font-size: 1.4rem; }
  /* skrivnostne države: stolpec z namigi in kartico (na ozkem zaslonu namigi zgoraj, kartica spodaj, vmes zemljevid) */
  .pr-stolpec { position: fixed; left: 12px; top: 66px; bottom: 14px; width: 318px; z-index: 6; display: none; flex-direction: column; gap: 10px; pointer-events: none; }
  .pr-stolpec.on { display: flex; } .pr-stolpec > * { pointer-events: auto; }
  .pr-namigi, .pr-kartica { background: var(--paper); border: 3px solid var(--ink); border-radius: 16px; box-shadow: var(--hard); }
  .pr-namigi { flex: 0 1 auto; min-height: 150px; display: flex; flex-direction: column; overflow: hidden; }
  .pr-vrh { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: var(--ink); color: #fff; padding: 6px 12px; }
  .pr-vrh b { font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.15rem; }
  .pr-pike { display: flex; gap: 4px; } .pr-pike i { width: 22px; height: 22px; border-radius: 50%; border: 2px solid rgba(255,255,255,.55); font-style: normal; font-size: .74rem; line-height: 18px; text-align: center; }
  .pr-pike .zdaj { background: var(--gold); color: var(--ink); border-color: var(--gold); } .pr-pike .ok { background: var(--g1); border-color: var(--g1); } .pr-pike .ne { background: #a9b1c4; border-color: #a9b1c4; color: var(--ink); }
  .pr-seznam { list-style: none; margin: 0; padding: 4px 12px; overflow: auto; flex: 0 1 auto; }
  .pr-seznam li, .pr-pod li, .pr-prim li { display: flex; gap: 8px; align-items: flex-start; }
  .pr-seznam li { padding: 5px 0; font-size: .98rem; line-height: 1.22; } .pr-seznam li + li { border-top: 1px dashed var(--line); }
  .pr-seznam i, .pr-pod i, .pr-prim i { font-style: normal; flex: none; width: 1.3em; text-align: center; }
  .pr-seznam .nov { animation: prnov 1.6s ease-out; } @keyframes prnov { from { background: #ffe08a; } to { background: transparent; } }
  .pr-poskusi { display: flex; flex-wrap: wrap; gap: 5px; padding: 0 10px 6px; flex: none; max-height: 66px; overflow: auto; } .pr-poskusi:empty { display: none; }
  .pr-poskusi button { display: flex; align-items: center; gap: 5px; background: #fff; border: 2px solid var(--ink); border-left: 10px solid var(--c); border-radius: 9px; padding: 3px 7px; font-size: .84rem; font-weight: 800; }
  .pr-poskusi svg, .pr-smer svg { width: 16px; height: 16px; flex: none; }
  .pr-dno { display: flex; gap: 8px; padding: 6px 12px 12px; flex: none; }
  .pr-dno button { padding: 8px 10px; font-weight: 900; font-size: .95rem; min-height: 44px; white-space: nowrap; } .pr-dno small { font-size: .8rem; }
  #pr-nov { flex: 1; background: var(--gold); } #pr-nov:disabled { background: var(--paper-2); color: var(--muted); box-shadow: none; cursor: default; } #pr-predaj.res { background: var(--miss); color: #fff; }
  .pr-kartica { flex: 0 0 auto; max-height: 64%; overflow: auto; padding: 10px 12px 12px; display: none; } .pr-kartica.on { display: block; }
  .pr-kartica.tresi { animation: tresi .3s; }
  .pr-glava { display: flex; align-items: center; gap: 10px; text-align: left; } .pr-glava img { height: 32px; border: 2px solid var(--ink); border-radius: 5px; flex: none; } .pr-glava > div { flex: 1; }
  .pr-glava .naslov { display: block; font-size: 1.35rem; line-height: 1.05; } .pr-glava small { display: block; color: var(--muted); font-size: .85rem; }
  .pr-glava button { flex: none; width: 40px; height: 40px; border: 0; background: none; font-size: 1.1rem; font-weight: 900; }
  .pr-pod, .pr-prim { list-style: none; margin: 6px 0 0; padding: 0; text-align: left; font-size: .93rem; line-height: 1.22; } .pr-pod li, .pr-prim li { padding: 2.5px 0; } .pr-pod span { font-weight: 700; } .pr-pod b { font-weight: 900; }
  .pr-prim i { color: #fff; border-radius: 5px; width: 20px; height: 20px; line-height: 20px; font-size: .8rem; } .pr-prim .ok i { background: #1b8a53; } .pr-prim .ne i { background: #c8372c; }
  .pr-gumb { text-align: center; margin-top: 8px; } .pr-gumb .velik { font-size: 1.25rem; padding: 8px 30px; }
  .pr-vse { margin: 6px 0 0; background: #fff1b8; border-radius: 8px; padding: 5px 9px; font-size: .92rem; line-height: 1.2; }
  .pr-smer { display: flex; align-items: center; gap: 9px; margin: 8px 0 0; font-size: .98rem; line-height: 1.2; text-align: left; } .pr-smer svg { width: 24px; height: 24px; color: var(--red); }
  .pr-meril { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; margin-top: 9px; }
  .pr-meril span { border: 2px solid transparent; border-radius: 9px; background: color-mix(in srgb, var(--c) 28%, #fff); color: var(--muted); text-align: center; font-size: .76rem; padding: 3px 1px; } .pr-meril i { display: block; font-style: normal; font-size: .95rem; line-height: 1.15; opacity: .45; }
  .pr-meril .on { background: #fff; border: 3px solid var(--ink); box-shadow: inset 0 6px 0 var(--c); color: var(--ink); font-size: .92rem; font-weight: 900; padding-top: 7px; } .pr-meril .on i { font-size: 1.25rem; opacity: 1; }
  .pr-pravila { list-style: none; margin: 0; padding: 0; text-align: left; } .pr-pravila li { display: flex; gap: 10px; padding: 6px 0; line-height: 1.3; font-weight: 700; } .pr-pravila i { font-style: normal; font-size: 1.3rem; line-height: 1.1; }
  .pr-pod-cas { margin: 4px 0; color: var(--muted); }
  .pr-karte { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
  .pr-karte article { background: #fff; border: 3px solid var(--ink); border-top: 9px solid var(--g1); border-radius: 14px; padding: 9px 12px; text-align: left; } .pr-karte .ne { border-top-color: #a9b1c4; } .pr-karte .dejstvo { margin-bottom: 0; }
  #pr-konec .potni { width: min(900px, 100%); } #pr-uvod .potni { width: min(520px, 100%); }
  @media (min-width: 901px) and (max-height: 800px) { .pr-seznam li { font-size: .9rem; padding: 3px 0; } .pr-pod, .pr-prim { font-size: .87rem; } .pr-dno { padding-bottom: 9px; } .pr-gumb { margin-top: 5px; } .pr-smer, .pr-meril { margin-top: 5px; } }
  @media (max-width: 900px) {
    .pr-stolpec { left: 8px; right: 8px; width: auto; bottom: 10px; justify-content: space-between; }
    .pr-kartica { max-height: 50%; } .pr-seznam { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; } .pr-seznam li + li { border-top: 0; }
    body:has(.pr-stolpec.on .pr-kartica.on) .zoom { display: none; }
  }
  @media (max-width: 620px) {
    .pr-stolpec { top: 58px; } .pr-namigi { min-height: 120px; } .pr-seznam { display: block; padding: 2px 10px; } .pr-seznam li { font-size: .87rem; padding: 2.5px 0; line-height: 1.18; } .pr-vrh { padding: 3px 10px; } .pr-vrh b { font-size: 1rem; }
    .pr-dno { padding: 4px 10px 9px; } .pr-dno button { font-size: .88rem; min-height: 40px; padding: 5px 9px; } .pr-poskusi { flex-wrap: nowrap; overflow-x: auto; } .pr-poskusi button { flex: none; white-space: nowrap; }
    .pr-kartica { padding: 7px 10px 9px; } .pr-pod, .pr-prim { font-size: .86rem; margin-top: 3px; } .pr-pod li, .pr-prim li { padding: 1.5px 0; } .pr-glava img { height: 26px; } .pr-glava .naslov { font-size: 1.2rem; } .pr-gumb { margin-top: 4px; } .pr-gumb .velik { padding: 6px 30px; } .pr-smer { margin-top: 5px; font-size: .9rem; } .pr-meril { margin-top: 5px; }
  }
  @media (min-width: 901px) and (max-width: 1120px) { body:not(.tekma) .vozovnica { top: 66px; } }   /* ležeči iPad: napis pod gumbi */
  @media (max-width: 620px) {
    .nacini { grid-template-columns: repeat(2, minmax(0, 1fr)); } .zigi { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .izbire { padding: 0 10px; bottom: 64px; } .izbire button { font-size: 1rem; } .izbire > div { flex: 1; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .smer { font-size: .9rem; }
  }
  @media (prefers-reduced-motion: reduce) { .land.iskana, .mark.iskana { animation: none; fill: #ffbf1f; } }
</style>`);

/* ============ stran: gumba za načina, kartica, žigi, izbire, smerokaz ============ */
$('nacini').insertAdjacentHTML('beforeend', `
  <button class="nacin trd" data-n="obris" aria-pressed="false"><svg viewBox="0 0 44 32"><path d="M8 20l4-10 9-5 8 4 8-2-1 10-7 4-2 7-8-3-7 2z" fill="#f2c14e" stroke="#1d2b4a" stroke-width="2" stroke-linejoin="round"/></svg>Obris</button>
  <button class="nacin trd" data-n="poimenuj" aria-pressed="false"><svg viewBox="0 0 44 32"><rect x="4" y="4" width="36" height="10" rx="4" fill="#fff" stroke="#1d2b4a" stroke-width="2"/><rect x="4" y="18" width="36" height="10" rx="4" fill="#2bb673" stroke="#1d2b4a" stroke-width="2"/><path d="M16 23l4 3 7-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>Poimenuj</button>`);
{
  // dva stolpca na širokem zaslonu: levo izbira in gumbi, desno skrivnostne države, žigi in napredek
  const stran = document.querySelector('#zacetek .stran'), dvoje = document.createElement('div'), l = document.createElement('div'), d = document.createElement('div');
  dvoje.className = 'dvoje';
  const desno = new Set(['vecna', 'obvlad']);
  [...stran.children].forEach(el => (desno.has(el.id) ? d : l).append(el));
  d.insertAdjacentHTML('afterbegin', '<div class="skr-kartica" id="pr-karta"></div>');
  d.insertAdjacentHTML('beforeend', '<div class="zbirka" id="zbirka"></div>');
  dvoje.append(l, d); stran.append(dvoje);
}
document.body.insertAdjacentHTML('beforeend', `
  <div class="izbire" id="izbire"><div></div></div>
  <div class="pr-stolpec" id="pr-stolpec">
    <section class="pr-namigi" id="pr-namigi" aria-label="Namigi"><div class="pr-vrh"><b id="pr-st"></b><div class="pr-pike" id="pr-pike" aria-hidden="true"></div></div><ol class="pr-seznam" id="pr-seznam" aria-live="polite"></ol><div class="pr-poskusi" id="pr-poskusi"></div>
      <div class="pr-dno"><button class="trd" id="pr-nov"></button><button class="trd" id="pr-predaj"></button></div></section>
    <section class="pr-kartica" id="pr-kartica" aria-live="polite"></section>
  </div>
  <div class="zaves" id="pr-uvod"><div class="potni"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="pu-vrsta"></small><div class="naslov">Skrivnostne države</div></div></div><div class="stran" id="pu-telo"></div></div></div>
  <div class="zaves" id="pr-konec"><div class="potni"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="pk-vrsta"></small><div class="naslov" id="pk-glava"></div></div></div><div class="stran" id="pk-telo"></div></div></div>`);
document.querySelector('.vrh .desno').insertAdjacentHTML('beforebegin', '<div class="stanje" id="pr-stanje"><div class="pil trd ura" title="Čas s kaznimi">⏱ <span id="pr-ura">0:00</span></div></div>');
$('vprasanje').insertAdjacentHTML('beforeend', '<div class="smer" id="smer" role="status"></div>');

/* ============ smeri in razdalje ============ */
const STRANI = ['severu', 'severovzhodu', 'vzhodu', 'jugovzhodu', 'jugu', 'jugozahodu', 'zahodu', 'severozahodu'];
const kot = (a, b) => {
  // smer, kot jo otrok vidi na tem zemljevidu (rob je pri 169° z. d.), ne najkrajša pot čez pol
  const rob = l => l < -169 ? l + 360 : l;
  const dx = (rob(b.ll[1]) - rob(a.ll[1])) * Math.cos((a.ll[0] + b.ll[0]) / 2 * Math.PI / 180), dy = b.ll[0] - a.ll[0];
  return (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
};
const stran8 = k => STRANI[Math.round(k / 45) % 8];
const puscica = (k, razred = '') => `<svg class="${razred}" style="transform:rotate(${Math.round(k)}deg)" aria-hidden="true"><use href="#i-letalo"/></svg>`;
const kmMed = (a, b) => d3.geoDistance([a.ll[1], a.ll[0]], [b.ll[1], b.ll[0]]) * 6371;
const fmtKm = km => { const r = km < 1000 ? Math.max(50, Math.round(km / 50) * 50) : Math.round(km / 100) * 100; return String(r).replace(/\B(?=(\d{3})+$)/g, r >= 10000 ? '.' : '') + ' km'; };
const SOSEDE = new Map();
{
  const gs = SVET_TOPO.objects.countries.geometries, ns = topojson.neighbors(gs);
  gs.forEach((x, i) => { const a = drzavaZa(x); if (!a) return; ns[i].forEach(j => { const b = drzavaZa(gs[j]); if (b && b !== a) { if (!SOSEDE.has(a.k)) SOSEDE.set(a.k, new Set()); SOSEDE.get(a.k).add(b.k); } }); });
}
const meji = (a, b) => !!(SOSEDE.get(a.k) && SOSEDE.get(a.k).has(b.k));
const dejstvo = d => typeof ZANIMIVOSTI !== 'undefined' && ZANIMIVOSTI[d.k] || '';
const PRAVE_CELINE = OBMOCJA.slice(1, 7).map(o => o.id);
const celina = d => d.c.filter(c => PRAVE_CELINE.includes(c)).join(', ');

/* ============ pomočniki za stanje ============ */
const odsteviIskano = () => { gL.selectAll('path').classed('iskana', false); gM.selectAll('circle.mark').classed('iskana', false); };
function pocistiNovo() { $('izbire').classList.remove('on'); $('smer').classList.remove('on'); odsteviIskano(); }

/* ============ vprašanje v novih načinih ============ */
function obrisSVG(d) {
  // oblika države brez oddaljenih delov (Francija brez Gvajane), narisana posebej, da ni popačena kot na zemljevidu sveta
  const deli = [];
  feats.filter(f => f.d === d).forEach(f => (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]).forEach(c => { const p = { type: 'Polygon', coordinates: c }; deli.push({ p, a: d3.geoArea(p) }); }));
  if (!deli.length) return null;
  deli.sort((a, b) => b.a - a.a);
  const c0 = d3.geoCentroid(deli[0].p), izb = deli.filter(x => x.a > deli[0].a * .004 && d3.geoDistance(d3.geoCentroid(x.p), c0) < .42).map(x => x.p);
  const fc = { type: 'FeatureCollection', features: izb.map(g => ({ type: 'Feature', geometry: g })) };
  const c = d3.geoCentroid(fc), pr = d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).fitExtent([[4, 4], [216, 136]], fc);
  const p = d3.geoPath(pr), [[x0, y0], [x1, y1]] = p.bounds(fc);
  return `<svg viewBox="${x0 - 3} ${y0 - 3} ${x1 - x0 + 6} ${y1 - y0 + 6}" role="img" aria-label="obris države"><path d="${p(fc)}"/></svg>`;
}
function namigObris(d, poskus) {
  if (igra.nacin !== 'obris' || poskus < 2) return '';
  return poskus === 2 ? `Začne se na <b>${d.sl[0]}</b>` : `To je <b>${d.sl}</b>`;
}
function izbireZa(d) {
  // napačni odgovori: najprej bližnje države z istega območja, da ni prelahko
  const blizu = IGRA_DRZAVE.filter(x => x !== d && vObmocju(x, igra.obm)).sort((a, b) => kmMed(d, a) - kmMed(d, b)).slice(0, 9);
  if (blizu.length < 3) IGRA_DRZAVE.filter(x => x !== d && !blizu.includes(x)).sort((a, b) => kmMed(d, a) - kmMed(d, b)).slice(0, 3 - blizu.length).forEach(x => blizu.push(x));
  return premesaj([d, ...premesaj(blizu).slice(0, 3)]);
}
// Poimenuj: država naj bo dovolj velika in nad gumbi, okoli nje pa naj se vidijo sosede
function priblizaj() {
  if (!igra || igra.konec || igra.nacin !== 'poimenuj') return;
  const xy = ciljXY(igra.vrsta[igra.i]), k = Math.max(igra.fitK || 1, Math.min(xy.t.k * .55, 14)), sr = (110 + H - 190) / 2;
  svg.transition().duration(650).call(zoom.transform, d3.zoomIdentity.translate(W / 2, sr).scale(k).translate(-xy.c[0], -xy.c[1]));
}
const vprasajPrej = vprasaj;
vprasaj = function () {
  pocistiNovo();
  const d = igra.vrsta[igra.i], nac = igra.nacin;
  if (nac !== 'obris' && nac !== 'poimenuj') return vprasajPrej();
  igra.poskus = 1;
  $('vprasanje').classList.remove('narobe'); $('zig').className = 'zig';
  if (nac === 'obris') {
    const o = obrisSVG(d);
    $('v-nap').textContent = o ? 'Katera država ima to obliko?' : 'Čigava je ta zastava?';
    $('v-cilj').innerHTML = o ? `<div class="obris">${o}</div>` : `<img src="${zastava(d.k)}" alt="zastava">`;
  } else {
    $('v-nap').textContent = 'Označena država'; $('v-cilj').textContent = 'Kako ji je ime?';
    sel(d.k).forEach(s => s.classed('iskana', true));
    $('izbire').firstElementChild.innerHTML = izbireZa(d).map(x => `<button class="trd" data-k="${x.k}">${x.sl}</button>`).join('');
    $('izbire').classList.add('on');
    priblizaj();
  }
  letalo(igra.i / igra.vrsta.length);
};
$('izbire').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (!b || b.disabled || !igra || igra.konec || igra.zaklenjeno) return;
  const d = PO_K.get(b.dataset.k), cilj = igra.vrsta[igra.i];
  if (d === cilj) { b.classList.add('prava'); $('izbire').querySelectorAll('button').forEach(x => x.disabled = true); odsteviIskano(); pravilno(e, d); }
  else { b.disabled = true; narobe(e, d, cilj); }
};
const klikPrej = klik;
klik = function (e, d, f) {
  if (prim) return prKlik(e, d);
  if (igra && !igra.konec && igra.nacin === 'poimenuj') return;   // tu se odgovarja z gumbi
  return klikPrej(e, d, f);
};
const pravilnoPrej = pravilno;
pravilno = function (e, d) { $('smer').classList.remove('on'); return pravilnoPrej(e, d); };

/* smerokaz: po napaki ostane pod vozovnico, dokler otrok ne odgovori */
const narobePrej = narobe;
narobe = function (e, d, cilj) {
  narobePrej(e, d, cilj);
  const el = $('smer');
  if (igra.poskus > 3) { el.classList.remove('on'); if (igra.nacin === 'poimenuj') $('izbire').querySelectorAll('button').forEach(b => { b.classList.toggle('prava', b.dataset.k === cilj.k); b.disabled = true; }); return; }
  if (igra.nacin === 'poimenuj') { el.innerHTML = `${d.sl} je tam, kjer je utripnilo. Poskusi še enkrat.`; el.classList.add('on'); return; }
  const k = kot(d, cilj), obris = namigObris(cilj, igra.poskus);
  const kje = meji(d, cilj) ? `Zelo blizu! Pojdi proti <b>${stran8(k)}</b>, državi mejita.` : `Pojdi proti <b>${stran8(k)}</b>, še okoli ${fmtKm(kmMed(d, cilj))}.`;
  el.innerHTML = puscica(k) + `<span>${kje}${obris ? ' ' + obris + '.' : ''}</span>`;
  el.classList.add('on');
};

/* na cilju: zanimivost o eni od držav iz kroga */
const koncajPrej = koncaj;
koncaj = function () {
  pocistiNovo(); koncajPrej();
  const vir = igra.napacne.length ? igra.napacne : igra.vrsta, d = vir[Math.random() * vir.length | 0];
  let el = $('k-dejstvo');
  if (!el) { el = document.createElement('div'); el.id = 'k-dejstvo'; el.className = 'nasvet'; $('k-nasvet').after(el); }
  el.innerHTML = `<img src="${zastava(d.k)}" alt="" style="height:26px;border:2px solid var(--ink);border-radius:4px"><span><b>Ali veš?</b> ${dejstvo(d)}</span>`;
  oblakShrani();
};

/* raziskuj: celina, glavno mesto, sosede in zanimivost */
const raziskPrej = raziskKlik;
raziskKlik = function (e, d, f) {
  raziskPrej(e, d, f);
  if (!d || !vObmocju(d, razisk.obm)) return;
  const s = SOSEDE.get(d.k), n = s ? s.size : 0;
  $('r-vec').innerHTML = `Glavno mesto: <b>${d.p}</b> · ${celina(d)}${n ? ` · sosednje države: ${n}` : ' · nima kopenskih sosed'}<div class="dejstvo">💡 ${dejstvo(d)}</div><div style="margin-top:4px">Raziskano: ${razisk.videno.size} od ${razisk.n}</div>`;
};

/* ============ potni list ============ */
const vecnaPrej = narisiVecno;
narisiVecno = function (obm) { if (jePot(obm)) { vecnaObm = obm; $('vecna').hidden = true; return; } return vecnaPrej(obm); };
const izbiroPrej = narisiIzbiro;
narisiIzbiro = function () {
  izbiroPrej();
  document.querySelectorAll('#obmocja [data-o]').forEach(b => {
    const p = POTI.find(x => x.id === b.dataset.o); if (!p) return;
    b.classList.add('pot'); const c = stej(p.id, izbNac); b.innerHTML = p.kratko + `<b>${Math.round(c.z / c.n * 100)} %</b>`;
  });
  narisiZbirko(); narisiPrimKartico();
};
function narisiZbirko() {
  let vseh = 0; OBMOCJA.forEach(o => VSI_NACINI.forEach(n => { const c = stej(o.id, n); if (c.z === c.n) vseh++; }));
  $('zbirka').innerHTML = `<h2>Moji žigi: ${obmocje().ime} · vseh skupaj ${vseh} od ${OBMOCJA.length * VSI_NACINI.length}</h2><div>` + VSI_NACINI.map(n => {
    const c = stej(izbObm, n), p = Math.floor(c.z / c.n * 100);
    return `<div class="zk${p === 100 ? ' polno' : ''}" style="--p:${p}"><i>${p === 100 ? '★' : p + ' %'}</i>${NACINI[n]}</div>`; }).join('') + '</div>';
}

/* ============ skrivnostne države: pet držav po namigih, na čas (Nino, 27. 12. 2026) ============
   Podatki, besedila namigov, primer dneva in merilnik so v js/zemljevid-namigi.js. Ogled kartice je brez kazni in NE pove smeri ali toplote.
   S.prim = { 'YYYY-MM-DD': { cas, naj, nam, nap, pred, rez, poslano } } so končani primeri dneva, S.primZdaj je začeti primer (da se nadaljuje).
   Šteje samo prvi končani primer dneva (potem otrok države že pozna); vaja je naključna in ne šteje. */
const KAZ = { namig: 10000, napaka: 30000, predaja: 90000 };
S.prim = S.prim || {};
const sosedeEvr = new Map(Object.keys(NAMIGI_PODATKI).map(k => [k, new Set([...(SOSEDE.get(k) || [])].filter(x => !(NAMIGI_PODATKI[k].brez || []).includes(x)))]));
NAMIGI.nastavi(k => PO_K.get(k), k => sosedeEvr.get(k));
let prim = null;   // { dan (ali null), vrsta, i, odk, ugibi: [koda], kazen, nam, nap, pred, ods, t0, zac, rez, stanje: igra | najdena | predaja | konec, pogled, fit, premaknjen }
let obmPrejPrim = null;
const danKljuc = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const vceraj = () => { const t = new Date(); t.setDate(t.getDate() - 1); return danKljuc(t); };
const fmtDan = k => { const [, m, d] = k.split('-').map(Number); return `${d}. ${m}.`; };
const fmtMin = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ura: med animacijo in po predaji stoji */
const prCas = () => prim.ods + (prim.t0 == null ? 0 : performance.now() - prim.t0) + prim.kazen;
function prUraStoj() { if (prim.t0 != null) { prim.ods += performance.now() - prim.t0; prim.t0 = null; } }
let prTik = 0;
function prUraTeci() { prim.t0 = performance.now(); clearInterval(prTik); prTik = setInterval(prUra, 200); prUra(); }
function prUra() { if (prim) $('pr-ura').textContent = fmtMin(prCas()); }

/* začeti primer dneva: shrani se po vsaki potezi in ob odhodu s strani */
function prShrani() {
  if (!prim || !prim.dan || prim.stanje === 'konec') return;
  const p = prim, konecTe = p.rez.length > p.i;
  S.primZdaj = { dan: p.dan, i: p.rez.length, odk: konecTe ? 1 : p.odk, ugibi: konecTe ? [] : p.ugibi, kazen: p.kazen, nam: p.nam, nap: p.nap, pred: p.pred, ods: Math.round(prCas() - p.kazen), zac: Math.round(konecTe ? prCas() : p.zac), rez: p.rez };
  shrani();
}
const prZacet = () => S.primZdaj && S.primZdaj.dan === danKljuc() && !S.prim[danKljuc()] ? S.primZdaj : null;

/* kartica v potnem listu */
function narisiPrimKartico() {
  const r = S.prim[danKljuc()], z = prZacet();
  $('pr-karta').innerHTML = `<b>🕵️ Skrivnostne države</b><p>${r ? `Današnji primer je rešen: ${r.naj} od 5, čas ${fmtCas(r.cas)}. Jutri te čaka nov.` : z ? `Današnji primer te čaka. Končano: ${z.rez.length} od 5.` : 'Vsak dan pet novih držav v Evropi. Najdi jih po namigih!'}</p>`
    + `<button class="trd glavni" data-s="dan">${r ? 'Poglej rezultat' : z ? 'Nadaljuj primer' : 'Primer dneva'}</button><button class="trd" data-s="vaja">Vaja</button>`;
}
$('pr-karta').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; ton(1, 0, .01, .0001, 'sine'); if (b.dataset.s === 'dan' && S.prim[danKljuc()]) prRezultat(danKljuc()); else prUvod(b.dataset.s === 'dan'); };

/* uvod s pravili; ura začne teči šele z gumbom Začni */
function prUvod(dnevni) {
  const z = dnevni && prZacet();
  $('zacetek').classList.remove('on'); $('pr-konec').classList.remove('on');
  $('pu-vrsta').textContent = dnevni ? `PRIMER DNEVA · ${fmtDan(danKljuc())}` : 'VAJA · NE ŠTEJE ZA LESTVICO';
  $('pu-telo').innerHTML = `<ul class="pr-pravila"><li><i>💡</i><span>Najdi <b>5 držav</b> v Evropi. Prvi namig dobiš takoj, vsak nov stane <b>10 sekund</b>.</span></li>
    <li><i>👆</i><span>Dotakni se države in preberi njeno kartico. <b>Ogled je zastonj.</b></span></li>
    <li><i>🎯</i><span>Se podatki ujemajo? Pritisni <b>To je ta!</b> Napačen ugib stane <b>30 sekund</b>.</span></li>
    <li><i>🏳️</i><span>Ne gre? Lahko se predaš. To stane <b>90 sekund</b>.</span></li></ul>
    <div class="gumbi"><button class="velik trd" id="pu-zacni">${z ? 'Nadaljuj ⏱' : 'Začni ⏱'}</button><button class="tih trd" id="pu-meni">Potni list</button></div>${dnevni ? '<div class="t-lest" id="pu-lest"></div>' : ''}`;
  $('pu-zacni').onclick = () => { ton(1, 0, .01, .0001, 'sine'); prZacni(dnevni); };
  $('pu-meni').onclick = () => meni();
  $('pr-uvod').classList.add('on');
  if (dnevni) prLestvica($('pu-lest'), danKljuc());
}

function prZacni(dnevni) {
  pocistiNovo(); koncajRazisk(); prPocisti(); glasbaUstavi(); igra = null; oblTrajen = false; skrijObl();
  ['zacetek', 'konec', 'stanje', 'napredek', 'vprasanje', 'pr-uvod', 'pr-konec'].forEach(id => $(id).classList.remove('on')); $('k-nazaj').style.display = 'none';
  obmPrejPrim = izbObm; izbObm = 'Evropa';   // klik na krogce velja za Evropo; meni() vrne izbrano območje
  const dan = dnevni ? danKljuc() : null, z = dnevni && prZacet();
  const kode = dan ? NAMIGI.primerDneva(dan) : premesaj(NAMIGI_ISKANE).slice(0, 5);
  prim = Object.assign({ i: 0, odk: 1, ugibi: [], kazen: 0, nam: 0, nap: 0, pred: 0, ods: 0, zac: 0, rez: [] }, z ? kopija(z) : {}, { dan, vrsta: kode.map(k => PO_K.get(k)), t0: null, stanje: 'igra', pogled: null, fit: null });
  gL.selectAll('path').attr('class', f => 'land ' + (!f.d ? 'neigra' : vObmocju(f.d, 'Evropa') ? 'igra' : 'off')).style('fill', null);
  gM.selectAll('circle.mark').attr('class', m => 'mark ' + (vObmocju(m.d, 'Evropa') ? 'igra' : 'off')).style('fill', null);
  gM.selectAll('circle.hit').style('display', m => vObmocju(m.d, 'Evropa') ? null : 'none');
  prim.rez.forEach(r => prPobarvaj(r.k, r.ok ? 'var(--g1)' : SIVA));
  prim.ugibi.forEach(k => prPobarvaj(k, prToplota(PO_K.get(k)).barva));
  $('pr-stanje').classList.add('on'); $('pr-stolpec').classList.add('on'); $('nazaj-meni').style.display = '';
  if (prim.i >= 5) return prKonec();
  prNamigi(); prKartica(); prFit(); prUraTeci(); prShrani();
}
const SIVA = '#a9b1c4';   // predana država je siva, ker rdeča pomeni »vroče«
const prPobarvaj = (k, barva) => sel(k).forEach(s => s.style('fill', barva));
const prCilj = () => prim.vrsta[prim.i];

/* smer in merilnik (samo po napačnem ugibu) */
const prTocka = d => NAMIGI_PODATKI[d.k].ll ? { ll: NAMIGI_PODATKI[d.k].ll } : d;
const prStopnja = u => NAMIGI.toplota(kmMed(prTocka(u), prTocka(prCilj())), sosedeEvr.get(u.k).has(prCilj().k));
const prToplota = u => NAMIGI.TOPLOTA[prStopnja(u)];
const prKot = u => kot(prTocka(u), prTocka(prCilj()));

/* namigi */
function prNamigi(nov) {
  const p = prim, V = NAMIGI.VRSTE, c = prCilj(), vec = p.odk < V.length;
  $('pr-st').textContent = `${p.i + 1}. država od 5`;
  $('pr-pike').innerHTML = p.vrsta.map((d, i) => { const r = p.rez[i]; return `<i class="${r ? (r.ok ? 'ok' : 'ne') : i === p.i ? 'zdaj' : ''}">${r ? (r.ok ? '✓' : '✕') : i + 1}</i>`; }).join('');
  $('pr-seznam').innerHTML = V.slice(0, p.odk).map((v, i) => `<li class="${nov && i === p.odk - 1 ? 'nov' : ''}"><i aria-hidden="true">${v.ikona}</i><span>${v.namig(c.k)}</span></li>`).join('');
  $('pr-poskusi').innerHTML = p.ugibi.map(k => { const d = PO_K.get(k), t = prToplota(d); return `<button data-k="${k}" style="--c:${t.barva}">${d.sl}: ${t.ime.toLowerCase()} ${puscica(prKot(d))}</button>`; }).join('');
  const b = $('pr-nov'); b.disabled = !vec; b.innerHTML = vec ? `💡 Nov namig <small>+10 s</small>` : 'Ni več namigov';
  prPredajGumb(false);
  if (nov) { const s = $('pr-seznam'); s.scrollTop = s.scrollHeight; }
}
function prNovNamig() {
  if (!prim || prim.stanje !== 'igra' || prim.odk >= NAMIGI.VRSTE.length) return;
  prim.odk++; prim.nam++; prKazen(KAZ.namig, $('pr-nov')); ton(700, 0, .1, .08, 'sine'); ton(930, .08, .14, .08, 'sine');
  prNamigi(true); prKartica(); if (!prim.premaknjen && innerWidth <= 900) prFit(250); prShrani();
}
function prKazen(ms, el) { prim.kazen += ms; prUra(); const r = el.getBoundingClientRect(); plavajoce(r.left + r.width / 2, Math.max(90, r.top), `+${ms / 1000} s`, true); bump($('pr-ura').parentElement); }
let prPredajCas = 0;
function prPredajGumb(res) { const b = $('pr-predaj'); clearTimeout(prPredajCas); b.classList.toggle('res', res); b.innerHTML = res ? 'Res? <small>+90 s</small>' : '🏳️ Predaj se'; if (res) prPredajCas = setTimeout(() => prPredajGumb(false), 3000); }
$('pr-nov').onclick = prNovNamig;
$('pr-predaj').onclick = () => { if (!prim || prim.stanje !== 'igra') return; if (!$('pr-predaj').classList.contains('res')) return prPredajGumb(true); prPredaja(); };
$('pr-poskusi').onclick = e => { const b = e.target.closest('[data-k]'); if (b && prim && prim.stanje === 'igra') prPoglej(PO_K.get(b.dataset.k)); };

/* kartica države */
const prVrsta = (i, ime, t) => `<li><i aria-hidden="true">${i}</i><span>${ime}: <b>${t}</b></span></li>`;
function prPodatki(d, mesto) {
  const p = NAMIGI_PODATKI[d.k], n = NAMIGI.nSosed(d.k);
  return '<ul class="pr-pod">' + (NAMIGI.vAziji(d.k) ? prVrsta('🌍', 'Celini', 'Evropa in Azija') : '') + prVrsta('🌊', 'Morje', p.morje || 'nima morja') + prVrsta('👥', 'Prebivalci', NAMIGI.priblizno(d.k)) + prVrsta('🤝', 'Sosede', n || 'nima kopenskih sosed')
    + prVrsta('💬', p.jez.length > 1 ? 'Jeziki' : 'Jezik', NAMIGI.nasteti(p.jez)) + prVrsta('⛰️', 'Najvišji vrh', NAMIGI.vrh(d.k)) + (mesto ? prVrsta('🏛️', 'Glavno mesto', d.p) : '') + '</ul>';
}
const prGlava = (d, pod, zapri) => `<div class="pr-glava"><img src="${zastava(d.k)}" alt=""><div><b class="naslov">${d.sl}</b>${pod ? `<small>${pod}</small>` : ''}</div>${zapri ? '<button data-x="zapri" aria-label="Zapri kartico">✕</button>' : ''}</div>`;
function prMerilnik(st) {
  return `<div class="pr-meril" role="img" aria-label="Merilnik: ${NAMIGI.TOPLOTA[st].ime.toLowerCase()}">` + [3, 2, 1, 0].map(i => { const t = NAMIGI.TOPLOTA[i]; return `<span class="${i === st ? 'on' : ''}" style="--c:${t.barva}"><i>${t.ikona}</i>${t.ime}</span>`; }).join('') + '</div>';
}
function prKartica(tresi) {
  const el = $('pr-kartica'), d = prim.pogled, p = prim;
  el.classList.toggle('on', !!d); el.classList.remove('tresi');
  gL.selectAll('path.izbrana').classed('izbrana', false); gM.selectAll('circle.izbrana').classed('izbrana', false);
  if (!d) return;
  const r = p.rez.find(x => x.k === d.k);
  if (p.stanje === 'predaja') el.innerHTML = prGlava(d, 'To je iskana država') + prPodatki(d, true) + `<div class="pr-gumb"><button class="velik trd" data-x="naprej">${p.i === 4 ? 'Na cilj 🏁' : 'Naprej ✈'}</button></div>`;
  else if (r) { sel(d.k).forEach(s => s.classed('izbrana', true)); el.innerHTML = prGlava(d, r.ok ? '✓ To državo že imaš' : 'Ta država je že mimo', true) + prPodatki(d, true); }
  else if (p.ugibi.includes(d.k)) {
    const c = prCilj(), vrste = NAMIGI.VRSTE.slice(0, p.odk).flatMap((v, i) => NAMIGI.primerjaj(i, d.k, c.k)), vse = vrste.every(x => x.ok);
    el.innerHTML = prGlava(d, 'Ni iskana država', true)
      + `<ul class="pr-prim">${vrste.map(x => `<li class="${x.ok ? 'ok' : 'ne'}"><i aria-label="${x.ok ? 'se ujema' : 'se ne ujema'}">${x.ok ? '✓' : '✕'}</i><span>${x.t}</span></li>`).join('')}</ul>`
      + (vse ? `<p class="pr-vse">Vsi odkriti namigi se ujemajo. Vzemi nov namig!</p>` : '')
      + `<p class="pr-smer">${puscica(prKot(d))}<span>Iskana država je <b>${NAMIGI.smer(prKot(d))}</b> od ${NAMIGI_PODATKI[d.k].rod}.</span></p>` + prMerilnik(prStopnja(d));
    if (tresi) { void el.offsetWidth; el.classList.add('tresi'); }
  } else { sel(d.k).forEach(s => s.classed('izbrana', true)); el.innerHTML = prGlava(d, '', true) + prPodatki(d) + '<div class="pr-gumb"><button class="velik trd" data-x="ugib">To je ta!</button></div>'; }
  el.scrollTop = 0;
}
function prPoglej(d) { prim.pogled = d; prKartica(); }
$('pr-kartica').onclick = e => {
  const b = e.target.closest('[data-x]'); if (!b || !prim) return;
  if (b.dataset.x === 'zapri') return prPoglej(null);
  if (b.dataset.x === 'naprej') { if (prim.stanje === 'predaja') prNaprej(); return; }
  if (prim.stanje !== 'igra' || !prim.pogled) return;
  if (prim.pogled === prCilj()) return prNajdena();
  const d = prim.pogled; prim.ugibi.push(d.k); prim.nap++;
  prKazen(KAZ.napaka, b); ZVOK.narobe(); prPobarvaj(d.k, prToplota(d).barva); prNamigi(); prKartica(true); prShrani();
};
function prKlik(e, d) {
  if (!d || prim.stanje !== 'igra') return;
  if (!vObmocju(d, 'Evropa')) return pokaziObl(e.clientX, e.clientY, opis(d) + ' · ni v Evropi', 1300);
  skrijObl(); ton(880, 0, .08, .05, 'sine'); prPoglej(d);
}

/* najdena, predaja, naslednja */
function prZapisi(ok) { const p = prim, cas = prCas(); p.rez.push({ k: prCilj().k, ok, cas: Math.round((cas - p.zac) / 100) * 100, n: p.odk - 1, u: p.ugibi.length }); }
function prNajdena() {
  const p = prim, c = prCilj(); prUraStoj(); p.stanje = 'najdena'; prZapisi(true); prShrani();
  p.pogled = null; prKartica(); prPobarvaj(c.k, 'var(--g1)'); prNamigi(); ZVOK.prav(); pasica(c.sl + ' ✓');
  setTimeout(() => { if (prim === p && p.stanje === 'najdena') prNaprej(); }, 1300);
}
function prPredaja() {
  const p = prim, c = prCilj(); p.pred++; prKazen(KAZ.predaja, $('pr-predaj')); prUraStoj(); p.stanje = 'predaja'; prZapisi(false); prShrani();
  p.pogled = c; prNamigi(); prKartica(); ZVOK.izgubil(); prPobarvaj(c.k, SIVA); sel(c.k).forEach(s => s.classed('pulz', true));
  $('pr-nov').disabled = true;
  const o = prProstor(), xy = ciljXY(c), k = Math.max(p.fit.k, Math.min(xy.t.k * .6, p.fit.k * 2.5));
  svg.transition().duration(800).call(zoom.transform, d3.zoomIdentity.translate((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2).scale(k).translate(-xy.c[0], -xy.c[1]));
}
function prNaprej() {
  const p = prim; p.ugibi.forEach(k => prPobarvaj(k, null)); gL.selectAll('path').classed('pulz', false); gM.selectAll('circle.mark').classed('pulz', false);
  p.i++; p.odk = 1; p.ugibi = []; p.pogled = null; p.zac = prCas();
  if (p.i >= 5) return prKonec();
  p.stanje = 'igra'; prNamigi(true); prKartica(); prFit(500); prUraTeci(); prShrani();
}

/* zemljevid v prostoru ob namigih; na ozkem zaslonu spodaj ostane prostor za kartico */
function prProstor() {
  const n = $('pr-namigi').getBoundingClientRect();
  return innerWidth > 900 ? { x0: n.right + 10, x1: W - 68, y0: 66, y1: H - 12 } : { x0: 8, x1: W - 8, y0: n.bottom + 6, y1: Math.max(n.bottom + 180, H - 240) };
}
function prFit(cas = 650) {
  const { x0, x1, y0, y1 } = prProstor(), [[a, b], [c, d]] = obmMeje({ ext: [[-23, 35], [41, 70]] });
  const k = Math.min(60, Math.max(1, Math.min((x1 - x0) / (c - a), (y1 - y0) / (d - b))));
  prim.premaknjen = false;
  prim.fit = d3.zoomIdentity.translate((x0 + x1) / 2, (y0 + y1) / 2).scale(k).translate(-(a + c) / 2, -(b + d) / 2);
  svg.transition().duration(cas).call(zoom.transform, prim.fit);
}
zoom.on('zoom.prim', e => { if (prim && e.sourceEvent) prim.premaknjen = true; });   // otrok je sam premaknil ali povečal zemljevid
['z-plus', 'z-minus'].forEach(id => $(id).addEventListener('click', () => { if (prim) prim.premaknjen = true; }));
$('z-fit').onclick = () => prim ? prFit() : fit(obmocje());

/* konec: čas s kaznimi, lestvica in celotne kartice petih držav */
function prKonec() {
  const p = prim; prUraStoj(); clearInterval(prTik); p.stanje = 'konec';
  const r = { cas: Math.round(prCas() / 100) * 100, naj: p.rez.filter(x => x.ok).length, nam: p.nam, nap: p.nap, pred: p.pred, rez: p.rez };
  ['pr-stolpec', 'pr-stanje'].forEach(id => $(id).classList.remove('on'));
  if (p.dan) {
    if (!S.prim[p.dan]) S.prim[p.dan] = r;
    Object.keys(S.prim).forEach(k => { if (k !== p.dan) delete S.prim[k].rez; });   // kartice starih dni niso več potrebne
    delete S.primZdaj; shrani();
  }
  prPokaziKonec(r, p.dan); ZVOK.konec(); if (r.naj >= 4) konfeti();
}
function prRezultat(dan) { $('zacetek').classList.remove('on'); prPokaziKonec(S.prim[dan], dan); }
async function prPokaziKonec(r, dan) {
  const kazni = r.nam * KAZ.namig + r.nap * KAZ.napaka + r.pred * KAZ.predaja;
  $('pk-vrsta').textContent = dan ? `PRIMER DNEVA · ${fmtDan(dan)}` : 'VAJA · NE ŠTEJE ZA LESTVICO';
  $('pk-glava').textContent = r.naj === 5 ? 'Vse najdene!' : r.naj >= 3 ? 'Dobro iskanje!' : 'Primer je končan';
  $('pk-telo').innerHTML = `<div class="tk-cas">${fmtCas(r.cas)}</div><p class="pr-pod-cas">Najdeno: <b>${r.naj} od 5</b> · v času je ${kazni / 1000} s kazni</p>
    <div class="rez"><div><b>${r.nam}</b><span>dodatni namigi</span></div><div><b>${r.nap}</b><span>napačni ugibi</span></div><div><b>${r.pred}</b><span>predaje</span></div></div>
    <div class="gumbi"><button class="velik trd" id="pk-vaja">Nova vaja</button><button class="tih trd" id="pk-meni">Potni list</button></div>${dan ? '<div class="t-lest" id="pk-lest"></div>' : ''}
    <h2>Te države zdaj poznaš</h2><div class="pr-karte">${(r.rez || []).map(x => { const d = PO_K.get(x.k);
      return `<article class="${x.ok ? 'ok' : 'ne'}">${prGlava(d, x.ok ? `✓ Najdena v ${fmtCas(x.cas)}` : '🏳️ Predana')}${prPodatki(d, true)}<p class="dejstvo">💡 ${dejstvo(d)}</p></article>`; }).join('')}</div>`;
  $('pk-vaja').onclick = () => { ton(1, 0, .01, .0001, 'sine'); prZacni(false); }; $('pk-meni').onclick = () => meni();
  $('pr-konec').classList.add('on'); $('pr-konec').querySelector('.potni').scrollTop = 0;
  if (dan) { await prPoslji(dan); if ($('pk-lest')) prLestvica($('pk-lest'), dan); }
}

/* lestvica primera dneva (sola/supabase_zemljevid_primer.sql). Dokler funkcij v Supabase ni, igra deluje, rezultat pa ostane na napravi in se
   pošlje, ko strežnik odgovori (danes ali jutri). Na lestvici je samo uporabniško ime. */
let prNeuspeh = 0, prZav = 'razred';
async function prRpc(fn, p) { if (Date.now() - prNeuspeh < 60000) return null; const r = await rpc(fn, p); if (r === null) prNeuspeh = Date.now(); return r; }
async function prPoslji(dan) {
  const r = S.prim[dan]; if (!ucenec || !r || r.poslano) return;
  const o = await prRpc('sola_zemljevid_primer_shrani', { p_student: ucenec.id, p_dan: dan, p_cas_ms: r.cas, p_namigov: r.nam, p_napak: r.nap, p_predaj: r.pred });
  if (o && typeof o === 'object') { r.poslano = o.ok ? 1 : -1; shrani(); }
}
function prLestVrstica(r) {
  return `<li class="${r.jaz ? 'jaz' : ''}"><span class="m">${['🥇', '🥈', '🥉'][r.mesto - 1] || r.mesto + '.'}</span><span class="e">${esc(r.emoji || '🙂')}</span><span class="i">${esc(r.ime || 'Učenec')}</span>${r.najdenih < 5 ? `<span class="r">${r.najdenih} od 5</span>` : ''}<span class="c">${fmtCas(r.cas_ms)}</span></li>`;
}
async function prLestvica(el, dan) {
  if (!ucenec) { el.innerHTML = '<b>Današnja lestvica</b><div class="namig-prijava">Prijavi se na <a href="https://brihta.github.io/sola/">Brihti</a>, pa prideš na lestvico.</div>'; return; }
  el.innerHTML = '<b>Današnja lestvica</b><div class="prazno">Nalagam lestvico …</div>';
  const st = el.dataset.st = String(Math.random());
  if (!JAZ) await naloziJaz();
  const razred = JAZ && JAZ.razred; if (!razred) prZav = 'sola';
  const v = await prRpc('sola_zemljevid_primer_lestvica', { p_student: ucenec.id, p_dan: dan, p_razred: prZav === 'razred' ? razred : null });
  if (!el.isConnected || el.dataset.st !== st) return;
  const zav = razred ? `<div class="zav"><button class="chip trd" data-zav="razred" aria-pressed="${prZav === 'razred'}">Moj razred</button><button class="chip trd" data-zav="sola" aria-pressed="${prZav === 'sola'}">Cela šola</button></div>` : '';
  let html = '<b>Današnja lestvica</b>';
  if (!Array.isArray(v)) html += `<div class="prazno">Lestvica trenutno ni na voljo.${S.prim[dan] ? ' Tvoj čas je shranjen na tej napravi.' : ''}</div>`;
  else if (!v.length) html += zav + '<div class="prazno">Še nihče. Bodi prvi! 🏁</div>';
  else html += zav + '<ol class="lest">' + v.map((r, i) => (i && r.mesto > v[i - 1].mesto + 1 ? '<li class="vmes">⋯</li>' : '') + prLestVrstica(r)).join('') + '</ol>' + (S.prim[dan] && S.prim[dan].poslano === -1 ? '<div class="namig-prijava">Tvoj čas ni prišel na lestvico.</div>' : '');
  el.innerHTML = html;
  el.querySelectorAll('[data-zav]').forEach(b => b.onclick = () => { prZav = b.dataset.zav; prLestvica(el, dan); });
}
[danKljuc(), vceraj()].forEach(prPoslji);

function prPocisti() {
  ['pr-uvod', 'pr-konec', 'pr-stolpec', 'pr-stanje'].forEach(id => $(id).classList.remove('on'));
  if (!prim) return;
  if (prim.stanje !== 'konec') { prUraStoj(); prShrani(); }
  clearInterval(prTik); prim = null;
  gL.selectAll('path').style('fill', null).classed('pulz izbrana', false); gM.selectAll('circle.mark').style('fill', null).classed('pulz izbrana', false);
  if (obmPrejPrim !== null) { izbObm = obmPrejPrim; obmPrejPrim = null; }
}
addEventListener('pagehide', prShrani);
document.addEventListener('visibilitychange', () => { if (document.hidden) prShrani(); });

/* izhodi iz načinov: gumbi so bili vezani na stare funkcije, zato jih vežemo znova */
const meniPrej = meni, tekMeniPrej = odpriTekMeni, raziskujPrej = raziskuj, zacniPrej = zacni;
meni = function () { pocistiNovo(); prPocisti(); meniPrej(); };
odpriTekMeni = function () { pocistiNovo(); prPocisti(); return tekMeniPrej(); };
raziskuj = function (z) { pocistiNovo(); prPocisti(); raziskujPrej(z); };
zacni = function (s) { pocistiNovo(); prPocisti(); zacniPrej(s); priblizaj(); };   // zacni na koncu pokaže celo območje, zato še enkrat
$('k-meni').onclick = $('nazaj-meni').onclick = $('t-nazaj').onclick = () => meni();
$('tk-meni').onclick = () => odpriTekMeni();

/* ============ napredek v računu (Supabase) ============
   S.oblak = zadnje stanje, usklajeno s strežnikom. Razlika do S.st so spremembe te naprave: te se pošljejo, vse drugo velja s strežnika. */
const kopija = o => JSON.parse(JSON.stringify(o || {}));
function razlika() {
  const r = {}, o = S.oblak || {};
  VSI_NACINI.forEach(n => { const a = S.st[n] || {}, b = o[n] || {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if ((a[k] || 0) !== (b[k] || 0)) (r[n] = r[n] || {})[k] = a[k] || 0; }); });
  return r;
}
let oblakTece = false;
async function oblakShrani() {
  if (!ucenec || oblakTece) return;
  const spr = razlika(), poslano = kopija(S.st); oblakTece = true;
  try {
    const r = await rpc('sola_zemljevid_napredek_shrani', { p_student: ucenec.id, p_stanje: spr, p_skrivnostna: S.skr });
    if (r && r.ok) { S.oblak = poslano; shrani(); }
  } finally { oblakTece = false; }
}
async function oblakNalozi() {
  if (!ucenec) return;
  const r = await rpc('sola_zemljevid_napredek', { p_student: ucenec.id });
  if (!r || typeof r !== 'object' || !r.stanje) return;
  const moje = razlika(), novo = kopija(r.stanje);
  Object.entries(moje).forEach(([n, m]) => Object.entries(m).forEach(([k, v]) => { (novo[n] = novo[n] || {}); if (v) novo[n][k] = v; else delete novo[n][k]; }));
  S.oblak = kopija(r.stanje); S.st = novo; S.skr = Object.assign({}, S.skr, r.skrivnostna || {}); shrani();
  if ($('zacetek').classList.contains('on')) narisiIzbiro();
  if (Object.keys(moje).length) oblakShrani();
}
oblakNalozi();
addEventListener('pagehide', () => { if (Object.keys(razlika()).length) oblakShrani(); });

/* ============ vrtenje tablice in sprememba okna ============ */
let velCas = 0;
addEventListener('resize', () => { clearTimeout(velCas); velCas = setTimeout(() => {
  if (innerWidth === W && Math.abs(innerHeight - H) < 90) return;   // naslovna vrstica brskalnika na tablici
  const raz = new Map(), st2 = new Map();
  gL.selectAll('path').each(function (f) { if (f.d) { raz.set(f.d.k, this.getAttribute('class')); st2.set(f.d.k, this.style.fill); } });
  const neg = [...gL.selectAll('path').nodes()].filter(n => !d3.select(n).datum().d).map(n => n.getAttribute('class'))[0] || 'land neigra';
  const raz2 = new Map(), hit = new Map(); gM.selectAll('g').each(function (m) { raz2.set(m.d.k, this.children[0].getAttribute('class')); hit.set(m.d.k, this.children[1].style.display); });
  svg.interrupt(); gM.selectAll('*').remove(); sidra.clear();
  const n = document.createElement('div'); n.id = 'nalaga'; n.hidden = true; document.body.append(n);
  nalozi().then(() => {
    const obm = aktivnoObm();
    gL.selectAll('path').attr('class', f => f.d ? raz.get(f.d.k) : neg).style('fill', f => f.d ? st2.get(f.d.k) || null : null);
    gM.selectAll('g').each(function (m) {
      this.children[0].setAttribute('class', raz2.get(m.d.k) || (raz.get(m.d.k) || 'land').replace('land', 'mark'));
      this.children[1].style.display = hit.get(m.d.k) ?? (vObmocju(m.d, obm) ? '' : 'none');
      if (st2.get(m.d.k)) this.children[0].style.fill = st2.get(m.d.k);
    });
    if (razisk) postaviImena();
    if (prim && prim.stanje !== 'konec') prFit(0); else { fit(obmocje(obm), 0); priblizaj(); }
  });
}, 250); });

// za preizkuse
window.ZEMLJEVID_NOVO = { kot, stran8, kmMed, meji, izbireZa, razlika, prim: () => prim, prCas, danKljuc };
}
