/* Zemljevid sveta: novosti (Claudio, 27. 12. 2026). Naloži jih zemljevid-igra.html, zaenkrat SAMO za pik5 (NOVO_VIDI).
   Datoteka ovije funkcije iz zemljevid-igra.html (kot vadba.js v Brihta-MAT); brez nje je igra natanko takšna kot prej.
   1. dva nova načina: Obris (oblika države) in Poimenuj (država je označena, otrok izbere ime)
   2. posebne poti: Sosede Slovenije, Evropska unija, Nekdanja Jugoslavija, Sredozemlje, Velikani, Palčki, Ob ekvatorju
   3. smerokaz: po napaki pove smer neba in razdaljo do iskane države
   4. Skrivnostna država: tri države v Evropi na dan po namigih, s prečrtavanjem, točkami in žigi, ter naključna vaja (podatki: js/zemljevid-namigi.js)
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
  /* skrivnostna država: zvezek z namigi in kartica (na ozkem zaslonu zvezek zgoraj, kartica spodaj, vmes zemljevid) */
  .pr-zbrani p { margin: 8px 0 5px; color: #ffd35c; font-weight: 900; } .pr-zbrani > div { display: flex; flex-wrap: wrap; gap: 5px; max-height: 132px; overflow: auto; }
  .pr-zbrani span { width: 50px; border: 2px solid var(--c); background: var(--b); border-radius: 9px; padding: 4px 2px 1px; text-align: center; } .pr-zbrani img { display: block; height: 17px; margin: 0 auto; border: 1px solid var(--ink); border-radius: 2px; } .pr-zbrani i { font-style: normal; font-size: .72rem; line-height: 1.2; color: var(--c); }
  .pr-stolpec { position: fixed; left: 12px; top: 66px; bottom: 14px; width: 326px; z-index: 6; display: none; flex-direction: column; gap: 10px; pointer-events: none; }
  .pr-stolpec.on { display: flex; } .pr-stolpec > * { pointer-events: auto; }
  .pr-namigi, .pr-kartica { background: var(--paper); border: 3px solid var(--ink); border-radius: 16px; box-shadow: var(--hard); }
  .pr-namigi { flex: 0 1 auto; min-height: 190px; display: flex; flex-direction: column; overflow: hidden; } .pr-namigi[hidden] { display: none; }
  .pr-vrh { display: flex; align-items: center; gap: 9px; background: var(--ink); color: #fff; padding: 5px 7px 5px 12px; flex: none; }
  .pr-vrh b { font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.1rem; white-space: nowrap; }
  .pr-pike { display: flex; gap: 4px; flex: 1; } .pr-pike i { min-width: 24px; height: 24px; padding: 0 4px; border-radius: 12px; border: 2px solid rgba(255,255,255,.55); font-style: normal; font-size: .76rem; font-weight: 900; line-height: 20px; text-align: center; }
  .pr-pike .zdaj { background: var(--gold); color: var(--ink); border-color: var(--gold); } .pr-pike .ok { background: #1b8a53; border-color: #1b8a53; } .pr-pike .ne { background: #a9b1c4; border-color: #a9b1c4; color: var(--ink); }
  #pr-predaj { background: none; border: 2px solid rgba(255,255,255,.5); color: #fff; border-radius: 9px; font-size: .82rem; font-weight: 800; padding: 0 8px; min-height: 36px; white-space: nowrap; } #pr-predaj.res { background: #c8372c; border-color: #fff; }
  .pr-seznam { list-style: none; margin: 0; padding: 4px 12px; overflow: auto; flex: 0 1 auto; }
  .pr-seznam li, .pr-pod li, .pr-prim li { display: flex; gap: 8px; align-items: flex-start; }
  .pr-seznam li { padding: 5px 0; font-size: .98rem; line-height: 1.22; } .pr-seznam li + li { border-top: 1px dashed var(--line); } .pr-seznam .komp { background: #e7f0fb; border-radius: 8px; }
  .pr-seznam i, .pr-pod i { font-style: normal; flex: none; width: 1.3em; text-align: center; font-weight: 900; white-space: nowrap; }
  .pr-seznam .nov { animation: prnov 1.6s ease-out; } @keyframes prnov { from { background: #ffe08a; } to { background: transparent; } }
  .crka { display: inline-block; min-width: 1.5em; text-align: center; background: var(--gold); border: 2px solid var(--ink); border-radius: 6px; font-weight: 900; font-size: 1.15em; line-height: 1.15; padding: 0 4px; } .pr-prim .crka { font-size: 1em; }
  .pr-opoz { margin: 2px 10px 6px; background: #fff1b8; border: 2px solid var(--gold); border-radius: 9px; padding: 5px 9px; font-size: .9rem; line-height: 1.2; font-weight: 700; flex: none; }
  .pr-poskusi { display: flex; flex-wrap: wrap; gap: 5px; padding: 2px 10px 6px; flex: none; max-height: 66px; overflow: auto; } .pr-poskusi:empty { display: none; }
  .pr-poskusi button { background: #ffd9d3; color: #8e2118; border: 2px solid #c8372c; border-radius: 9px; padding: 3px 8px; font-size: .84rem; font-weight: 800; min-height: 32px; }
  .pr-nacin { display: grid; grid-template-columns: 1fr 1fr; margin: 4px 12px 0; border: 3px solid var(--ink); border-radius: 12px; overflow: hidden; flex: none; }
  .pr-nacin button { border: 0; background: #fff; color: var(--muted); font-weight: 900; font-size: .95rem; min-height: 40px; } .pr-nacin button + button { border-left: 3px solid var(--ink); }
  .pr-nacin [aria-pressed="true"] { background: var(--teal); color: #fff; } #pr-crtaj[aria-pressed="true"] { background: repeating-linear-gradient(45deg, #5a6479 0 7px, #6b768d 7px 11px); }
  .pr-crta #map .land.igra, .pr-crta #map .hit { cursor: crosshair; }
  .pr-dno { display: grid; grid-template-columns: 1.15fr 1fr; gap: 8px; padding: 9px 12px 12px; flex: none; }
  .pr-dno button { padding: 5px 4px; font-weight: 900; font-size: .93rem; min-height: 44px; white-space: nowrap; } .pr-dno button { display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; } .pr-dno small { font-size: .78rem; font-weight: 800; }
  #pr-nov { background: var(--gold); } #pr-nov:disabled, #pr-komp:disabled { background: var(--paper-2); color: var(--muted); box-shadow: none; cursor: default; }
  .pr-kartica { flex: 0 1 auto; max-height: 60%; overflow: auto; padding: 10px 12px 12px; display: none; } .pr-kartica.on { display: block; } .pr-kartica.velika { max-height: 100%; }
  .pr-kartica.tresi { animation: tresi .3s; }
  .pr-glava { display: flex; align-items: center; gap: 10px; text-align: left; } .pr-glava img { height: 32px; border: 2px solid var(--ink); border-radius: 5px; flex: none; } .pr-glava > div:not(.pr-zig) { flex: 1; min-width: 0; }
  .pr-glava .naslov { display: block; font-size: 1.35rem; line-height: 1.05; } .pr-glava small { display: block; color: var(--muted); font-size: .85rem; font-weight: 800; }
  .pr-glava button { flex: none; width: 40px; height: 40px; border: 0; background: none; font-size: 1.1rem; font-weight: 900; }
  .pr-zig { flex: none; width: 74px; height: 74px; border-radius: 50%; border: 4px double var(--c); background: var(--b); color: var(--c); display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; transform: rotate(-8deg); }
  .pr-zig i { font-style: normal; font-size: .72rem; letter-spacing: .05em; } .pr-zig b { font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.45rem; } .pr-zig span { font-size: .62rem; font-weight: 900; text-transform: uppercase; }
  .pr-racun { margin: 5px 0 0; color: var(--muted); font-size: .84rem; font-weight: 800; text-align: left; }
  .pr-pod, .pr-prim { list-style: none; margin: 6px 0 0; padding: 0; text-align: left; font-size: .92rem; line-height: 1.22; } .pr-pod li, .pr-prim li { padding: 2.5px 0; } .pr-pod span { font-weight: 700; } .pr-pod b { font-weight: 900; }
  .pr-prim li > i { font-style: normal; flex: none; text-align: center; color: #fff; border-radius: 5px; width: 20px; height: 20px; line-height: 20px; font-size: .8rem; } .pr-prim .ok > i { background: #1b8a53; } .pr-prim .ne > i { background: #c8372c; }
  .pr-gumb { display: flex; justify-content: center; align-items: center; gap: 10px; margin-top: 9px; } .pr-kartica > .pr-gumb { position: sticky; bottom: -12px; background: var(--paper); padding: 6px 0 8px; margin-bottom: -10px; } .pr-gumb button { min-height: 44px; font-weight: 900; padding: 6px 12px; } .pr-gumb .velik { font-size: 1.15rem; padding: 6px 20px; }
  .pr-vse { margin: 6px 0 0; background: #fff1b8; border-radius: 8px; padding: 5px 9px; font-size: .92rem; line-height: 1.2; }
  .pr-smer { display: flex; align-items: center; gap: 9px; margin: 8px 0 0; font-size: .98rem; line-height: 1.2; text-align: left; } .pr-smer svg { width: 24px; height: 24px; flex: none; color: var(--red); }
  .pr-meril { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; margin: 7px 0; }
  .pr-meril span { border: 2px solid transparent; border-radius: 9px; background: color-mix(in srgb, var(--c) 28%, #fff); color: var(--muted); text-align: center; font-size: .76rem; padding: 3px 1px; } .pr-meril i { display: block; font-style: normal; font-size: .95rem; line-height: 1.15; opacity: .45; }
  .pr-meril .on { background: #fff; border: 3px solid var(--ink); box-shadow: inset 0 6px 0 var(--c); color: var(--ink); font-size: .92rem; font-weight: 900; padding-top: 7px; } .pr-meril .on i { font-size: 1.25rem; opacity: 1; }
  .pr-nad { margin: 0 0 6px; font-weight: 900; color: var(--teal); } .pr-vpr { display: block; font-size: 1.2rem; line-height: 1.2; font-weight: 900; } .pr-moz { display: grid; gap: 9px; margin: 12px 0 4px; }
  .pr-moz button { min-height: 50px; padding: 6px 12px; font-weight: 900; font-size: 1.02rem; line-height: 1.15; } .pr-moz .prav { background: #1b8a53; color: #fff; } .pr-moz .narobe { background: #ffd9d3; color: #8e2118; }
  .pr-pravila { list-style: none; margin: 0; padding: 0; text-align: left; } .pr-pravila li { display: flex; gap: 10px; padding: 5px 0; line-height: 1.3; font-weight: 700; } .pr-pravila i { font-style: normal; font-size: 1.3rem; line-height: 1.1; flex: none; width: 1.4em; text-align: center; }
  .pr-pod-cas { margin: 4px 0; color: var(--muted); }
  .pr-karte { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
  .pr-karte article { background: #fff; border: 3px solid var(--ink); border-top: 9px solid var(--g1); border-radius: 14px; padding: 9px 12px; text-align: left; } .pr-karte .ne { border-top-color: #a9b1c4; } .pr-karte .dejstvo { margin-bottom: 0; }
  #pr-konec .potni { width: min(900px, 100%); } #pr-uvod .potni { width: min(520px, 100%); }
  @media (min-width: 901px) and (max-height: 860px) { .pr-stolpec { gap: 8px; } .pr-seznam li { font-size: .89rem; padding: 2.5px 0; } .pr-pod, .pr-prim { font-size: .86rem; margin-top: 4px; } .pr-pod li, .pr-prim li { padding: 1.5px 0; } .pr-nacin button { min-height: 36px; } .pr-dno { padding: 7px 12px 9px; } .pr-gumb { margin-top: 6px; } .pr-kartica { padding: 7px 12px 9px; } .pr-glava img { height: 27px; } }
  @media (max-width: 900px) {
    .pr-stolpec { left: 8px; right: 8px; width: auto; bottom: 10px; justify-content: space-between; } .pr-kartica.velika { margin-top: auto; }
    .pr-namigi { min-height: 0; max-height: 52%; } .pr-kartica { max-height: 46%; } .pr-kartica.velika { max-height: 78%; }
    .pr-seznam { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; } .pr-seznam li + li { border-top: 0; }
    body:has(.pr-stolpec.on .pr-kartica.on) .zoom { display: none; }
  }
  @media (max-width: 620px) {
    .pr-stolpec { top: 58px; } .pr-seznam { display: block; padding: 2px 10px; } .pr-seznam li { font-size: .87rem; padding: 2px 0; line-height: 1.18; } .pr-vrh { padding: 3px 5px 3px 10px; } .pr-vrh b { font-size: 1rem; } #pr-predaj { min-height: 32px; }
    .pr-nacin { margin: 3px 8px 0; border-width: 2px; } .pr-nacin button { min-height: 36px; font-size: .9rem; } .pr-dno { padding: 6px 8px 8px; } .pr-dno button { font-size: .87rem; min-height: 40px; } .pr-poskusi { flex-wrap: nowrap; overflow-x: auto; } .pr-poskusi button { flex: none; white-space: nowrap; }
    .pr-kartica { padding: 6px 10px 8px; } .pr-pod, .pr-prim { font-size: .85rem; line-height: 1.18; margin-top: 3px; } .pr-pod li, .pr-prim li { padding: 1px 0; } .pr-glava img { height: 26px; } .pr-glava .naslov { font-size: 1.2rem; } .pr-gumb { margin-top: 5px; } .pr-smer { margin-top: 5px; font-size: .9rem; } .pr-meril { margin: 5px 0; }
    .pr-ta { display: none; }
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
  // dva stolpca na širokem zaslonu: levo izbira in gumbi, desno skrivnostna država, žigi in napredek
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
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="pr-crte" patternUnits="userSpaceOnUse" width="7" height="7"><rect width="7" height="7" fill="#b9bfca"/><rect width="2" height="7" fill="#838b9c"/></pattern></defs></svg>
  <div class="pr-stolpec" id="pr-stolpec">
    <section class="pr-namigi" id="pr-namigi" aria-label="Zvezek z namigi"><div class="pr-vrh"><b id="pr-st"></b><div class="pr-pike" id="pr-pike" aria-hidden="true"></div><button id="pr-predaj"></button></div><ol class="pr-seznam" id="pr-seznam" aria-live="polite"></ol>
      <p class="pr-opoz" id="pr-opoz" role="status" hidden>🔎 Še enkrat preveri prečrtane države. Morda je katera prečrtana po pomoti.</p><div class="pr-poskusi" id="pr-poskusi"></div>
      <div class="pr-nacin" role="group" aria-label="Kaj naredi dotik države"><button id="pr-glej">🔍 Raziskuj</button><button id="pr-crtaj">✏️ Prečrtuj</button></div>
      <div class="pr-dno"><button class="trd" id="pr-nov"></button><button class="trd" id="pr-komp"></button></div></section>
    <section class="pr-kartica" id="pr-kartica" aria-live="polite"></section>
  </div>
  <div class="zaves" id="pr-uvod"><div class="potni"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="pu-vrsta"></small><div class="naslov">Skrivnostna država</div></div></div><div class="stran" id="pu-telo"></div></div></div>
  <div class="zaves" id="pr-konec"><div class="potni"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="pk-vrsta"></small><div class="naslov" id="pk-glava"></div></div></div><div class="stran" id="pk-telo"></div></div></div>`);
document.querySelector('.vrh .desno').insertAdjacentHTML('beforebegin', '<div class="stanje" id="pr-stanje"><div class="pil trd" title="Toliko točk je zdaj vredna ta država"><span class="pr-ta">Ta država:</span> ⭐ <span id="pr-vredna">90</span></div></div>');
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

/* ============ skrivnostna država: tri države po namigih, prečrtavanje, točke in žigi (Nino, 27. 12. 2026) ============
   Podatki, namigi, vprašanja, točke in izbor držav dneva so v js/zemljevid-namigi.js.
   Otrok v zvezku odkriva namige in na zemljevidu PREČRTUJE države, ki ne ustrezajo. Igra ne prečrta ničesar sama. Ogled kartice je zastonj.
   Čas se meri potiho in samo loči izenačene na lestvici.
   S.sd = { dni: { 'YYYY-MM-DD': { toc, cas, rez, poslano } }, zigi: { koda: največ točk }, zdaj: začeta dnevna igra }
   rez = [{ k, ok, n: odkriti namigi, u: napačni ugibi, komp, spomin }]. Šteje samo prva dnevna igra; vaja ne da žigov in ne šteje. */
S.sd = S.sd || {}; S.sd.dni = S.sd.dni || {}; S.sd.zigi = S.sd.zigi || {};
const sosedeEvr = new Map(Object.keys(NAMIGI_PODATKI).map(k => [k, new Set([...(SOSEDE.get(k) || [])].filter(x => !(NAMIGI_PODATKI[k].brez || []).includes(x)))]));
NAMIGI.nastavi(k => PO_K.get(k), k => sosedeEvr.get(k));
let prim = null;   // { dan (null = vaja), kode, i, odk, ugibi, prec, komp, ods, t0, rez, stanje: igra | najdena | spomin | karta | konec, vpr, odg, crtaj, pogled, opoz, fit, premaknjen }
let obmPrejPrim = null;
const danKljuc = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const vceraj = () => { const t = new Date(); t.setDate(t.getDate() - 1); return danKljuc(t); };
const fmtDan = k => { const [, m, d] = k.split('-').map(Number); return `${d}. ${m}.`; };
const tock = n => `${n} ${NAMIGI.sklon(n, 'točka', 'točki', 'točke', 'točk')}`;
const NAJVEC = NAMIGI.NA_DAN * (NAMIGI.TOC.zacetek + NAMIGI.TOC.spomin);

const prCas = () => prim.ods + (prim.t0 == null ? 0 : performance.now() - prim.t0);
function prUraStoj() { if (prim.t0 != null) { prim.ods = prCas(); prim.t0 = null; } }

/* začeta dnevna igra se shrani po vsaki potezi, da jo otrok lahko nadaljuje */
function prShrani() {
  const p = prim; if (!p || !p.dan || p.stanje === 'konec') return;
  S.sd.zdaj = { dan: p.dan, kode: p.kode, i: p.i, odk: p.odk, zap: p.zap, ugibi: p.ugibi, prec: p.prec, komp: p.komp, ods: Math.round(prCas()), rez: p.rez, stanje: p.stanje === 'najdena' ? 'spomin' : p.stanje, vpr: p.vpr, odg: p.odg };
  shrani();
}
const prZacet = () => S.sd.zdaj && S.sd.zdaj.dan === danKljuc() && !S.sd.dni[danKljuc()] ? S.sd.zdaj : null;
const prVsota = rez => rez.reduce((a, r) => a + NAMIGI.tocke(r), 0);

/* žig: poleg barve tudi zvezdice in beseda */
const ZIGI = { zlat: ['★★★', 'zlat', '#a97400', '#fff0b3'], srebrn: ['★★', 'srebrn', '#5f6f80', '#e9eef3'], bronast: ['★', 'bronast', '#98501f', '#f7dcc6'] };
const prZig = t => { const z = NAMIGI.zig(t); if (!z) return ''; const [zv, ime, c, b] = ZIGI[z]; return `<div class="pr-zig" style="--c:${c};--b:${b}" role="img" aria-label="${ime} žig, ${tock(t)}"><i>${zv}</i><b>${t}</b><span>${ime}</span></div>`; };

/* kartica v potnem listu z zbranimi žigi */
function narisiPrimKartico() {
  const r = S.sd.dni[danKljuc()], z = prZacet(), zigi = Object.entries(S.sd.zigi).filter(([k]) => PO_K.has(k)).sort((a, b) => b[1] - a[1]);
  $('pr-karta').innerHTML = `<b>🕵️ Skrivnostna država</b><p>${r ? `Današnja igra je končana: ${tock(r.toc)}. Jutri te čakajo nove države.` : z ? `Današnja igra te čaka. Končano: ${z.rez.length} od ${NAMIGI.NA_DAN}.` : 'Vsak dan tri države v Evropi. Beri namige, prečrtuj in ugani!'}</p>`
    + `<button class="trd glavni" data-s="dan">${r ? 'Poglej rezultat' : z ? 'Nadaljuj' : 'Današnja igra'}</button><button class="trd" data-s="vaja">Vaja</button>`
    + (zigi.length ? `<div class="pr-zbrani"><p>Žigi: ${zigi.length} od ${NAMIGI_ISKANE.length}</p><div>${zigi.map(([k, t]) => { const g = ZIGI[NAMIGI.zig(t)] || ZIGI.bronast, d = PO_K.get(k); return `<span style="--c:${g[2]};--b:${g[3]}" title="${d.sl}: ${g[1]} žig"><img src="${zastava(k)}" alt="${d.sl}, ${g[1]} žig"><i aria-hidden="true">${g[0]}</i></span>`; }).join('')}</div></div>` : '');
}
$('pr-karta').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; ton(1, 0, .01, .0001, 'sine'); if (b.dataset.s === 'dan' && S.sd.dni[danKljuc()]) prRezultat(danKljuc()); else prUvod(b.dataset.s === 'dan'); };

function prUvod(dnevni) {
  const z = dnevni && prZacet(), T = NAMIGI.TOC;
  $('zacetek').classList.remove('on'); $('pr-konec').classList.remove('on');
  $('pu-vrsta').textContent = dnevni ? `DANAŠNJA IGRA · ${fmtDan(danKljuc())}` : 'VAJA · NE ŠTEJE ZA LESTVICO';
  $('pu-telo').innerHTML = `<ul class="pr-pravila"><li><i>💡</i><span>Poišči <b>3 skrivnostne države</b> v Evropi. Prva dva namiga sta zastonj, vsak naslednji stane ${T.namig} točk.</span></li>
    <li><i>✏️</i><span>Država ne ustreza namigu? <b>Prečrtaj jo.</b> Če se zmotiš, jo lahko vrneš.</span></li>
    <li><i>🔍</i><span>Dotakni se države in preberi njeno kartico. <b>Ogled je zastonj.</b></span></li>
    <li><i>🎯</i><span>Veš, katera je? Pritisni <b>To je ta!</b> Napačen ugib stane ${T.ugib} točk, potem pa lahko enkrat uporabiš kompas 🧭.</span></li>
    <li><i>🧠</i><span>Kartice si dobro oglej. Na koncu te čaka vprašanje za spomin.</span></li></ul>
    <div class="gumbi"><button class="velik trd" id="pu-zacni">${z ? 'Nadaljuj' : 'Začni'}</button><button class="tih trd" id="pu-meni">Potni list</button></div>${dnevni ? '<div class="t-lest" id="pu-lest"></div>' : ''}`;
  $('pu-zacni').onclick = () => { ton(1, 0, .01, .0001, 'sine'); prZacni(dnevni); };
  $('pu-meni').onclick = () => meni();
  $('pr-uvod').classList.add('on');
  if (dnevni) prLestvica($('pu-lest'));
}

function prZacni(dnevni) {
  pocistiNovo(); koncajRazisk(); prPocisti(); glasbaUstavi(); igra = null; oblTrajen = false; skrijObl();
  ['zacetek', 'konec', 'stanje', 'napredek', 'vprasanje', 'pr-uvod', 'pr-konec'].forEach(id => $(id).classList.remove('on')); $('k-nazaj').style.display = 'none';
  obmPrejPrim = izbObm; izbObm = 'Evropa';   // klik na krogce velja za Evropo; meni() vrne izbrano območje
  const dan = dnevni ? danKljuc() : null, z = dnevni && prZacet();
  const kode = dan ? NAMIGI.drzaveDneva(dan, ucenec ? ucenec.id : 'gost', Object.keys(S.sd.zigi)) : premesaj(NAMIGI_ISKANE).slice(0, NAMIGI.NA_DAN);
  prim = Object.assign({ dan, kode, i: 0, odk: 1, ugibi: [], prec: [], komp: null, ods: 0, rez: [], stanje: 'igra', vpr: null, odg: null }, z ? kopija(z) : {}, { t0: null, crtaj: false, pogled: null, opoz: false, fit: null });
  if (!prim.zap) prim.zap = prZaporedje();
  gL.selectAll('path').attr('class', f => 'land ' + (!f.d ? 'neigra' : vObmocju(f.d, 'Evropa') ? 'igra' : 'off')).style('fill', null);
  gM.selectAll('circle.mark').attr('class', m => 'mark ' + (vObmocju(m.d, 'Evropa') ? 'igra' : 'off')).style('fill', null);
  gM.selectAll('circle.hit').style('display', m => vObmocju(m.d, 'Evropa') ? null : 'none');
  $('pr-stanje').classList.add('on'); $('pr-stolpec').classList.add('on'); $('nazaj-meni').style.display = '';
  prNamigi(); prKartica(); prFit(); if (prim.stanje === 'igra') prim.t0 = performance.now(); prShrani();
}
const prCilj = () => PO_K.get(prim.kode[prim.i]);
/* namigi trenutne države: naključni, v dnevni igri pa za isto državo pri vseh enaki */
const prZaporedje = () => NAMIGI.zaporedje(prCilj().k, prim.dan ? NAMIGI.seme(prim.dan + '/' + prCilj().k) : Math.random);

/* barve: prečrtana je siva s črtami, napačen ugib rdeč, najdena zelena, predana temno siva */
function prBarve() {
  if (!prim) return;
  const f = new Map(prim.prec.map(k => [k, 'url(#pr-crte)']));
  prim.ugibi.forEach(k => f.set(k, 'var(--miss)')); prim.rez.forEach(r => f.set(r.k, r.ok ? 'var(--g1)' : '#6f7d9c'));
  gL.selectAll('path').style('fill', x => x.d && f.get(x.d.k) || null); gM.selectAll('circle.mark').style('fill', m => f.get(m.d.k) || null);
}

/* kompas: smer in merilnik od zadnje ugibane države */
const prTocka = d => NAMIGI_PODATKI[d.k].ll ? { ll: NAMIGI_PODATKI[d.k].ll } : d;
const prStopnja = u => NAMIGI.toplota(kmMed(prTocka(u), prTocka(prCilj())), sosedeEvr.get(u.k).has(prCilj().k));
const prKot = u => kot(prTocka(u), prTocka(prCilj()));

/* zvezek z namigi */
function prNamigi(nov) {
  const p = prim, V = p.zap, c = prCilj(), vec = p.odk < V.length, vred = NAMIGI.vredna({ n: p.odk, u: p.ugibi.length, komp: p.komp });
  $('pr-namigi').hidden = p.stanje !== 'igra' && p.stanje !== 'najdena';
  $('pr-st').textContent = `${p.i + 1}. država`;
  $('pr-pike').innerHTML = p.kode.map((k, i) => { const r = p.rez[i]; return `<i class="${r ? (r.ok ? 'ok' : 'ne') : i === p.i ? 'zdaj' : ''}">${r ? NAMIGI.tocke(r) : i + 1}</i>`; }).join('');
  $('pr-vredna').textContent = p.rez.length > p.i ? NAMIGI.tocke(p.rez[p.i]) : vred;
  $('pr-seznam').innerHTML = V.slice(0, p.odk).map((v, i) => `<li class="${nov && i === p.odk - 1 ? 'nov' : ''}"><i aria-hidden="true">${NAMIGI.ikona(v)}</i><span>${NAMIGI.besedilo(v, c.k)}</span></li>`).join('')
    + (p.komp ? `<li class="komp"><i aria-hidden="true">🧭</i><span>Iskana je <b>${NAMIGI.smer(prKot(PO_K.get(p.komp)))}</b> od ${NAMIGI_PODATKI[p.komp].rod}: <b>${NAMIGI.TOPLOTA[prStopnja(PO_K.get(p.komp))].ime.toLowerCase()}</b>.</span></li>` : '');
  $('pr-opoz').hidden = !p.opoz;
  $('pr-poskusi').innerHTML = p.ugibi.map(k => `<button data-k="${k}">✕ ${PO_K.get(k).sl}</button>`).join('');
  $('pr-glej').setAttribute('aria-pressed', !p.crtaj); $('pr-crtaj').setAttribute('aria-pressed', p.crtaj); document.body.classList.toggle('pr-crta', p.crtaj);
  const b = $('pr-nov'); b.disabled = !vec; b.innerHTML = !vec ? 'Ni več namigov' : `<span>💡 Nov namig</span> <small>${p.odk < NAMIGI.TOC.zastonj ? 'zastonj' : '−' + NAMIGI.TOC.namig + ' točk'}</small>`;
  const m = $('pr-komp'); m.disabled = !p.ugibi.length || !!p.komp; m.innerHTML = `<span>🧭 Kompas</span> <small>${p.komp ? 'porabljen' : p.ugibi.length ? '−' + NAMIGI.TOC.kompas + ' točk' : 'po napačnem ugibu'}</small>`;
  prPredajGumb(false); prBarve();
  if (nov) { const s = $('pr-seznam'); s.scrollTop = s.scrollHeight; }
}
/* odšteje točke; pod 10 država ne pade, zato pokaže samo resnično razliko */
function prOdstej(el, naredi) {
  const p = prim, v = () => NAMIGI.vredna({ n: p.odk, u: p.ugibi.length, komp: p.komp }), prej = v(); naredi(); const raz = prej - v();
  if (raz > 0) { const r = el.getBoundingClientRect(); plavajoce(r.left + r.width / 2, Math.max(90, r.top), `−${raz}`, true); bump($('pr-vredna').parentElement); }
}
function prNovNamig() {
  const p = prim; if (!p || p.stanje !== 'igra' || p.odk >= p.zap.length) return;
  prOdstej($('pr-nov'), () => p.odk++); ton(700, 0, .1, .08, 'sine'); ton(930, .08, .14, .08, 'sine');
  p.opoz = p.prec.includes(prCilj().k);
  prNamigi(true); prKartica(); if (!p.premaknjen && innerWidth <= 900) prFit(250); prShrani();
}
function prKompas() {
  const p = prim; if (!p || p.stanje !== 'igra' || !p.ugibi.length || p.komp) return;
  prOdstej($('pr-komp'), () => { p.komp = p.ugibi[p.ugibi.length - 1]; }); ton(520, 0, .12, .08, 'sine'); ton(780, .1, .2, .08, 'sine');
  p.pogled = PO_K.get(p.komp); prNamigi(); prKartica(); const s = $('pr-seznam'); s.scrollTop = s.scrollHeight; prShrani();
}
let prPredajCas = 0;
function prPredajGumb(res) { const b = $('pr-predaj'); clearTimeout(prPredajCas); b.classList.toggle('res', res); b.textContent = res ? 'Res? 0 točk' : '🏳️ Predaj se'; if (res) prPredajCas = setTimeout(() => prPredajGumb(false), 3000); }
$('pr-nov').onclick = prNovNamig; $('pr-komp').onclick = prKompas;
$('pr-predaj').onclick = () => { if (!prim || prim.stanje !== 'igra') return; if (!$('pr-predaj').classList.contains('res')) return prPredajGumb(true); prPredaja(); };
$('pr-poskusi').onclick = e => { const b = e.target.closest('[data-k]'); if (b && prim && prim.stanje === 'igra') prPoglej(PO_K.get(b.dataset.k)); };
const prNacin = c => { if (!prim || prim.stanje !== 'igra') return; ton(1, 0, .01, .0001, 'sine'); prim.crtaj = c; if (c) prim.pogled = null; prNamigi(); prKartica(); };
$('pr-glej').onclick = () => prNacin(false); $('pr-crtaj').onclick = () => prNacin(true);

/* prečrtavanje: samo otrok, vedno se da vrniti */
function prPrecrtaj(d) {
  const p = prim, je = p.prec.includes(d.k);
  p.prec = je ? p.prec.filter(k => k !== d.k) : [...p.prec, d.k]; p.opoz = false; $('pr-opoz').hidden = true;
  ton(je ? 620 : 300, 0, .07, .06, 'triangle'); prBarve(); prShrani(); return !je;
}

/* kartica države; vrstice imajo iste sličice kot namigi */
const prVrsta = (i, ime, t) => `<li><i aria-hidden="true">${i}</i><span>${ime}: <b>${t}</b></span></li>`;
function prPodatki(d, cela) {
  const p = NAMIGI_PODATKI[d.k], s = [...sosedeEvr.get(d.k)].map(k => PO_K.get(k).sl).sort((a, b) => a.localeCompare(b, 'sl'));
  const reke = NAMIGI.reke(d.k), se = (ikona, ime, v) => v ? prVrsta(ikona, ime, v) : '';
  return '<ul class="pr-pod">' + prVrsta('🌍', 'Lega', NAMIGI.delIme(d.k) + (NAMIGI.vAziji(d.k) ? ' (in Azija)' : '')) + prVrsta('🌊', 'Morje', p.morje || 'nima morja') + prVrsta('🤝', 'Sosede', s.join(', ') || 'nima kopenskih sosed')
    + se('🏞️', reke.length > 1 ? 'Reke' : 'Reka', NAMIGI.nasteti(reke)) + se('🏙️', 'Večje mesto', p.kraj) + prVrsta('📸', 'Znamenitost', NAMIGI.znan(d.k)) + prVrsta('⛰️', 'Najvišji vrh', NAMIGI.vrh(d.k)) + se('👤', 'Od tam je', NAMIGI.oseba(d.k))
    + prVrsta('💬', p.jez.length > 1 ? 'Jeziki' : 'Jezik', NAMIGI.nasteti(p.jez)) + (cela ? prVrsta('👥', 'Prebivalci', NAMIGI.priblizno(d.k)) : '') + (cela || prim && prim.odk >= NAMIGI.MESTO ? prVrsta('🏛️', 'Glavno mesto', d.p) : '') + '</ul>';
}
const prGlava = (d, pod, desno = '') => `<div class="pr-glava"><img src="${zastava(d.k)}" alt=""><div><b class="naslov">${d.sl}</b>${pod ? `<small>${pod}</small>` : ''}</div>${desno}</div>`;
const ZAPRI = '<button data-x="zapri" aria-label="Zapri kartico">✕</button>';
function prMerilnik(st) {
  return `<div class="pr-meril" role="img" aria-label="Merilnik: ${NAMIGI.TOPLOTA[st].ime.toLowerCase()}">` + [3, 2, 1, 0].map(i => { const t = NAMIGI.TOPLOTA[i]; return `<span class="${i === st ? 'on' : ''}" style="--c:${t.barva}"><i>${t.ikona}</i>${t.ime}</span>`; }).join('') + '</div>';
}
/* iz česa so točke: »90 − 20 namigi − 15 ugibi + 10 spomin« */
function prRacun(r) {
  if (!r.ok) return 'Predana država: 0 točk'; const T = NAMIGI.TOC, a = [`${T.zacetek}`], n = Math.max(0, r.n - T.zastonj) * T.namig;
  if (n) a.push(`− ${n} namigi`); if (r.u) a.push(`− ${r.u * T.ugib} ugibi`); if (r.komp) a.push(`− ${T.kompas} kompas`);
  const pod = T.zacetek - n - r.u * T.ugib - (r.komp ? T.kompas : 0) < T.najmanj; if (pod) return `Najmanj za najdeno državo: ${T.najmanj}${r.spomin ? ` + ${T.spomin} spomin` : ''}`;
  if (r.spomin) a.push(`+ ${T.spomin} spomin`); return a.join(' ');
}
function prKartica(tresi) {
  const el = $('pr-kartica'), p = prim, d = p.pogled;
  gL.selectAll('path.izbrana').classed('izbrana', false); gM.selectAll('circle.izbrana').classed('izbrana', false);
  el.classList.remove('tresi', 'velika');
  if (p.stanje === 'spomin' || p.stanje === 'karta') { el.classList.add('on', 'velika'); el.innerHTML = p.stanje === 'spomin' ? prSpominHtml() : prCelaHtml(); el.scrollTop = 0; return; }
  el.classList.toggle('on', !!d); if (!d) return;
  const r = p.rez.find(x => x.k === d.k), prec = p.prec.includes(d.k);
  if (r) { sel(d.k).forEach(s => s.classed('izbrana', true)); el.innerHTML = prGlava(d, r.ok ? '✓ To državo že imaš' : 'Ta država je že mimo', ZAPRI) + prPodatki(d); }
  else if (p.ugibi.includes(d.k)) {
    const vrste = p.zap.slice(0, p.odk).flatMap(h => NAMIGI.primerjaj(h, d.k, prCilj().k)), vse = vrste.every(x => x.ok);
    el.innerHTML = prGlava(d, '✕ Ni iskana država', ZAPRI)
      + (p.komp === d.k ? `<p class="pr-smer">${puscica(prKot(d))}<span>Iskana država je <b>${NAMIGI.smer(prKot(d))}</b> od ${NAMIGI_PODATKI[d.k].rod}.</span></p>` + prMerilnik(prStopnja(d)) : '')
      + `<ul class="pr-prim">${vrste.map(x => `<li class="${x.ok ? 'ok' : 'ne'}"><i aria-label="${x.ok ? 'se ujema' : 'se ne ujema'}">${x.ok ? '✓' : '✕'}</i><span>${x.t}</span></li>`).join('')}</ul>`
      + (vse ? `<p class="pr-vse">Vsi odkriti namigi se ujemajo. Vzemi nov namig!</p>` : '');
    if (tresi) { void el.offsetWidth; el.classList.add('tresi'); }
  } else {
    sel(d.k).forEach(s => s.classed('izbrana', true));
    el.innerHTML = prGlava(d, prec ? '✏️ Prečrtana' : '', ZAPRI) + prPodatki(d)
      + `<div class="pr-gumb">${prec ? '<button class="trd" data-x="crta">↩ Vrni državo</button>' : '<button class="trd" data-x="crta">✏️ Prečrtaj</button><button class="velik trd" data-x="ugib">To je ta!</button>'}</div>`;
  }
  el.scrollTop = 0;
}
function prPoglej(d) { prim.pogled = d; prKartica(); }
$('pr-kartica').onclick = e => {
  const b = e.target.closest('[data-x]'), p = prim; if (!b || !p) return;
  if (b.dataset.x === 'odg') return prOdgovor(+b.dataset.i);
  if (b.dataset.x === 'naprej') { if (p.stanje === 'karta') prNaprej(); return; }
  if (p.stanje !== 'igra' || !p.pogled) return;
  if (b.dataset.x === 'zapri') return prPoglej(null);
  if (b.dataset.x === 'crta') { const je = prPrecrtaj(p.pogled); return prPoglej(je ? null : p.pogled); }
  if (p.pogled === prCilj()) return prNajdena();
  prOdstej(b, () => p.ugibi.push(p.pogled.k)); ZVOK.narobe(); prNamigi(); prKartica(true); prShrani();
};
function prKlik(e, d) {
  const p = prim; if (!d || p.stanje !== 'igra') return;
  if (!vObmocju(d, 'Evropa')) return pokaziObl(e.clientX, e.clientY, opis(d) + ' · ni v Evropi', 1300);
  skrijObl();
  if (!p.crtaj) { ton(880, 0, .08, .05, 'sine'); return prPoglej(d); }
  if (p.rez.some(r => r.k === d.k) || p.ugibi.includes(d.k)) return pokaziObl(e.clientX, e.clientY, opis(d) + ' · ni več v igri', 1200);
  pokaziObl(e.clientX, e.clientY, opis(d) + (prPrecrtaj(d) ? ' · prečrtana' : ' · vrnjena'), 1100);
}

/* najdena → vprašanje za spomin → cela kartica; predana → takoj cela kartica */
function prKonecDrzave(ok) {
  const p = prim, c = prCilj(); prUraStoj();
  p.rez.push({ k: c.k, ok, n: p.odk, u: p.ugibi.length, komp: !!p.komp, spomin: false }); p.pogled = null; p.crtaj = false; p.opoz = false;
}
function prNajdena() {
  const p = prim, c = prCilj(); prKonecDrzave(true); p.vpr = NAMIGI.vprasanje(c.k, p.odk >= NAMIGI.MESTO, p.rez.map(r => r.q)); p.rez[p.i].q = p.vpr.id; p.odg = null; p.stanje = 'najdena'; prShrani();
  prNamigi(); prKartica(); ZVOK.prav(); pasica(c.sl + ' ✓');
  setTimeout(() => { if (prim === p && p.stanje === 'najdena') { p.stanje = 'spomin'; prNamigi(); prKartica(); } }, 1200);
}
function prPredaja() {
  const p = prim; prKonecDrzave(false); p.stanje = 'karta'; prShrani(); prNamigi(); prKartica(); ZVOK.izgubil(); prPokaziDrzavo();
}
function prPokaziDrzavo() {
  const c = prCilj(), o = prProstor(), xy = ciljXY(c), k = Math.max(prim.fit.k, Math.min(xy.t.k * .6, prim.fit.k * 2.5)); sel(c.k).forEach(s => s.classed('pulz', true));
  svg.transition().duration(800).call(zoom.transform, d3.zoomIdentity.translate((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2).scale(k).translate(-xy.c[0], -xy.c[1]));
}
function prSpominHtml() {
  const q = prim.vpr, o = prim.odg;
  return `<p class="pr-nad">🧠 Vprašanje za spomin <small>+${NAMIGI.TOC.spomin}</small></p><b class="pr-vpr">${q.t}</b><div class="pr-moz">` + q.moz.map((m, i) => `<button class="trd ${o == null ? '' : i === q.prava ? 'prav' : i === o ? 'narobe' : ''}" data-x="odg" data-i="${i}" ${o == null ? '' : 'disabled'}>${o != null && i === q.prava ? '✓ ' : o === i ? '✕ ' : ''}${m}</button>`).join('') + '</div>';
}
function prOdgovor(i) {
  const p = prim; if (p.stanje !== 'spomin' || p.odg != null) return;
  p.odg = i; const prav = i === p.vpr.prava; p.rez[p.i].spomin = prav; if (prav) ZVOK.prav(); else ZVOK.narobe(); prKartica();
  if (prav) { const r = $('pr-kartica').getBoundingClientRect(); plavajoce(r.left + r.width / 2, r.top + 60, `+${NAMIGI.TOC.spomin}`); }
  p.stanje = 'karta'; prShrani(); prNamigi();
  setTimeout(() => { if (prim === p && p.stanje === 'karta') { prKartica(); prPokaziDrzavo(); } }, prav ? 1100 : 1900);
}
function prCelaHtml() {
  const p = prim, r = p.rez[p.i], d = PO_K.get(r.k), t = NAMIGI.tocke(r);
  return prGlava(d, r.ok ? '✓ Najdena' : '🏳️ To je bila iskana država', prZig(t)) + `<p class="pr-racun">${prRacun(r)}</p>` + prPodatki(d, true) + `<p class="dejstvo">💡 ${dejstvo(d)}</p>`
    + `<div class="pr-gumb"><button class="velik trd" data-x="naprej">${p.i === p.kode.length - 1 ? 'Na cilj 🏁' : 'Naslednja ✈'}</button></div>`;
}
function prNaprej() {
  const p = prim; gL.selectAll('path').classed('pulz', false); gM.selectAll('circle.mark').classed('pulz', false);
  if (p.i >= p.kode.length - 1) return prKonec();
  Object.assign(p, { i: p.i + 1, odk: 1, ugibi: [], prec: [], komp: null, vpr: null, odg: null, stanje: 'igra', pogled: null, opoz: false, crtaj: false, t0: performance.now() });
  p.zap = prZaporedje();
  prNamigi(true); prKartica(); prFit(500); prShrani();
}

/* zemljevid v prostoru ob zvezku; na ozkem zaslonu spodaj ostane prostor za kartico */
function prProstor() {
  const s = $('pr-stolpec').getBoundingClientRect(), n = $('pr-namigi').getBoundingClientRect(), dno = n.height ? n.bottom : s.top;
  return innerWidth > 900 ? { x0: s.right + 10, x1: W - 68, y0: 66, y1: H - 12 } : { x0: 8, x1: W - 8, y0: dno + 6, y1: Math.max(dno + 170, H - (n.height ? 230 : 400)) };
}
function prFit(cas = 650) {
  const { x0, x1, y0, y1 } = prProstor(), [[a, b], [c, d]] = obmMeje({ ext: [[-23, 35], [41, 70]] });
  const k = Math.min(60, Math.max(1, Math.min((x1 - x0) / (c - a), (y1 - y0) / (d - b))));
  prim.premaknjen = false;
  prim.fit = d3.zoomIdentity.translate((x0 + x1) / 2, (y0 + y1) / 2).scale(k).translate(-(a + c) / 2, -(b + d) / 2);
  svg.transition().duration(cas).call(zoom.transform, prim.fit);
}
zoom.on('zoom.prim', e => { if (prim && e.sourceEvent) prim.premaknjen = true; });   // otrok je sam premaknil ali povečal zemljevid
zoom.on('end.prim', () => { if (prim) document.getElementById('pr-crte').setAttribute('patternTransform', `scale(${1 / T.k}) rotate(45)`); });   // črte ostanejo enako goste
['z-plus', 'z-minus'].forEach(id => $(id).addEventListener('click', () => { if (prim) prim.premaknjen = true; }));
$('z-fit').onclick = () => prim ? prFit() : fit(obmocje());

/* konec: točke, žigi, lestvica tedna in cele kartice */
function prKonec() {
  const p = prim; prUraStoj(); p.stanje = 'konec';
  const r = { toc: prVsota(p.rez), cas: Math.round(prCas()), rez: p.rez };
  ['pr-stolpec', 'pr-stanje'].forEach(id => $(id).classList.remove('on')); document.body.classList.remove('pr-crta');
  if (p.dan) {
    if (!S.sd.dni[p.dan]) { S.sd.dni[p.dan] = r; p.rez.forEach(x => { const t = NAMIGI.tocke(x); if (t) S.sd.zigi[x.k] = Math.max(t, S.sd.zigi[x.k] || 0); }); }
    Object.keys(S.sd.dni).sort().slice(0, -14).forEach(k => delete S.sd.dni[k]);   // na napravi zadošča zadnjih 14 dni
    delete S.sd.zdaj; shrani();
  }
  prPokaziKonec(r, p.dan); ZVOK.konec(); if (r.toc >= NAMIGI.NA_DAN * NAMIGI.TOC.zlat) konfeti();
}
function prRezultat(dan) { $('zacetek').classList.remove('on'); prPokaziKonec(S.sd.dni[dan], dan); }
async function prPokaziKonec(r, dan) {
  const naj = r.rez.filter(x => x.ok).length;
  $('pk-vrsta').textContent = dan ? `DANAŠNJA IGRA · ${fmtDan(dan)}` : 'VAJA · NE ŠTEJE ZA LESTVICO';
  $('pk-glava').textContent = naj === NAMIGI.NA_DAN ? 'Vse tri najdene!' : naj ? 'Dobro iskanje!' : 'Igra je končana';
  $('pk-telo').innerHTML = `<div class="tk-cas">${r.toc}</div><p class="pr-pod-cas">od ${NAJVEC} možnih točk${dan ? '' : ' · pri vaji se žigi ne shranijo'}</p>
    <div class="gumbi"><button class="velik trd" id="pk-vaja">${dan ? 'Vaja' : 'Nova vaja'}</button><button class="tih trd" id="pk-meni">Potni list</button></div>${dan ? '<div class="t-lest" id="pk-lest"></div>' : ''}
    <h2>Te države zdaj poznaš</h2><div class="pr-karte">${r.rez.map(x => { const d = PO_K.get(x.k);
      return `<article class="${x.ok ? 'ok' : 'ne'}">${prGlava(d, x.ok ? '✓ Najdena' : '🏳️ Predana', prZig(NAMIGI.tocke(x)))}<p class="pr-racun">${prRacun(x)}</p>${prPodatki(d, true)}<p class="dejstvo">💡 ${dejstvo(d)}</p></article>`; }).join('')}</div>`;
  $('pk-vaja').onclick = () => { ton(1, 0, .01, .0001, 'sine'); prZacni(false); }; $('pk-meni').onclick = () => meni();
  $('pr-konec').classList.add('on'); $('pr-konec').querySelector('.potni').scrollTop = 0;
  if (dan) { await prPoslji(dan); if ($('pk-lest')) prLestvica($('pk-lest')); }
}

/* lestvica tedna (sola/supabase_zemljevid_skrivnostna.sql). Točke izračuna strežnik sam. Dokler funkcij v Supabase ni, igra deluje, rezultat pa
   ostane na napravi in se pošlje, ko strežnik odgovori (danes ali jutri). Na lestvici je samo uporabniško ime. */
let prNeuspeh = 0, prZav = 'razred';
async function prRpc(fn, p) { if (Date.now() - prNeuspeh < 60000) return null; const r = await rpc('sola_zemljevid_skrivnostna_' + fn, p); if (r === null) prNeuspeh = Date.now(); return r; }
async function prPoslji(dan) {
  const r = S.sd.dni[dan]; if (!ucenec || !r || r.poslano) return;
  const o = await prRpc('shrani', { p_student: ucenec.id, p_dan: dan, p_cas_ms: r.cas, p_drzave: r.rez.map(({ k, ok, n, u, komp, spomin }) => ({ k, ok, n, u, komp: !!komp, spomin: !!spomin })) });
  if (o && typeof o === 'object') { r.poslano = o.ok ? 1 : -1; shrani(); }
}
/* žigi in današnja igra z druge naprave */
async function prNalozi() {
  if (!ucenec) return; const o = await prRpc('moje', { p_student: ucenec.id }); if (!o || typeof o !== 'object') return;
  Object.entries(o.zigi || {}).forEach(([k, t]) => { if (PO_K.has(k) && t > (S.sd.zigi[k] || 0)) S.sd.zigi[k] = t; });
  if (o.danes && Array.isArray(o.danes.rez) && !S.sd.dni[danKljuc()] && !(prim && prim.dan)) { S.sd.dni[danKljuc()] = { toc: o.danes.toc, cas: o.danes.cas, rez: o.danes.rez, poslano: 1 }; delete S.sd.zdaj; }
  shrani(); if ($('zacetek').classList.contains('on')) narisiPrimKartico();
}
const prLestVrstica = r => `<li class="${r.jaz ? 'jaz' : ''}"><span class="m">${['🥇', '🥈', '🥉'][r.mesto - 1] || r.mesto + '.'}</span><span class="e">${esc(r.emoji || '🙂')}</span><span class="i">${esc(r.ime || 'Učenec')}</span><span class="r">${+r.dni} ${NAMIGI.sklon(+r.dni, 'dan', 'dneva', 'dnevi', 'dni')}</span><span class="c">${+r.tocke}</span></li>`;
async function prLestvica(el) {
  const glava = '<b>Lestvica tedna</b>';
  if (!ucenec) { el.innerHTML = glava + '<div class="namig-prijava">Prijavi se na <a href="https://brihta.github.io/sola/">Brihti</a>, pa prideš na lestvico.</div>'; return; }
  el.innerHTML = glava + '<div class="prazno">Nalagam lestvico …</div>';
  const st = el.dataset.st = String(Math.random());
  if (!JAZ) await naloziJaz();
  const razred = JAZ && JAZ.razred, dan = S.sd.dni[danKljuc()]; if (!razred) prZav = 'sola';
  const v = await prRpc('lestvica', { p_student: ucenec.id, p_razred: prZav === 'razred' ? razred : null });
  if (!el.isConnected || el.dataset.st !== st) return;
  const zav = razred ? `<div class="zav"><button class="chip trd" data-zav="razred" aria-pressed="${prZav === 'razred'}">Moj razred</button><button class="chip trd" data-zav="sola" aria-pressed="${prZav === 'sola'}">Cela šola</button></div>` : '';
  let html = glava;
  if (!Array.isArray(v)) html += `<div class="prazno">Lestvica trenutno ni na voljo.${dan ? ' Tvoje točke so shranjene na tej napravi.' : ''}</div>`;
  else if (!v.length) html += zav + '<div class="prazno">Ta teden še ni nihče igral. Začni prvi!</div>';
  else html += zav + '<ol class="lest">' + v.map((r, i) => (i && r.mesto > v[i - 1].mesto + 1 ? '<li class="vmes">⋯</li>' : '') + prLestVrstica(r)).join('') + '</ol>';
  if (dan && dan.poslano === -1) html += '<div class="namig-prijava">Današnje točke niso prišle na lestvico.</div>';
  el.innerHTML = html;
  el.querySelectorAll('[data-zav]').forEach(b => b.onclick = () => { prZav = b.dataset.zav; prLestvica(el); });
}
(async () => { await prPoslji(vceraj()); await prPoslji(danKljuc()); await prNalozi(); })();

function prPocisti() {
  ['pr-uvod', 'pr-konec', 'pr-stolpec', 'pr-stanje'].forEach(id => $(id).classList.remove('on')); document.body.classList.remove('pr-crta');
  if (!prim) return;
  if (prim.stanje !== 'konec') { prUraStoj(); prShrani(); }
  prim = null;
  gL.selectAll('path').style('fill', null).classed('pulz izbrana', false); gM.selectAll('circle.mark').style('fill', null).classed('pulz izbrana', false);
  if (obmPrejPrim !== null) { izbObm = obmPrejPrim; obmPrejPrim = null; }
}
addEventListener('pagehide', prShrani);
document.addEventListener('visibilitychange', () => { if (!prim) return; if (document.hidden) { prUraStoj(); prShrani(); } else if (prim.stanje === 'igra' && prim.t0 == null) prim.t0 = performance.now(); });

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
    if (prim && prim.stanje !== 'konec') { prBarve(); prFit(0); } else { fit(obmocje(obm), 0); priblizaj(); }
  });
}, 250); });

// za preizkuse
window.ZEMLJEVID_NOVO = { kot, stran8, kmMed, meji, izbireZa, razlika, prim: () => prim, prCas, danKljuc };
}
