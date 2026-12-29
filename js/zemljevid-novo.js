/* Zemljevid sveta: novosti (Claudio, 27. 12. 2026). Naloži jih zemljevid-igra.html, zaenkrat SAMO za pik5 (NOVO_VIDI).
   Datoteka ovije funkcije iz zemljevid-igra.html (kot vadba.js v Brihta-MAT); brez nje je igra natanko takšna kot prej.
   1. dva nova načina: Obris (oblika države) in Poimenuj (država je označena, otrok izbere ime)
   2. posebne poti: Sosede Slovenije, Evropska unija, Nekdanja Jugoslavija, Sredozemlje, Velikani, Palčki, Ob ekvatorju
   3. smerokaz: po napaki pove smer neba in razdaljo do iskane države
   4. Skrivnostna država: tri države v Evropi na dan: dotik države, ki ustreza vsem namigom, prinese nov namig, napaka ga vzame; točke, žigi in vaja (podatki: js/zemljevid-namigi.js)
      Album žigov (29. 12. 2026): 163 držav po celinah, zbrane in manjkajoče; žige dasta dnevna igra in Cel svet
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
  /* krogci »Kam potuješ?« (Nino, 29. 12. 2026: besedilo je segalo čez rob): v krogu je samo odstotek, ime je pod njim */
  .zigi { gap: 10px 4px; }
  .zigbtn, .zigbtn.ima, .zigbtn[aria-pressed="true"] { aspect-ratio: auto; border: 0; border-radius: 12px; background: none; box-shadow: none; transform: none; justify-content: flex-start; padding: 2px 0; min-width: 0; font-size: .74rem; font-weight: 800; line-height: 1.12; }
  .zigbtn[aria-pressed="true"] { color: var(--ink); font-weight: 900; }
  .zigbtn:nth-child(n) { transform: none; }
  .zigbtn b { order: -1; box-sizing: border-box; width: 62px; height: 62px; flex: none; margin-bottom: 7px; border: 3px dashed var(--muted); border-radius: 50%; display: flex; align-items: center; justify-content: center; white-space: nowrap; font-size: 1.12rem; line-height: 1; transition: transform .12s; }
  .zigbtn:nth-child(odd) b { transform: rotate(-6deg); } .zigbtn:nth-child(even) b { transform: rotate(5deg); }
  .zigbtn.ima b { border-style: solid; border-color: var(--c); background: color-mix(in srgb, var(--c) 10%, transparent); }
  .zigbtn[aria-pressed="true"] b { background: var(--ink); border: 3px solid var(--ink); color: #fff; transform: none; box-shadow: 3px 4px 0 var(--red); }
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
  .pr-namigi { flex: 0 1 auto; min-height: 150px; display: flex; flex-direction: column; overflow: hidden; } .pr-namigi[hidden] { display: none; }
  .pr-vrh { display: flex; align-items: center; gap: 9px; background: var(--ink); color: #fff; padding: 5px 7px 5px 12px; flex: none; }
  .pr-vrh b { font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.1rem; white-space: nowrap; }
  .pr-pike { display: flex; gap: 4px; flex: 1; } .pr-pike i { min-width: 24px; height: 24px; padding: 0 4px; border-radius: 12px; border: 2px solid rgba(255,255,255,.55); font-style: normal; font-size: .76rem; font-weight: 900; line-height: 20px; text-align: center; }
  .pr-pike .zdaj { background: var(--gold); color: var(--ink); border-color: var(--gold); } .pr-pike .ok { background: #1b8a53; border-color: #1b8a53; } .pr-pike .ne { background: #a9b1c4; border-color: #a9b1c4; color: var(--ink); }
  #pr-predaj { background: none; border: 2px solid rgba(255,255,255,.5); color: #fff; border-radius: 9px; font-size: .82rem; font-weight: 800; padding: 0 8px; min-height: 36px; white-space: nowrap; } #pr-predaj.res { background: #c8372c; border-color: #fff; }
  .pr-seznam { list-style: none; margin: 0; padding: 4px 12px; overflow: auto; flex: 0 1 auto; }
  .pr-seznam li, .pr-pod li { display: flex; gap: 8px; align-items: flex-start; }
  .pr-seznam li { padding: 5px 0; font-size: .98rem; line-height: 1.22; } .pr-seznam li + li { border-top: 1px dashed var(--line); }
  .pr-seznam i, .pr-pod i { font-style: normal; flex: none; width: 1.3em; text-align: center; font-weight: 900; white-space: nowrap; }
  .pr-seznam .nov { animation: prnov 1.6s ease-out; } @keyframes prnov { from { background: #ffe08a; } to { background: transparent; } }
  .crka { display: inline-block; min-width: 1.5em; text-align: center; background: var(--gold); border: 2px solid var(--ink); border-radius: 6px; font-weight: 900; font-size: 1.15em; line-height: 1.15; padding: 0 4px; }
  .pr-odziv { margin: 2px 10px 11px; border: 2px solid var(--line); background: #fff; border-radius: 11px; padding: 7px 10px; font-size: .95rem; line-height: 1.25; font-weight: 700; flex: none; } .pr-odziv small { display: block; margin-top: 4px; color: var(--muted); font-size: .84rem; line-height: 1.22; }
  .pr-odziv.ok { border-color: #1b8a53; background: #e4f5ea; } .pr-odziv.ne { border-color: #c8372c; background: #ffe5e0; animation: tresi .3s; } .pr-odziv em { font-style: normal; font-weight: 900; display: block; }
  .pr-kartica { flex: 0 1 auto; max-height: 60%; overflow: auto; padding: 10px 12px 12px; display: none; } .pr-kartica.on { display: block; } .pr-kartica.velika { max-height: 100%; }
  .pr-glava { display: flex; align-items: center; gap: 10px; text-align: left; } .pr-glava img { height: 32px; border: 2px solid var(--ink); border-radius: 5px; flex: none; } .pr-glava > div:not(.pr-zig) { flex: 1; min-width: 0; }
  .pr-glava .naslov { display: block; font-size: 1.35rem; line-height: 1.05; } .pr-glava small { display: block; color: var(--muted); font-size: .85rem; font-weight: 800; }
  .pr-glava button { flex: none; width: 40px; height: 40px; border: 0; background: none; font-size: 1.1rem; font-weight: 900; }
  .pr-zig { flex: none; width: 74px; height: 74px; border-radius: 50%; border: 4px double var(--c); background: var(--b); color: var(--c); display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; transform: rotate(-8deg); }
  .pr-zig i { font-style: normal; font-size: .72rem; letter-spacing: .05em; } .pr-zig b { font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.45rem; } .pr-zig span { font-size: .62rem; font-weight: 900; text-transform: uppercase; }
  .pr-racun { margin: 5px 0 0; color: var(--muted); font-size: .84rem; font-weight: 800; text-align: left; }
  .pr-pod { list-style: none; margin: 6px 0 0; padding: 0; text-align: left; font-size: .92rem; line-height: 1.22; } .pr-pod li { padding: 2.5px 0; } .pr-pod span { font-weight: 700; } .pr-pod b { font-weight: 900; }
  .pr-gumb { display: flex; justify-content: center; align-items: center; gap: 10px; margin-top: 9px; } .pr-kartica > .pr-gumb { position: sticky; bottom: -12px; background: var(--paper); padding: 6px 0 8px; margin-bottom: -10px; } .pr-gumb button { min-height: 44px; font-weight: 900; padding: 6px 12px; } .pr-gumb .velik { font-size: 1.15rem; padding: 6px 20px; }
  .pr-pravila { list-style: none; margin: 0; padding: 0; text-align: left; } .pr-pravila li { display: flex; gap: 10px; padding: 5px 0; line-height: 1.3; font-weight: 700; } .pr-pravila i { font-style: normal; font-size: 1.3rem; line-height: 1.1; flex: none; width: 1.4em; text-align: center; }
  .pr-pod-cas { margin: 4px 0; color: var(--muted); }
  .pr-karte { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
  .pr-karte article { background: #fff; border: 3px solid var(--ink); border-top: 9px solid var(--g1); border-radius: 14px; padding: 9px 12px; text-align: left; } .pr-karte .ne { border-top-color: #a9b1c4; } .pr-karte .dejstvo { margin-bottom: 0; }
  #pr-konec .potni { width: min(900px, 100%); } #pr-uvod .potni { width: min(520px, 100%); }
  /* album žigov: čez cel zaslon, nad potnim listom */
  .skr-kartica .pr-st-zigov { display: block; background: none; border: 0; color: #ffd35c; padding: 8px 0 5px; margin: 0; font-weight: 900; text-align: left; text-decoration: underline; text-underline-offset: 3px; } .pr-zbrani[data-album] { cursor: pointer; }
  .skr-kartica .al-zaprt { margin: 4px 0 0; font-weight: 700; }
  body:has(#pr-album.on) .vrh { display: none; } #pr-album { padding: 10px; } #pr-album .potni { width: min(1120px, 100%); height: 100%; max-height: none; display: flex; flex-direction: column; overflow: hidden; }
  #pr-album .platnica { flex: none; padding: 9px 12px 8px 18px; } #pr-album .platnica svg { width: 38px; height: 38px; } #pr-album .platnica > div { flex: 1; } .al-zapri { width: 46px; height: 46px; flex: none; font-size: 1.25rem; font-weight: 900; color: var(--ink); }
  .al-telo { flex: 1; overflow: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; position: relative; } .al-telo .stran { min-height: 100%; padding-top: 12px; }
  .al-stanje { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 18px; text-align: left; } .al-stanje > b { font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 2.1rem; line-height: 1; white-space: nowrap; }
  .al-crta { flex: 1 1 220px; height: 20px; border: 3px solid var(--ink); border-radius: 99px; background: #fff; overflow: hidden; display: flex; } .al-crta i { width: calc(var(--n) / var(--vseh) * 100%); }
  .al-barve { display: flex; flex-wrap: wrap; gap: 6px; } .al-barve > span { border: 2px solid var(--c); background: var(--b); color: var(--c); border-radius: 99px; padding: 2px 10px; font-weight: 900; font-size: .88rem; white-space: nowrap; }
  .al-napis { margin: 12px 0 0; padding: 12px 16px; background: #fff; border: 3px solid var(--ink); border-radius: 16px; font-weight: 700; line-height: 1.35; } .al-napis .naslov { display: block; font-size: 1.4rem; line-height: 1.1; margin-bottom: 4px; } .al-napis button { margin-top: 10px; font-size: 1.15rem; padding: 7px 20px; }
  .al-napis.poln { background: linear-gradient(135deg, #fff6d6, #ffd35c); box-shadow: var(--hard); } .al-napis.poln .naslov { font-size: 1.8rem; }
  .al-celine { position: sticky; top: 0; z-index: 2; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin: 8px -20px 0; padding: 8px 20px 11px; background: linear-gradient(var(--paper) 86%, transparent); }
  .al-celine button { min-height: 50px; padding: 4px 3px; font-weight: 900; font-size: .92rem; line-height: 1.1; color: var(--ink); } .al-celine small { display: block; margin-top: 2px; font-size: .78rem; font-weight: 800; color: var(--muted); } .al-celine .polna { background: #ffe08a; } .al-celine .polna small { color: #7a5600; }
  .al-celine [aria-pressed="true"] { background: var(--ink); color: #fff; } .al-celine [aria-pressed="true"] small { color: #d8def0; }
  .al-izbira { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; margin: 8px 0 12px; } .al-izbira > div { display: flex; gap: 8px; } .al-izbira button { min-height: 42px; }
  .stran .al-izbira h2 { margin: 0; font-size: 1.6rem; font-weight: 400; color: var(--ink); text-transform: none; letter-spacing: .01em; line-height: 1.1; } .al-izbira h2 small { font-family: 'Nunito', system-ui, sans-serif; font-weight: 900; font-size: 1rem; color: var(--muted); }
  .al-gumba { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 12px; } .pr-novi { display: inline-block; margin: 4px 0; background: var(--gold); border: 2px solid var(--ink); border-radius: 99px; padding: 3px 14px; font-weight: 900; }
  .al-del { margin: 4px 0 18px; } .al-del h3 { display: flex; align-items: baseline; gap: 10px; margin: 0 0 8px; padding-bottom: 3px; border-bottom: 3px dashed var(--line); font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.25rem; text-align: left; } .al-del h3 small { font-family: 'Nunito', system-ui, sans-serif; font-weight: 900; font-size: .88rem; color: var(--muted); } .al-del h3 .vse { color: #a97400; }
  .al-mreza { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(126px, 1fr)); gap: 10px; } .al-mreza li { display: flex; }
  .al-polje { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 9px 5px 10px; border-radius: 14px; font: inherit; color: var(--ink); }
  .al-polje.ima { background: #fff; border: 3px solid var(--c); box-shadow: 2px 3px 0 var(--c); } .al-polje.manjka { background: rgba(255,255,255,.45); border: 3px dashed #c9bd9f; color: var(--muted); }
  .al-slika { height: 50px; display: flex; align-items: center; justify-content: center; } .al-slika img { height: 36px; border: 2px solid var(--ink); border-radius: 4px; } .al-slika svg, .al-obris svg { display: block; height: 50px; width: 88px; } .al-slika path, .al-obris path { fill: #cfc7b3; stroke: #8f8871; stroke-width: 1.2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .al-polje > b { flex: 1; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: .92rem; line-height: 1.1; min-height: 2.2em; }
  .al-prazno { width: 74px; height: 74px; border-radius: 50%; border: 3px dashed #c9bd9f; display: flex; align-items: center; justify-content: center; font-size: .72rem; font-weight: 800; line-height: 1.1; color: var(--muted); }
  #pr-al-karta { padding: 14px; } #pr-al-karta .potni { width: min(460px, 100%); max-height: 100%; padding: 14px 16px 16px; } #pr-al-karta .pr-gumb { position: sticky; bottom: -16px; margin-bottom: -16px; padding: 8px 0 14px; background: var(--paper); flex-wrap: wrap; }
  .al-obris svg { height: 130px; width: 100%; } #pr-al-karta .manjka { text-align: center; } #pr-al-karta .manjka p { margin: 8px 0 0; font-weight: 700; line-height: 1.35; } #pr-al-karta .manjka .naslov { font-size: 1.6rem; }
  @media (max-width: 620px) { #pr-album { padding: 0; } #pr-album .potni { border-width: 0; border-radius: 0; box-shadow: none; } .al-telo .stran { padding: 10px 10px 18px; } .al-celine { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px 7px; margin: 6px -10px 0; padding: 6px 10px 10px; } .al-celine button { min-height: 44px; font-size: .84rem; border-width: 2px; } .al-izbira { justify-content: center; } .al-mreza { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } .al-polje > b { font-size: .82rem; } .al-stanje > b { font-size: 1.8rem; } .al-barve { gap: 4px; flex-wrap: nowrap; } .al-barve > span { font-size: .74rem; padding: 2px 7px; } }
  @media (min-width: 901px) and (max-height: 860px) { .pr-stolpec { gap: 8px; } .pr-seznam li { font-size: .89rem; padding: 2.5px 0; } .pr-pod { font-size: .86rem; margin-top: 4px; } .pr-pod li { padding: 1.5px 0; } .pr-gumb { margin-top: 6px; } .pr-kartica { padding: 7px 12px 9px; } .pr-glava img { height: 27px; } }
  @media (max-width: 900px) {
    .pr-stolpec { left: 8px; right: 8px; width: auto; bottom: 10px; justify-content: space-between; } .pr-kartica.velika { margin-top: auto; }
    .pr-namigi { min-height: 0; max-height: 52%; } .pr-kartica { max-height: 46%; } .pr-kartica.velika { max-height: 78%; }
    .pr-seznam { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18px; } .pr-seznam li + li { border-top: 0; }
    body:has(.pr-stolpec.on .pr-kartica.on) .zoom { display: none; }
  }
  @media (max-width: 620px) {
    .pr-stolpec { top: 58px; } .pr-seznam { display: block; padding: 2px 10px; } .pr-seznam li { font-size: .87rem; padding: 2px 0; line-height: 1.18; } .pr-vrh { padding: 3px 5px 3px 10px; } .pr-vrh b { font-size: 1rem; } #pr-predaj { min-height: 32px; }
    .pr-odziv { margin: 2px 8px 8px; padding: 5px 8px; font-size: .9rem; } .pr-odziv small { font-size: .8rem; }
    .pr-kartica { padding: 6px 10px 8px; } .pr-pod { font-size: .85rem; line-height: 1.18; margin-top: 3px; } .pr-pod li { padding: 1px 0; } .pr-glava img { height: 26px; } .pr-glava .naslov { font-size: 1.2rem; } .pr-gumb { margin-top: 5px; }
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
  <div class="pr-stolpec" id="pr-stolpec">
    <section class="pr-namigi" id="pr-namigi" aria-label="Zvezek z namigi"><div class="pr-vrh"><b id="pr-st"></b><div class="pr-pike" id="pr-pike" aria-hidden="true"></div><button id="pr-predaj"></button></div><ol class="pr-seznam" id="pr-seznam" aria-live="polite"></ol>
      <p class="pr-odziv" id="pr-odziv" role="status"></p></section>
    <section class="pr-kartica" id="pr-kartica" aria-live="polite"></section>
  </div>
  <div class="zaves" id="pr-uvod"><div class="potni"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="pu-vrsta"></small><div class="naslov">Skrivnostna država</div></div></div><div class="stran" id="pu-telo"></div></div></div>
  <div class="zaves" id="pr-konec"><div class="potni"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="pk-vrsta"></small><div class="naslov" id="pk-glava"></div></div></div><div class="stran" id="pk-telo"></div></div></div>
  <div class="zaves" id="pr-album" role="dialog" aria-modal="true" aria-labelledby="al-naslov"><div class="potni"><div class="platnica"><svg aria-hidden="true"><use href="#i-lupa"/></svg><div><small>SKRIVNOSTNA DRŽAVA</small><div class="naslov" id="al-naslov">Album žigov</div></div><button class="al-zapri trd" id="al-zapri" aria-label="Zapri album">✕</button></div><div class="al-telo" id="al-telo"><div class="stran" id="al-stran"></div></div></div></div>
  <div class="zaves" id="pr-al-karta" role="dialog" aria-modal="true" aria-label="Kartica države"><div class="potni" id="al-karta"></div></div>`);
document.querySelector('.vrh .desno').insertAdjacentHTML('beforebegin', '<div class="stanje" id="pr-stanje"><div class="pil trd" title="Toliko točk je zdaj vredna ta država"><span class="pr-ta">Ta država:</span> ⭐ <span id="pr-vredna">100</span></div></div>');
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
function obrisSVG(d, bliznji = false) {
  // oblika države brez oddaljenih delov (Francija brez Gvajane), narisana posebej, da ni popačena kot na zemljevidu sveta
  const deli = [];
  feats.filter(f => f.d === d).forEach(f => (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]).forEach(c => { const p = { type: 'Polygon', coordinates: c }; deli.push({ p, a: d3.geoArea(p) }); }));
  if (!deli.length) return null;
  deli.sort((a, b) => b.a - a.a);
  const doKod = bliznji ? Math.min(.42, Math.max(.13, Math.sqrt(deli[0].a))) : .42;   // v albumu brez Azorov, Kanarskih otokov in Svalbarda, da je majhen obris razločen
  const c0 = d3.geoCentroid(deli[0].p), izb = deli.filter(x => x.a > deli[0].a * .004 && (d3.geoDistance(d3.geoCentroid(x.p), c0) < doKod || bliznji && x.a > deli[0].a * .15 && d3.geoDistance(d3.geoCentroid(x.p), c0) < .7)).map(x => x.p);
  const fc = { type: 'FeatureCollection', features: izb.map(g => ({ type: 'Feature', geometry: g })) };
  const c = d3.geoCentroid(fc), pr = d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).fitExtent([[4, 4], [216, 136]], fc);
  const p = d3.geoPath(pr), [[x0, y0], [x1, y1]] = p.bounds(fc);
  return `<svg viewBox="${x0 - 3} ${y0 - 3} ${x1 - x0 + 6} ${y1 - y0 + 6}" role="img" aria-label="obris države"><path${bliznji && p.area(fc) < .05 * (x1 - x0) * (y1 - y0) ? ' style="stroke-width:5"' : ''} d="${p(fc)}"/></svg>`;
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

/* ============ skrivnostna država: tri države po namigih, točke in žigi (Nino, 27. 12. 2026) ============
   Podatki, namigi, vprašanja, točke in izbor držav dneva so v js/zemljevid-namigi.js.
   Otrok se dotakne države, ki ustreza vsem namigom: če ni prava, dobi nov namig, če ne ustreza, izgubi zadnjega in 15 točk.
   Področji: 'Evropa' (dnevna igra in vaja) in 'svet' (js/zemljevid-namigi-svet.js, prvi namig je celina). Končana igra Cel svet da žige (Nino, 29. 12. 2026),
   za lestvico pa šteje samo dnevna igra.
   Čas se meri potiho in samo loči izenačene na lestvici.
   S.sd = { dni: { 'YYYY-MM-DD': { toc, cas, rez, poslano } }, zigi: { koda: največ točk }, svet: { koda: točke }, zdaj: začeta dnevna igra }
   svet = žigi iz igre Cel svet, ki še niso v računu (sola/supabase_zemljevid_svet_zigi.sql)
   rez = [{ k, ok, n, u: napake, komp, spomin }] (NAMIGI.zapis). Šteje samo prva dnevna igra; vaja ne da žigov in ne šteje. */
S.sd = S.sd || {}; S.sd.dni = S.sd.dni || {}; S.sd.zigi = S.sd.zigi || {}; S.sd.svet = S.sd.svet || {};
const sosedeIgre = new Map(IGRA_DRZAVE.map(({ k }) => { const b = [...(NAMIGI_PODATKI[k] && NAMIGI_PODATKI[k].brez || []), ...(NAMIGI_SVET.brez[k] || '').split(' ')]; return [k, new Set([...(SOSEDE.get(k) || [])].filter(x => !b.includes(x)))]; }));
NAMIGI.nastavi(k => PO_K.get(k), k => sosedeIgre.get(k), IGRA_DRZAVE.map(d => d.k), NAMIGI_SVET);
const ZIGOV = NAMIGI.zaZige();   // 163 držav z žigom
let prim = null;   // { v: 2, dan (null = vaja), obm: 'Evropa' | 'svet', kode, i, odkriti: [namig], videni: [ključ], ugibi (ustrezajo), napake (ne ustrezajo), odziv, ods, t0, rez, stanje: igra | najdena | karta | konec, fit, premaknjen }
let obmPrejPrim = null;
window.PRIM = () => prim;   // js/zemljevid-lupa.js
const danKljuc = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const vceraj = () => { const t = new Date(); t.setDate(t.getDate() - 1); return danKljuc(t); };
const fmtDan = k => { const [, m, d] = k.split('-').map(Number); return `${d}. ${m}.`; };
const tock = n => `${n} ${NAMIGI.sklon(n, 'točka', 'točki', 'točke', 'točk')}`;
const NAJVEC = NAMIGI.NA_DAN * NAMIGI.TOC.najvec;

const prCas = () => prim.ods + (prim.t0 == null ? 0 : performance.now() - prim.t0);
function prUraStoj() { if (prim.t0 != null) { prim.ods = prCas(); prim.t0 = null; } }

/* začeta dnevna igra se shrani po vsaki potezi, da jo otrok lahko nadaljuje */
function prShrani() {
  const p = prim; if (!p || !p.dan || p.stanje === 'konec') return;
  S.sd.zdaj = { v: 2, dan: p.dan, kode: p.kode, i: p.i, odkriti: p.odkriti, videni: p.videni, ugibi: p.ugibi, napake: p.napake, odziv: p.odziv, ods: Math.round(prCas()), rez: p.rez, stanje: p.stanje === 'najdena' ? 'karta' : p.stanje };
  shrani();
}
const prZacet = () => S.sd.zdaj && S.sd.zdaj.v === 2 && S.sd.zdaj.dan === danKljuc() && !S.sd.dni[danKljuc()] ? S.sd.zdaj : null;
const prVsota = rez => rez.reduce((a, r) => a + NAMIGI.tocke(r), 0);

/* žig: poleg barve tudi zvezdice in beseda */
const ZIGI = { zlat: ['★★★', 'zlat', '#a97400', '#fff0b3'], srebrn: ['★★', 'srebrn', '#5f6f80', '#e9eef3'], bronast: ['★', 'bronast', '#98501f', '#f7dcc6'] };
const prZig = t => { const z = NAMIGI.zig(t); if (!z) return ''; const [zv, ime, c, b] = ZIGI[z]; return `<div class="pr-zig" style="--c:${c};--b:${b}" role="img" aria-label="${ime} žig, ${tock(t)}"><i>${zv}</i><b>${t}</b><span>${ime}</span></div>`; };

/* kartica v potnem listu z zbranimi žigi */
function narisiPrimKartico() {
  const r = S.sd.dni[danKljuc()], z = prZacet(), zigi = prZbrani(), odprt = prAlbumOdprt();
  $('pr-karta').innerHTML = `<b>🕵️ Skrivnostna država</b><p>${r ? `Današnja igra je končana: ${tock(r.toc)}. Jutri te čakajo nove države.` : z ? `Današnja igra te čaka. Končano: ${z.rez.length} od ${NAMIGI.NA_DAN}.` : 'Vsak dan tri države v Evropi. Pokaži, kaj veš, in zberi namige!'}</p>`
    + `<button class="trd glavni" data-s="dan">${r ? 'Poglej rezultat' : z ? 'Nadaljuj' : 'Današnja igra'}</button><button class="trd" data-s="svet">🌍 Cel svet</button><button class="trd" data-s="Evropa">Vaja: Evropa</button>`
    + (odprt ? '<button class="trd" data-album id="pr-album-gumb">📖 Album žigov</button>' : '<p class="al-zaprt">📖 Album žigov se odpre, ko končaš začeto državo.</p>')
    + (zigi.length ? `<div class="pr-zbrani"${odprt ? ' data-album' : ''}>${odprt ? `<button class="pr-st-zigov">Žigi: ${zigi.length} od ${ZIGOV.length}</button>` : `<p>Žigi: ${zigi.length} od ${ZIGOV.length}</p>`}<div>${zigi.map(([k, t]) => { const g = ZIGI[NAMIGI.zig(t)], d = PO_K.get(k); return `<span style="--c:${g[2]};--b:${g[3]}" title="${d.sl}: ${g[1]} žig"><img src="${zastava(k)}" alt="${d.sl}, ${g[1]} žig"><i aria-hidden="true">${g[0]}</i></span>`; }).join('')}</div></div>` : '');
}
$('pr-karta').onclick = e => {
  if (e.target.closest('[data-album]')) return prAlbum();
  const b = e.target.closest('[data-s]'); if (!b) return; ton(1, 0, .01, .0001, 'sine'); if (b.dataset.s === 'dan' && S.sd.dni[danKljuc()]) prRezultat(danKljuc()); else prUvod(b.dataset.s);
};

/* album žigov (Nino, 29. 12. 2026): vseh 163 iskanih držav, stran za vsako celino, zbrane in manjkajoče. Rusija je v Evropi, Turčija v Aziji, vsaka samo enkrat.
   Med začeto državo dnevne igre je zaprt: igra najprej izbira države brez žiga, zato bi seznam manjkajočih pomagal pri odgovoru. */
const prZbrani = () => ZIGOV.filter(k => S.sd.zigi[k] > 0).map(k => [k, S.sd.zigi[k]]).sort((a, b) => b[1] - a[1]);
const prAlbumOdprt = () => { const z = prZacet(); return !(z && z.stanje === 'igra'); };
/* boljši rezultat ostane; vrne število novih žigov */
function prDodajZige(rez, svet) {
  let novih = 0;
  rez.forEach(x => { const t = NAMIGI.tocke(x), prej = S.sd.zigi[x.k] || 0; if (!t || !ZIGOV.includes(x.k)) return; if (!prej) novih++; if (t > prej) S.sd.zigi[x.k] = t; if (svet && t > (S.sd.svet[x.k] || 0)) S.sd.svet[x.k] = t; });
  return novih;
}
/* strani albuma: celina → skupine po pokrajinah. Iran in Južni Sudan sta v virih na meji pokrajin, v albumu sta v Zahodni Aziji in Vzhodni Afriki. */
const AL_CELINE = Object.keys(NAMIGI_SVET.celine), AL_VRSTNI = ['S', 'Z', 'SR', 'J', 'JV', 'V'], AL_POKRAJINA = { ir: 'azZ', ss: 'afV' };
const AL_STRANI = Object.fromEntries(AL_CELINE.map(c => {
  const skupine = new Map(); if (c === 'Evropa') AL_VRSTNI.forEach(d => skupine.set(NAMIGI.delIme(NAMIGI_ISKANE.find(k => NAMIGI_PODATKI[k].del === d)), [])); else Object.values(NAMIGI_SVET.pokrajine).forEach(p => skupine.set(p.ime, []));
  ZIGOV.filter(k => NAMIGI.celina(k) === c).forEach(k => { const ime = AL_POKRAJINA[k] ? NAMIGI_SVET.pokrajine[AL_POKRAJINA[k]].ime : NAMIGI.lega(k); if (!skupine.has(ime)) skupine.set(ime, []); skupine.get(ime).push(k); });
  return [c, [...skupine].filter(([, d]) => d.length).map(([ime, d]) => [ime === 'Severna Amerika' ? 'Kanada, Mehika in ZDA' : ime[0].toUpperCase() + ime.slice(1), d.sort((x, y) => PO_K.get(x).sl.localeCompare(PO_K.get(y).sl, 'sl'))])];
}));
const AL_IZBIRE = { vsi: 'Vsi', zbrani: 'Zbrani', manjkajo: 'Manjkajo' }, alObrisi = new Map(), alSlavili = new Set();
const alObris = k => { if (!alObrisi.has(k)) alObrisi.set(k, obrisSVG(PO_K.get(k), true) || ''); return alObrisi.get(k); };
let alIzbira = 'vsi', alCelina = 'Evropa', alPrej = null, alOzadje = null, alOdpiralec = null;
function alPolje(k) {
  const d = PO_K.get(k), t = S.sd.zigi[k], g = t > 0 && ZIGI[NAMIGI.zig(t)];
  return g ? `<li><button class="al-polje ima" data-k="${k}" style="--c:${g[2]}" aria-label="${d.sl}, ${g[1]} žig, ${tock(t)}"><span class="al-slika"><img src="${zastava(k)}" alt=""></span><b>${d.sl}</b>${prZig(t)}</button></li>`
    : `<li><button class="al-polje manjka" data-k="${k}" aria-label="${d.sl}, žig še manjka"><span class="al-slika">${alObris(k)}</span><b>${d.sl}</b><span class="al-prazno">prostor<br>za žig</span></button></li>`;
}
const alGumbDan = () => S.sd.dni[danKljuc()] ? '' : `<button class="velik trd" data-igra="dan">${prZacet() ? 'Nadaljuj' : 'Današnja igra'}</button>`;
const alGumbSvet = () => '<button class="velik trd" data-igra="svet">🌍\u00a0 Cel svet</button>';
function alNapis(n, zlatih, celina, vCelini) {
  const vseh = ZIGOV.length;
  if (!n) return `<div class="al-napis"><b class="naslov">Tvoj album čaka na prvi žig!</b>Za vsako skrivnostno državo, ki jo najdeš, dobiš žig: bronast, srebrn ali zlat. Države iz Evrope te čakajo v današnji igri, države z vsega sveta pa v igri Cel svet.<div class="al-gumba">${alGumbDan()}${alGumbSvet()}</div></div>`;
  if (n === vseh) return `<div class="al-napis poln"><b class="naslov">🏆\u00a0 Album je poln!</b>Vseh ${vseh} držav sveta je v tvojem albumu. ${zlatih === vseh ? 'In vsi žigi so zlati. Bravo!' : 'Nov izziv: naj bodo vsi žigi zlati. Z vsako igro lahko žig še izboljšaš.'}</div>`;
  return vCelini === ZIGOV.filter(k => NAMIGI.celina(k) === celina).length ? `<div class="al-napis poln"><b class="naslov">🏆\u00a0 ${celina} je zbrana!</b>Vseh ${vCelini} držav te celine je v tvojem albumu.</div>` : '';
}
/* nariše album; vrne, kaj je polno ('vse', celina ali null) */
function alNarisi() {
  const zigi = prZbrani(), n = zigi.length, vseh = ZIGOV.length, po = z => zigi.filter(([, t]) => NAMIGI.zig(t) === z).length, ima = k => S.sd.zigi[k] > 0;
  const stej = c => { const d = AL_STRANI[c].flatMap(([, x]) => x); return [d.filter(ima).length, d.length]; }, [cn, cv] = stej(alCelina);
  const st = { vsi: cv, zbrani: cn, manjkajo: cv - cn }, imena = { zlat: 'zlati', srebrn: 'srebrni', bronast: 'bronasti' };
  const deli = AL_STRANI[alCelina].map(([ime, del]) => {
    const vidni = del.filter(k => alIzbira === 'vsi' || (alIzbira === 'zbrani') === ima(k)), z = del.filter(ima).length, sam = AL_STRANI[alCelina].length === 1;
    return vidni.length ? `<section class="al-del">${sam ? '' : `<h3>${ime} <small class="${z === del.length ? 'vse' : ''}">${z === del.length ? '★ ' : ''}${z} od ${del.length}</small></h3>`}<ul class="al-mreza">${vidni.map(alPolje).join('')}</ul></section>` : '';
  }).join('');
  $('al-stran').innerHTML = `<div class="al-stanje"><b>${n} od ${vseh}</b><div class="al-crta" role="img" aria-label="Zbranih žigov: ${n} od ${vseh}">${Object.keys(ZIGI).map((z, i) => `<i style="--n:${po(z)};--vseh:${vseh};background:${['#ffc531', '#a9b6c4', '#c9803f'][i]}"></i>`).join('')}</div>
      <div class="al-barve">${Object.entries(ZIGI).map(([z, g]) => `<span style="--c:${g[2]};--b:${g[3]}"><span aria-hidden="true">${g[0]}</span> ${imena[z]}: ${po(z)}</span>`).join('')}</div></div>
    <div class="al-celine" role="group" aria-label="Celina">${AL_CELINE.map(c => { const [a, b] = stej(c); return `<button class="trd${a === b ? ' polna' : ''}" data-celina="${c}" aria-pressed="${c === alCelina}" aria-label="${c}, ${a} od ${b}">${c}<small>${a === b ? '★ ' : ''}${a} od ${b}</small></button>`; }).join('')}</div>${alNapis(n, po('zlat'), alCelina, cn)}
    <div class="al-izbira" role="group" aria-label="Kateri žigi"><h2 class="naslov">${alCelina} <small>${cn} od ${cv}</small></h2><div>${Object.entries(AL_IZBIRE).map(([i, ime]) => `<button class="chip trd" data-izbira="${i}" aria-pressed="${i === alIzbira}">${ime} (${st[i]})</button>`).join('')}</div></div>`
    + (deli || `<p class="al-napis">${alIzbira === 'zbrani' ? 'Na tej strani še ni žigov. Tu bodo tvoji zbrani.' : 'Tu nič več ne manjka. Vsi žigi so tvoji!'}</p>`);
  return n === vseh ? 'vse' : cn === cv ? alCelina : null;
}
/* konfeti samo enkrat na obisk za vsako polno celino in za poln album */
function alSlavi(polno) { if (!polno || alSlavili.has(polno)) return; alSlavili.add(polno); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) konfeti(); }
function prAlbum(celina = null, odpiralec = 'pr-album-gumb') {
  if (!prAlbumOdprt()) return;
  ton(1, 0, .01, .0001, 'sine'); alIzbira = 'vsi'; if (celina) alCelina = celina; const polno = alNarisi();
  alOzadje = document.querySelector('.zaves.on'); alOdpiralec = odpiralec; if (alOzadje) alOzadje.inert = true;
  $('pr-album').classList.add('on'); $('al-telo').scrollTop = 0; $('al-zapri').focus({ preventScroll: true }); alSlavi(polno);
}
function alZapri() { alKartaZapri(); $('pr-album').classList.remove('on'); if (alOzadje) alOzadje.inert = false; alOzadje = null; const g = $(alOdpiralec); if (g) g.focus({ preventScroll: true }); }
function alKarta(k) {
  const d = PO_K.get(k), t = S.sd.zigi[k], igral = S.sd.dni[danKljuc()], evropska = NAMIGI_ISKANE.includes(k), nazaj = '<button class="tih trd" data-nazaj>Nazaj v album</button>';
  $('al-karta').innerHTML = t > 0 ? prGlava(d, '✓ V tvojem albumu', prZig(t)) + prPodatki(d) + `<p class="dejstvo">💡 ${dejstvo(d)}</p><div class="pr-gumb">${nazaj}</div>`
    : `<div class="manjka"><div class="al-obris">${alObris(k)}</div><b class="naslov">${d.sl}</b><p>Ta žig še manjka. ${evropska ? `Dobiš ga, ko državo najdeš v <b>današnji igri</b> ali v igri <b>Cel svet</b>.${igral ? ' Današnjo igro že imaš za sabo, jutri pridejo nove države.' : ''}` : 'Dobiš ga, ko državo najdeš v igri <b>Cel svet</b>. Igraš jo lahko, kolikorkrat želiš.'}</p></div>
      <div class="pr-gumb">${evropska ? alGumbDan() : ''}${alGumbSvet()}${nazaj}</div>`;
  alPrej = k; $('pr-album').inert = true; $('pr-al-karta').classList.add('on'); $('al-karta').scrollTop = 0; $('al-karta').querySelector('[data-nazaj]').focus({ preventScroll: true });
}
function alKartaZapri() {
  if (!$('pr-al-karta').classList.contains('on')) return false;
  $('pr-al-karta').classList.remove('on'); $('pr-album').inert = false;
  const b = $('al-stran').querySelector(`[data-k="${alPrej}"]`); if (b) b.focus({ preventScroll: true }); return true;
}
const alIgra = vrsta => { alZapri(); ton(1, 0, .01, .0001, 'sine'); prUvod(vrsta); };
$('al-zapri').onclick = alZapri;
$('pr-album').onclick = e => {
  if (e.target === $('pr-album')) return alZapri();
  const k = e.target.closest('[data-k]'), i = e.target.closest('[data-izbira]'), c = e.target.closest('[data-celina]'), g = e.target.closest('[data-igra]');
  if (g) alIgra(g.dataset.igra);
  else if (k) { ton(1, 0, .01, .0001, 'sine'); alKarta(k.dataset.k); }
  else if (c) { alCelina = c.dataset.celina; alIzbira = 'vsi'; const polno = alNarisi(); $('al-telo').scrollTop = 0; $('al-stran').querySelector(`[data-celina="${alCelina}"]`).focus({ preventScroll: true }); alSlavi(polno); }
  else if (i) { alIzbira = i.dataset.izbira; alNarisi(); $('al-stran').querySelector(`[data-izbira="${alIzbira}"]`).focus({ preventScroll: true }); }
};
$('pr-al-karta').onclick = e => { const g = e.target.closest('[data-igra]'); if (g) alIgra(g.dataset.igra); else if (e.target === $('pr-al-karta') || e.target.closest('[data-nazaj]')) alKartaZapri(); };
addEventListener('keydown', e => { if (e.key !== 'Escape' || !$('pr-album').classList.contains('on')) return; e.stopPropagation(); if (!alKartaZapri()) alZapri(); }, true);

/* vrsta igre: 'dan' (Evropa, šteje), 'Evropa' (vaja) ali 'svet' */
const prVrstaIgre = v => v === 'svet' ? 'CEL SVET · ŽIGI ZA ALBUM' : 'VAJA · NE ŠTEJE ZA LESTVICO';
function prUvod(vrsta) {
  const dnevni = vrsta === 'dan', svet = vrsta === 'svet', z = dnevni && prZacet();
  $('zacetek').classList.remove('on'); $('pr-konec').classList.remove('on');
  $('pu-vrsta').textContent = dnevni ? `DANAŠNJA IGRA · ${fmtDan(danKljuc())}` : prVrstaIgre(vrsta);
  $('pu-telo').innerHTML = `<ul class="pr-pravila">${svet ? '<li><i>🌍</i><span>Prvi namig pove <b>celino</b>. Ko najdeš prvo državo na njej, se zemljevid približa.</span></li>' : ''}<li><i>💡</i><span>Preberi namig in se dotakni države, ki <b>ustreza vsem namigom</b>.</span></li>
    <li><i>✅</i><span>Ustreza, a ni prava? Dobiš <b>nov namig</b>, zastonj.</span></li>
    <li><i>❌</i><span>Ne ustreza? Igra ti <b>vzame zadnji namig</b> in ${NAMIGI.TOC.napaka} točk.</span></li>
    <li><i>🕵️</i><span>Tako najdeš <b>3 skrivnostne države</b> ${svet ? 'po vsem svetu' : 'v Evropi'}. Brez napake je vsaka vredna ${NAMIGI.TOC.najvec} točk.</span></li>${svet ? '<li><i>📖</i><span>Na koncu dobiš za vsako najdeno državo <b>žig v album</b>. Igraš lahko, kolikorkrat želiš.</span></li>' : ''}</ul>
    <div class="gumbi"><button class="velik trd" id="pu-zacni">${z ? 'Nadaljuj' : 'Začni'}</button><button class="tih trd" id="pu-meni">Potni list</button></div>${dnevni ? '<div class="t-lest" id="pu-lest"></div>' : ''}`;
  $('pu-zacni').onclick = () => { ton(1, 0, .01, .0001, 'sine'); prZacni(vrsta); };
  $('pu-meni').onclick = () => meni();
  $('pr-uvod').classList.add('on');
  if (dnevni) prLestvica($('pu-lest'));
}

function prZacni(vrsta) {
  const dnevni = vrsta === 'dan', obm = vrsta === 'svet' ? 'svet' : 'Evropa';
  pocistiNovo(); koncajRazisk(); prPocisti(); glasbaUstavi(); igra = null; oblTrajen = false; skrijObl();
  ['zacetek', 'konec', 'stanje', 'napredek', 'vprasanje', 'pr-uvod', 'pr-konec'].forEach(id => $(id).classList.remove('on')); $('k-nazaj').style.display = 'none';
  obmPrejPrim = izbObm; izbObm = obm;   // klik na krogce velja za to področje; meni() vrne izbrano območje
  NAMIGI.obmocje(obm); zoom.scaleExtent([obm === 'svet' ? .4 : 1, 60]);   // ob zvezku je za cel svet manj prostora
  const dan = dnevni ? danKljuc() : null, z = dnevni && prZacet();
  const kode = dan ? NAMIGI.drzaveDneva(dan, ucenec ? ucenec.id : 'gost', Object.keys(S.sd.zigi)) : NAMIGI.izberi(Math.random, Object.keys(S.sd.zigi));
  prim = Object.assign({ v: 2, dan, obm, kode, i: 0, ods: 0, rez: [], stanje: 'igra' }, prNova(), z ? kopija(z) : {}, { t0: null, fit: null });
  if (!prim.odkriti.length) prDodaj();
  gL.selectAll('path').attr('class', f => 'land ' + (!f.d ? 'neigra' : vObmocju(f.d, obm) ? 'igra' : 'off')).style('fill', null);
  gM.selectAll('circle.mark').attr('class', m => 'mark ' + (vObmocju(m.d, obm) ? 'igra' : 'off')).style('fill', null);
  gM.selectAll('circle.hit').style('display', m => vObmocju(m.d, obm) ? null : 'none');
  $('pr-stanje').classList.add('on'); $('pr-stolpec').classList.add('on'); $('nazaj-meni').style.display = '';
  prNamigi(); prKartica(); prFit(); if (prim.stanje === 'igra') prim.t0 = performance.now(); prShrani();
}
const prCilj = () => PO_K.get(prim.kode[prim.i]);
const prNova = () => ({ odkriti: [], videni: [], ugibi: [], napake: [], odziv: null });
/* nov namig; v dnevni igri je pri istih dotikih za vse otroke enak */
function prDodaj(zadnja = null) {
  const p = prim, c = prCilj().k, poskusi = [...p.ugibi, ...p.napake, ...p.rez.map(r => r.k)];
  const h = NAMIGI.naslednji(c, { odkriti: p.odkriti, zadnja, poskusi, videni: p.videni }, p.dan ? NAMIGI.seme([p.dan, c, ...poskusi].join('/')) : Math.random);
  if (h) { p.odkriti.push(h); p.videni.push(NAMIGI.kljuc(h)); } return h;
}

/* barve: ustreza, a ni prava = rumena, napaka = rdeča, najdena zelena, predana temno siva */
function prBarve() {
  if (!prim) return;
  const f = new Map(prim.ugibi.map(k => [k, 'var(--gold)']));
  prim.napake.forEach(k => f.set(k, 'var(--miss)')); prim.rez.forEach(r => f.set(r.k, r.ok ? 'var(--g1)' : '#6f7d9c'));
  gL.selectAll('path').style('fill', x => x.d && f.get(x.d.k) || null); gM.selectAll('circle.mark').style('fill', m => f.get(m.d.k) || null);
}

/* namigi in odziv na zadnji dotik */
function prNamigi(nov) {
  const p = prim, c = prCilj(), o = p.odziv, el = $('pr-odziv');
  $('pr-namigi').hidden = p.stanje !== 'igra' && p.stanje !== 'najdena';
  $('pr-st').textContent = `${p.i + 1}. država`;
  $('pr-pike').innerHTML = p.kode.map((k, i) => { const r = p.rez[i]; return `<i class="${r ? (r.ok ? 'ok' : 'ne') : i === p.i ? 'zdaj' : ''}">${r ? NAMIGI.tocke(r) : i + 1}</i>`; }).join('');
  $('pr-vredna').textContent = NAMIGI.tocke(p.rez[p.i] || NAMIGI.zapis(c.k, true, p.napake.length));
  $('pr-seznam').innerHTML = p.odkriti.map((h, i) => `<li class="${nov && i === p.odkriti.length - 1 ? 'nov' : ''}"><i aria-hidden="true">${NAMIGI.ikona(h)}</i><span>${NAMIGI.besedilo(h, c.k)}</span></li>`).join('');
  el.className = 'pr-odziv'; void el.offsetWidth; if (o) el.classList.add(o.ok ? 'ok' : 'ne');
  el.innerHTML = o ? o.t : `👆 Dotakni se države, ki ustreza ${p.odkriti.length > 1 ? 'vsem namigom' : 'namigu'}.`;
  prPredajGumb(false); prBarve();
  if (nov) { const s = $('pr-seznam'); s.scrollTop = s.scrollHeight; }
}
let prPredajCas = 0;
function prPredajGumb(res) { const b = $('pr-predaj'); clearTimeout(prPredajCas); b.classList.toggle('res', res); b.textContent = res ? 'Res? 0 točk' : '🏳️ Predaj se'; if (res) prPredajCas = setTimeout(() => prPredajGumb(false), 3000); }
$('pr-predaj').onclick = () => { if (!prim || prim.stanje !== 'igra') return; if (!$('pr-predaj').classList.contains('res')) return prPredajGumb(true); prPredaja(); };

/* dotik države: prava → najdena; ustreza vsem namigom → nov namig; ne ustreza → zadnji namig izgine (prvi vedno ostane) */
function prKlik(e, d) {
  const p = prim; if (!d || p.stanje !== 'igra') return;
  const obl = t => pokaziObl(e.clientX, e.clientY, opis(d) + ' · ' + t, 1300);
  if (!vObmocju(d, p.obm)) return obl('ni v Evropi');
  if (p.rez.some(r => r.k === d.k)) return obl('ta je že mimo');
  if (p.ugibi.includes(d.k) || p.napake.includes(d.k)) return obl('to si že poskusil');
  skrijObl();
  const c = prCilj(); if (d === c) return prNajdena();
  const kriv = p.odkriti.find(h => !NAMIGI.ustreza(h, d.k, c.k));
  if (!kriv) {
    p.ugibi.push(d.k); const h = prDodaj(d.k);
    p.odziv = { ok: true, t: `<em>✓ ${d.sl} ustreza, a ni prava.${h ? ' Nov namig!' : ''}</em>${dejstvo(d) ? `<small>💡 ${dejstvo(d)}</small>` : ''}` };
    ton(700, 0, .1, .08, 'sine'); ton(930, .08, .14, .08, 'sine'); prNamigi(!!h);
  } else {
    const prej = NAMIGI.tocke(NAMIGI.zapis(c.k, true, p.napake.length)), vzet = p.odkriti.length > 1; p.napake.push(d.k); if (vzet) p.odkriti.pop();
    const raz = prej - NAMIGI.tocke(NAMIGI.zapis(c.k, true, p.napake.length));
    p.odziv = { ok: false, t: `✕ ${NAMIGI.zakaj(kriv, d.k, c.k)}${vzet ? '<small>Zadnji namig je izginil. Izberi državo, ki ustreza, in dobiš novega.</small>' : ''}` };
    if (raz) { plavajoce(e.clientX, Math.max(90, e.clientY - 20), `−${raz}`, true); bump($('pr-vredna').parentElement); } ZVOK.narobe(); prNamigi();
  }
  if (p.obm === 'svet' && p.ugibi.length === 1 && !kriv) prFit(900);   // prva zadeta država: približaj celino
  else if (!p.premaknjen && innerWidth <= 900) prFit(250); prShrani();
}

/* kartica države; vrstice imajo iste sličice kot namigi */
const prVrsta = (i, ime, t) => `<li><i aria-hidden="true">${i}</i><span>${ime}: <b>${t}</b></span></li>`;
/* zvezdica in žarnica na kartici ne povesta istega (dve skupni besedi) */
const istoDejstvo = (a, b) => { const s = x => new Set((x || '').toLowerCase().match(/[\p{L}\d]{4,}/gu)?.map(w => w.slice(0, 5)) || []), v = s(b); return [...s(a)].filter(w => v.has(w)).length > 1; };
function prPodatki(d) {
  const p = NAMIGI_PODATKI[d.k] || {}, s = [...sosedeIgre.get(d.k)].map(k => PO_K.get(k).sl).sort((a, b) => a.localeCompare(b, 'sl')), kasp = NAMIGI_SVET.kaspijske.split(' ').includes(d.k);
  const reke = NAMIGI.reke(d.k), se = (ikona, ime, v) => v ? prVrsta(ikona, ime, v) : '', c = d.k === 'tr' ? 'Azija' : NAMIGI.celina(d.k), del = NAMIGI.lega(d.k), fora = NAMIGI.fora(d.k);
  const lega = p.del ? NAMIGI.delIme(d.k) + (NAMIGI.vAziji(d.k) ? ' (in Azija)' : '') : c + (del === c ? '' : ', ' + del);
  return '<ul class="pr-pod">' + prVrsta('🏛️', 'Glavno mesto', d.p) + prVrsta('🌍', 'Lega', lega) + prVrsta('🌊', 'Morje', p.morje || (kasp ? 'samo Kaspijsko jezero' : !p.del && NAMIGI.imaMorje(d.k) ? 'ima morje' : 'nima morja')) + prVrsta('🤝', 'Sosede', s.join(', ') || 'nima kopenskih sosed')
    + se('🏞️', reke.length > 1 ? 'Reke' : 'Reka', NAMIGI.nasteti(reke)) + se('🏙️', 'Večje mesto', p.kraj) + (p.znan ? prVrsta('📸', 'Znamenitost', NAMIGI.znan(d.k)) : '') + (p.vrh ? prVrsta('⛰️', 'Najvišji vrh', NAMIGI.vrh(d.k)) : '') + se('👤', 'Od tam je', p.oseba && NAMIGI.oseba(d.k))
    + (fora && !istoDejstvo(fora, dejstvo(d)) ? `<li><i aria-hidden="true">⭐</i><span>${fora}</span></li>` : '') + '</ul>';
}
const prGlava = (d, pod, desno = '') => `<div class="pr-glava"><img src="${zastava(d.k)}" alt=""><div><b class="naslov">${d.sl}</b>${pod ? `<small>${pod}</small>` : ''}</div>${desno}</div>`;
/* iz česa so točke; stari rezultati (do 27. 12. 2026) so imeli še odbitke za namige in kompas */
function prRacun(r) {
  if (!r.ok) return 'Predana država: 0 točk'; const n = r.u; if (r.n > 2 || r.komp || !r.spomin) return `Napačni ugibi: ${n}`;
  return n ? `${n} ${NAMIGI.sklon(n, 'napaka', 'napaki', 'napake', 'napak')}` : 'Brez napake!';
}
function prKartica() {
  const el = $('pr-kartica'), je = prim.stanje === 'karta'; el.classList.toggle('on', je); el.classList.toggle('velika', je);
  if (je) { el.innerHTML = prCelaHtml(); el.scrollTop = 0; }
}
$('pr-kartica').onclick = e => { if (e.target.closest('[data-x="naprej"]') && prim && prim.stanje === 'karta') prNaprej(); };

/* najdena ali predana → cela kartica */
function prKonecDrzave(ok) { const p = prim; prUraStoj(); p.rez.push(NAMIGI.zapis(prCilj().k, ok, p.napake.length)); p.odziv = null; }
function prNajdena() {
  const p = prim, c = prCilj(); prKonecDrzave(true); p.stanje = 'najdena'; p.odziv = { ok: true, t: `<em>🎉 ${c.sl}! To je prava.</em>` }; prShrani();
  prNamigi(); ZVOK.prav(); pasica(c.sl + ' ✓');
  setTimeout(() => { if (prim === p && p.stanje === 'najdena') { p.stanje = 'karta'; prNamigi(); prKartica(); prPokaziDrzavo(); } }, 1100);
}
function prPredaja() {
  const p = prim; prKonecDrzave(false); p.stanje = 'karta'; prShrani(); prNamigi(); prKartica(); ZVOK.izgubil(); prPokaziDrzavo();
}
function prPokaziDrzavo() {
  const c = prCilj(), o = prProstor(), xy = ciljXY(c), k = Math.max(prim.fit.k, Math.min(xy.t.k * .6, prim.fit.k * 2.5)); sel(c.k).forEach(s => s.classed('pulz', true));
  svg.transition().duration(800).call(zoom.transform, d3.zoomIdentity.translate((o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2).scale(k).translate(-xy.c[0], -xy.c[1]));
}
function prCelaHtml() {
  const p = prim, r = p.rez[p.i], d = PO_K.get(r.k), t = NAMIGI.tocke(r);
  return prGlava(d, r.ok ? '✓ Najdena' : '🏳️ To je bila iskana država', prZig(t)) + `<p class="pr-racun">${prRacun(r)}</p>` + prPodatki(d) + `<p class="dejstvo">💡 ${dejstvo(d)}</p>`
    + `<div class="pr-gumb"><button class="velik trd" data-x="naprej">${p.i === p.kode.length - 1 ? 'Na cilj 🏁' : 'Naslednja ✈'}</button></div>`;
}
function prNaprej() {
  const p = prim; gL.selectAll('path').classed('pulz', false); gM.selectAll('circle.mark').classed('pulz', false);
  if (p.i >= p.kode.length - 1) return prKonec();
  Object.assign(p, prNova(), { i: p.i + 1, stanje: 'igra', t0: performance.now() }); prDodaj();
  prNamigi(true); prKartica(); prFit(500); prShrani();
}

/* zemljevid v prostoru ob zvezku; na ozkem zaslonu spodaj ostane prostor za kartico */
function prProstor() {
  const s = $('pr-stolpec').getBoundingClientRect(), n = $('pr-namigi').getBoundingClientRect(), dno = n.height ? n.bottom : s.top;
  return innerWidth > 900 ? { x0: s.right + 10, x1: W - 68, y0: 66, y1: H - 12 } : { x0: 8, x1: W - 8, y0: dno + 6, y1: Math.max(dno + 170, H - (n.height ? 230 : 400)) };
}
function prFit(cas = 650) {
  const svet = prim.obm === 'svet', cel = svet && !prim.ugibi.length && prim.stanje !== 'karta';
  const [[a, b], [c, d]] = obmMeje(!svet ? { ext: [[-23, 35], [41, 70]] } : cel ? { ext: [[-168, -56], [190, 78]] } : obmocje(NAMIGI.celina(prCilj().k)));
  const kZa = o => Math.min(60, Math.max(svet ? .4 : 1, Math.min((o.x1 - o.x0) / (c - a), (o.y1 - o.y0) / (d - b))));
  let o = prProstor();
  if (cel) { const pod = { x0: 8, x1: W - 8, y0: $('pr-namigi').getBoundingClientRect().bottom + 6, y1: H - 8 }; if (kZa(pod) > kZa(o)) o = pod; }   // cel svet je lahko tudi pod namigi, čez vso širino
  const { x0, x1, y0, y1 } = o, k = kZa(o);
  prim.premaknjen = false;
  prim.fit = d3.zoomIdentity.translate((x0 + x1) / 2, (y0 + y1) / 2).scale(k).translate(-(a + c) / 2, -(b + d) / 2);
  svg.transition().duration(cas).call(zoom.transform, prim.fit);
}
zoom.on('zoom.prim', e => { if (prim && e.sourceEvent) prim.premaknjen = true; });   // otrok je sam premaknil ali povečal zemljevid
['z-plus', 'z-minus'].forEach(id => $(id).addEventListener('click', () => { if (prim) prim.premaknjen = true; }));
$('z-fit').onclick = () => prim ? prFit() : fit(obmocje());

/* konec: točke, žigi, lestvica tedna in cele kartice */
function prKonec() {
  const p = prim; prUraStoj(); p.stanje = 'konec';
  const r = { toc: prVsota(p.rez), cas: Math.round(prCas()), rez: p.rez };
  ['pr-stolpec', 'pr-stanje'].forEach(id => $(id).classList.remove('on'));
  if (p.dan) {
    if (!S.sd.dni[p.dan]) { S.sd.dni[p.dan] = r; r.novih = prDodajZige(p.rez); }
    Object.keys(S.sd.dni).sort().slice(0, -14).forEach(k => delete S.sd.dni[k]);   // na napravi zadošča zadnjih 14 dni
    delete S.sd.zdaj; shrani();
  } else if (p.obm === 'svet') { r.novih = prDodajZige(p.rez, true); shrani(); prSvetUskladi(); }
  prPokaziKonec(r, p.dan, p.obm); ZVOK.konec(); if (r.toc >= NAMIGI.NA_DAN * NAMIGI.TOC.zlat) konfeti();
}
function prRezultat(dan) { $('zacetek').classList.remove('on'); prPokaziKonec(S.sd.dni[dan], dan); }
async function prPokaziKonec(r, dan, obm = 'Evropa') {
  const naj = r.rez.filter(x => x.ok).length;
  $('pk-vrsta').textContent = dan ? `DANAŠNJA IGRA · ${fmtDan(dan)}` : prVrstaIgre(obm);
  $('pk-glava').textContent = naj === NAMIGI.NA_DAN ? 'Vse tri najdene!' : naj ? 'Dobro iskanje!' : 'Igra je končana';
  $('pk-telo').innerHTML = `<div class="tk-cas">${r.toc}</div><p class="pr-pod-cas">od ${NAJVEC} možnih točk${dan || obm === 'svet' ? '' : ' · vaja ne da žigov'}</p>${r.novih ? `<p class="pr-novi">📖 ${r.novih} ${NAMIGI.sklon(r.novih, 'nov žig', 'nova žiga', 'novi žigi', 'novih žigov')} v albumu!</p>` : ''}
    <div class="gumbi"><button class="velik trd" id="pk-vaja">${dan ? '🌍 Cel svet' : 'Še enkrat'}</button>${(dan || obm === 'svet') && prAlbumOdprt() ? '<button class="tih trd" id="pk-album">📖 Album žigov</button>' : ''}<button class="tih trd" id="pk-meni">Potni list</button></div>${dan ? '<div class="t-lest" id="pk-lest"></div>' : ''}
    <h2>Te države zdaj poznaš</h2><div class="pr-karte">${r.rez.map(x => { const d = PO_K.get(x.k);
      return `<article class="${x.ok ? 'ok' : 'ne'}">${prGlava(d, x.ok ? '✓ Najdena' : '🏳️ Predana', prZig(NAMIGI.tocke(x)))}<p class="pr-racun">${prRacun(x)}</p>${prPodatki(d)}<p class="dejstvo">💡 ${dejstvo(d)}</p></article>`; }).join('')}</div>`;
  $('pk-vaja').onclick = () => { ton(1, 0, .01, .0001, 'sine'); if (dan) { prUvod('svet'); } else prZacni(obm); }; $('pk-meni').onclick = () => meni();
  if ($('pk-album')) $('pk-album').onclick = () => { const n = r.rez.find(x => x.ok); prAlbum(n ? NAMIGI.celina(n.k) : null, 'pk-album'); };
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
/* žigi igre Cel svet v računu (sola/supabase_zemljevid_svet_zigi.sql). S.sd.svet so še neposlani: ostanejo na napravi, dokler strežnik ne vrne vsaj enakega rezultata.
   Dokler SQL ni zagnan, klic samo ne uspe in se ponovi ob naslednji igri ali obisku; svoj števec neuspehov ima zato, da ne ustavi lestvice dnevne igre. */
let svNeuspeh = 0, svTece = false;
async function prSvetUskladi() {
  if (!ucenec || svTece || Date.now() - svNeuspeh < 60000) return; svTece = true; const poslano = { ...S.sd.svet };
  const o = await rpc('sola_zemljevid_svet_zigi', { p_student: ucenec.id, p_zigi: poslano }); svTece = false;
  if (!o || !o.ok || !o.zigi) { svNeuspeh = Date.now(); return; }
  ZIGOV.forEach(k => { const t = +o.zigi[k] || 0; if (t > (S.sd.zigi[k] || 0)) S.sd.zigi[k] = t; if (S.sd.svet[k] && S.sd.svet[k] <= t) delete S.sd.svet[k]; });
  shrani(); prOsveziZige();
  if (Object.keys(S.sd.svet).some(k => S.sd.svet[k] > (poslano[k] || 0))) prSvetUskladi();   // med pošiljanjem je bila končana še ena igra
}
function prOsveziZige() { if ($('zacetek').classList.contains('on')) narisiPrimKartico(); if ($('pr-album').classList.contains('on')) alNarisi(); }
/* žigi in današnja igra z druge naprave */
async function prNalozi() {
  if (!ucenec) return; const o = await prRpc('moje', { p_student: ucenec.id }); if (!o || typeof o !== 'object') return;
  Object.entries(o.zigi || {}).forEach(([k, t]) => { if (PO_K.has(k) && t > (S.sd.zigi[k] || 0)) S.sd.zigi[k] = t; });
  if (o.danes && Array.isArray(o.danes.rez) && !S.sd.dni[danKljuc()] && !(prim && prim.dan)) { S.sd.dni[danKljuc()] = { toc: o.danes.toc, cas: o.danes.cas, rez: o.danes.rez, poslano: 1 }; delete S.sd.zdaj; }
  shrani(); prOsveziZige();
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
prSvetUskladi();

function prPocisti() {
  ['pr-uvod', 'pr-konec', 'pr-stolpec', 'pr-stanje'].forEach(id => $(id).classList.remove('on'));
  if (!prim) return;
  if (prim.stanje !== 'konec') { prUraStoj(); prShrani(); }
  prim = null; zoom.scaleExtent([1, 60]);
  gL.selectAll('path').style('fill', null).classed('pulz', false); gM.selectAll('circle.mark').style('fill', null).classed('pulz', false);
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
