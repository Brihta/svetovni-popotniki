/* Zemljevid sveta: novosti (Claudio, 27. 12. 2026). Naloži jih zemljevid-igra.html, zaenkrat SAMO za pik5 (NOVO_VIDI).
   Datoteka ovije funkcije iz zemljevid-igra.html (kot vadba.js v Brihta-MAT); brez nje je igra natanko takšna kot prej.
   1. dva nova načina: Obris (oblika države) in Poimenuj (država je označena, otrok izbere ime)
   2. posebne poti: Sosede Slovenije, Evropska unija, Nekdanja Jugoslavija, Sredozemlje, Velikani, Palčki, Ob ekvatorju
   3. smerokaz: po napaki pove smer neba in razdaljo do iskane države
   4. Skrivnostna država: toplo–hladno, ena na dan za vse enaka, in naključne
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
S.skr = S.skr || {};   // skrivnostna država: { 'YYYY-MM-DD': število poskusov }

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
  .smer svg, .sk-puscica { width: 24px; height: 24px; flex: none; color: var(--gold); }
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
  .skr-list { position: fixed; left: 12px; top: 76px; z-index: 5; width: 236px; display: none; background: var(--paper); border: 3px solid var(--ink); border-radius: 14px; box-shadow: var(--hard); padding: 8px 10px; max-height: calc(100vh - 170px); overflow: auto; }
  .skr-list.on { display: block; }
  .skr-list h3 { margin: 0 0 4px; font-size: .78rem; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); }
  .skr-list ol { list-style: none; margin: 0; padding: 0; }
  .skr-list li { display: flex; align-items: center; gap: 7px; padding: 4px 0; font-size: .92rem; line-height: 1.1; border-top: 1px dashed var(--line); }
  .skr-list li:first-child { border-top: 0; }
  .skr-list li.zadnji { background: #fff1b8; border-radius: 7px; }
  .skr-list li i { width: 15px; height: 15px; border-radius: 4px; border: 2px solid var(--ink); flex: none; }
  .skr-list li span { flex: 1; } .skr-list li small { white-space: nowrap; font-variant-numeric: tabular-nums; }
  .skr-list svg { width: 17px; height: 17px; flex: none; color: var(--ink); }
  .skr-dno { position: fixed; left: 0; right: 0; bottom: 16px; z-index: 6; display: none; justify-content: center; gap: 10px; flex-wrap: wrap; padding: 0 70px; pointer-events: none; }
  .skr-dno.on { display: flex; } .skr-dno button { pointer-events: auto; padding: 9px 18px; font-weight: 900; }
  .skr-dno button:disabled { opacity: .55; cursor: default; }
  .skr-konec img { height: 92px; border: 3px solid var(--ink); border-radius: 8px; display: block; margin: 4px auto 8px; }
  .skr-konec .naslov { font-size: clamp(1.9rem, 6vw, 2.7rem); line-height: 1.05; }
  .skr-konec p { margin: 6px 0; }
  #skr-konec { background: transparent; justify-content: flex-start; align-items: flex-start; pointer-events: none; padding-top: 70px; } #skr-konec .potni { pointer-events: auto; }
  @media (min-width: 901px) and (max-width: 1120px) { body:not(.tekma) .vozovnica { top: 66px; } }   /* ležeči iPad: napis pod gumbi */
  @media (max-width: 900px) { .skr-list { top: auto; bottom: 74px; max-height: 32vh; width: 210px; } }
  @media (max-width: 620px) {
    .nacini { grid-template-columns: repeat(2, minmax(0, 1fr)); } .zigi { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .izbire { padding: 0 10px; bottom: 64px; } .izbire button { font-size: 1rem; } .izbire > div { flex: 1; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .skr-list { left: 10px; right: 70px; width: auto; bottom: 126px; max-height: 24vh; } .smer { font-size: .9rem; }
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
  d.insertAdjacentHTML('afterbegin', '<div class="skr-kartica" id="skr-kartica"></div>');
  d.insertAdjacentHTML('beforeend', '<div class="zbirka" id="zbirka"></div>');
  dvoje.append(l, d); stran.append(dvoje);
}
document.body.insertAdjacentHTML('beforeend', `
  <div class="izbire" id="izbire"><div></div></div>
  <div class="skr-list" id="skr-list"><h3>Najbližje najprej</h3><ol></ol></div>
  <div class="skr-dno" id="skr-dno"><button class="trd" id="skr-namig">💡 Namig</button><button class="trd" id="skr-vdaj">Pokaži državo</button></div>
  <div class="zaves" id="skr-konec"><div class="potni" style="width:min(420px,100%)"><div class="platnica"><svg><use href="#i-lupa"/></svg><div><small id="sk-vrsta">SKRIVNOSTNA DRŽAVA</small><div class="naslov" id="sk-glava">Najdeno!</div></div></div>
    <div class="stran skr-konec" id="sk-telo"></div></div></div>`);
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
const vPoskusih = n => 'v ' + n + (n % 100 === 1 ? ' poskusu' : ' poskusih');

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
  if (skr) return skrKlik(e, d);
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
  narisiZbirko(); narisiSkrKartico();
};
function narisiZbirko() {
  let vseh = 0; OBMOCJA.forEach(o => VSI_NACINI.forEach(n => { const c = stej(o.id, n); if (c.z === c.n) vseh++; }));
  $('zbirka').innerHTML = `<h2>Moji žigi: ${obmocje().ime} · vseh skupaj ${vseh} od ${OBMOCJA.length * VSI_NACINI.length}</h2><div>` + VSI_NACINI.map(n => {
    const c = stej(izbObm, n), p = Math.floor(c.z / c.n * 100);
    return `<div class="zk${p === 100 ? ' polno' : ''}" style="--p:${p}"><i>${p === 100 ? '★' : p + ' %'}</i>${NACINI[n]}</div>`; }).join('') + '</div>';
}

/* ============ skrivnostna država ============ */
let skr = null;   // { cilj, dan (ali null), ugibi: [{d, km, k}], namigov, konec }
let obmPrejSkr = null;
const danKljuc = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
// dovolj velike države (nad ~10.000 km²), da jih otrok vidi brez povečave; površina po obliki, zato je izbor na vseh napravah enak
let KAND = null;
function kandidati() {
  if (KAND) return KAND;
  const a = new Map(); feats.forEach(f => { if (f.d) a.set(f.d.k, (a.get(f.d.k) || 0) + d3.geoArea(f.geometry)); });
  return KAND = IGRA_DRZAVE.filter(d => (a.get(d.k) || 0) * 6371 * 6371 > 10000).sort((x, y) => x.k < y.k ? -1 : 1);
}
function drzavaDneva(kljuc) {
  // vsak dan druga; v enem krogu (toliko dni, kolikor je držav) se nobena ne ponovi, za vse otroke je enaka
  const [y, m, d] = kljuc.split('-').map(Number), dan = Math.floor(Date.UTC(y, m - 1, d) / 864e5), v = kandidati().slice();
  let s = Math.floor(dan / v.length) * 7919 + 17;
  const nak = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(nak() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return v[dan % v.length];
}
function nizDni() { let n = 0; const t = new Date(); if (!S.skr[danKljuc(t)]) t.setDate(t.getDate() - 1); while (S.skr[danKljuc(t)] > 0) { n++; t.setDate(t.getDate() - 1); } return n; }
function narisiSkrKartico() {
  const r = S.skr[danKljuc()], niz = nizDni();
  $('skr-kartica').innerHTML = `<b>🕵️ Skrivnostna država dneva</b><p>${r > 0 ? `Danes najdena ${vPoskusih(r)}.` : r === -1 ? 'Današnja je že razkrita. Jutri čaka nova.' : 'Klikaj države. Zemljevid ti pove, ali je toplo ali hladno.'}${niz > 1 ? ` Niz: ${niz} dni 🔥` : ''}</p>`
    + (r ? '' : '<button class="trd glavni" data-s="dan">Začni iskanje</button>') + `<button class="trd${r ? ' glavni' : ''}" data-s="nak">Naključna država</button>`;
}
$('skr-kartica').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { ton(1, 0, .01, .0001, 'sine'); skrZacni(b.dataset.s === 'dan'); } };
const LESTV = [[800, '#c81e1e', 'Vroče!'], [1800, '#f0562e', 'Zelo toplo'], [3200, '#ff9a3c', 'Toplo'], [5000, '#ffd45c', 'Mlačno'], [8000, '#a9d5ee', 'Hladno'], [1e9, '#5b8fd9', 'Ledeno']];
const toplota = u => meji(u.d, skr.cilj) ? LESTV[0] : LESTV.find(l => u.km <= l[0]);
function skrZacni(dnevna) {
  pocistiNovo(); koncajRazisk(); glasbaUstavi(); igra = null; oblTrajen = false; skrijObl();
  ['zacetek', 'konec', 'stanje', 'napredek', 'skr-konec'].forEach(id => $(id).classList.remove('on')); $('k-nazaj').style.display = 'none';
  if (obmPrejSkr === null) obmPrejSkr = izbObm;
  izbObm = 'svet';   // klik na krogce velja za ves svet; meni() vrne izbrano območje
  const dan = dnevna ? danKljuc() : null, v = kandidati();
  skr = { cilj: dan ? drzavaDneva(dan) : v[Math.random() * v.length | 0], dan, ugibi: [], namigov: 0, konec: false };
  gL.selectAll('path').attr('class', f => 'land ' + (f.d ? 'igra' : 'neigra')).style('fill', null);
  gM.selectAll('circle.mark').attr('class', 'mark igra').style('fill', null); gM.selectAll('circle.hit').style('display', null);
  $('vprasanje').classList.add('on'); $('zig').className = 'zig'; $('vprasanje').classList.remove('narobe');
  $('v-nap').textContent = dan ? 'Skrivnostna država dneva' : 'Skrivnostna država'; $('v-cilj').textContent = 'Klikni katero koli državo';
  $('nazaj-meni').style.display = ''; $('skr-dno').classList.add('on'); $('skr-list').classList.remove('on'); skrGumbi();
  fit(obmocje('svet'));
}
function skrGumbi() {
  const n = skr.ugibi.length, meje = [4, 7, 10][skr.namigov];
  $('skr-namig').disabled = meje === undefined || n < meje;
  $('skr-namig').textContent = meje === undefined ? '💡 Ni več namigov' : n < meje ? `💡 Namig po ${meje}. poskusu` : '💡 Namig';
  $('skr-vdaj').style.display = n >= 6 ? '' : 'none';
}
$('skr-namig').onclick = () => {
  const c = skr.cilj, t = [`Celina: ${celina(c)}.`, `Ime se začne na ${c.sl[0]} in ima ${c.sl.replace(/ /g, '').length} črk.`, `Glavno mesto je ${c.p}.`][skr.namigov++];
  skr.namigBes = (skr.namigBes ? skr.namigBes + ' ' : '') + t; skrSmer(); skrGumbi();
};
function skrSmer() {
  const u = skr.ugibi[skr.ugibi.length - 1], el = $('smer'); let h = '';
  if (u) h = puscica(u.k) + `<span>${meji(u.d, skr.cilj) ? `Sosednja država! Pojdi proti <b>${stran8(u.k)}</b>.` : `Pojdi proti <b>${stran8(u.k)}</b>, še okoli ${fmtKm(u.km)}.`}`;
  el.innerHTML = h + (skr.namigBes ? `<br>💡 ${skr.namigBes}` : '') + (u ? '</span>' : ''); el.classList.toggle('on', !!(u || skr.namigBes));
}
function skrKlik(e, d) {
  if (!d) return;
  if (skr.konec) return pokaziObl(e.clientX, e.clientY, opis(d) + ` · ${d.p}`, 1800);
  if (skr.ugibi.some(u => u.d === d)) return pokaziObl(e.clientX, e.clientY, opis(d) + ' · že poskušeno', 1200);
  if (d === skr.cilj) return skrKonec(true);
  const u = { d, km: kmMed(d, skr.cilj), k: kot(d, skr.cilj) }; skr.ugibi.push(u);
  const [, barva, bes] = toplota(u);
  sel(d.k).forEach(s => s.style('fill', barva));
  const i = LESTV.findIndex(l => l[1] === barva); ton(300 + (5 - i) * 90, 0, .16, .11, 'sine');
  $('v-cilj').innerHTML = `${bes}`; $('v-nap').textContent = `${d.sl} · poskus ${skr.ugibi.length}`;
  const v = skr.ugibi.slice().sort((a, b) => a.km - b.km);
  $('skr-list').classList.add('on');
  $('skr-list').querySelector('ol').innerHTML = v.map(x => `<li class="${x === u ? 'zadnji' : ''}"><i style="background:${toplota(x)[1]}"></i><span>${x.d.sl}</span><small>${meji(x.d, skr.cilj) ? 'soseda' : fmtKm(x.km)}</small>${puscica(x.k)}</li>`).join('');
  skrSmer(); skrGumbi();
}
function skrKonec(najdena) {
  const c = skr.cilj, n = skr.ugibi.length + 1; skr.konec = true;
  sel(c.k).forEach(s => s.style('fill', najdena ? 'var(--g1)' : 'var(--miss)').classed('pulz', true));
  if (skr.dan && !S.skr[skr.dan]) { S.skr[skr.dan] = najdena ? n : -1; shrani(); oblakShrani(); }
  ['vprasanje', 'skr-dno', 'smer'].forEach(id => $(id).classList.remove('on'));
  const niz = skr.dan ? nizDni() : 0;
  $('sk-vrsta').textContent = skr.dan ? 'SKRIVNOSTNA DRŽAVA DNEVA' : 'SKRIVNOSTNA DRŽAVA';
  $('sk-glava').textContent = najdena ? (n <= 3 ? 'Neverjetno!' : n <= 7 ? 'Odlično!' : 'Najdeno!') : 'To je bila …';
  $('sk-telo').innerHTML = `<img src="${zastava(c.k)}" alt="zastava"><div class="naslov">${c.sl}</div><p>Glavno mesto: <b>${c.p}</b> · ${celina(c)}</p>`
    + (najdena ? `<span class="rekord">Najdena ${vPoskusih(n)}${niz > 1 ? ` · niz ${niz} dni 🔥` : ''}</span>` : '<p>Nič hudega. Zdaj jo poznaš!</p>')
    + `<div class="nasvet"><span class="lupa">💡</span><span>${dejstvo(c)}</span></div><div class="gumbi"><button class="velik trd" id="sk-nak">Nova država</button><button class="tih trd" id="sk-meni">Potni list</button></div>`;
  $('sk-nak').onclick = () => skrZacni(false); $('sk-meni').onclick = () => meni();
  const xy = ciljXY(c); svg.transition().duration(900).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.min(xy.t.k, 6)).translate(-xy.c[0], -xy.c[1]));
  setTimeout(() => { if (skr && skr.konec) { $('skr-konec').classList.add('on'); if (najdena) { ZVOK.konec(); konfeti(); } else ZVOK.izgubil(); } }, 1000);
}
$('skr-vdaj').onclick = () => { const b = $('skr-vdaj'); if (b.dataset.res) { delete b.dataset.res; b.textContent = 'Pokaži državo'; return skrKonec(false); } b.dataset.res = 1; b.textContent = 'Res pokažem?'; setTimeout(() => { delete b.dataset.res; b.textContent = 'Pokaži državo'; }, 2500); };
function skrPocisti() {
  if (!skr) return; skr = null;
  ['skr-list', 'skr-dno', 'skr-konec', 'vprasanje', 'smer'].forEach(id => $(id).classList.remove('on'));
  gL.selectAll('path').style('fill', null).classed('pulz', false); gM.selectAll('circle.mark').style('fill', null).classed('pulz', false);
  if (obmPrejSkr !== null) { izbObm = obmPrejSkr; obmPrejSkr = null; }
}

/* izhodi iz načinov: gumbi so bili vezani na stare funkcije, zato jih vežemo znova */
const meniPrej = meni, tekMeniPrej = odpriTekMeni, raziskujPrej = raziskuj, zacniPrej = zacni;
meni = function () { pocistiNovo(); skrPocisti(); meniPrej(); };
odpriTekMeni = function () { pocistiNovo(); skrPocisti(); return tekMeniPrej(); };
raziskuj = function (z) { pocistiNovo(); skrPocisti(); raziskujPrej(z); };
zacni = function (s) { pocistiNovo(); skrPocisti(); zacniPrej(s); priblizaj(); };   // zacni na koncu pokaže celo območje, zato še enkrat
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
    fit(obmocje(obm), 0); priblizaj();
  });
}, 250); });

// za preizkuse
window.ZEMLJEVID_NOVO = { drzavaDneva, kandidati, kot, stran8, kmMed, meji, skr: () => skr, izbireZa, razlika };
}
