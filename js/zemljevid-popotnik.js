/* Zemljevid sveta: popotnik (Claudio, 29. 12. 2026). Naloži jo zemljevid-igra.html za js/zemljevid-dirka.js, dokler ni POPOTNIK_ZA_VSE = true, samo za pik5.
   1. Čez meje: nova igra. Od začetne države do cilja potuješ samo po sosednjih državah. Najkrajša pot brez pomoči = tri zvezdice. Vsaka prvič prečkana meja gre v zbirko.
      Danes = ista pot za vse (en izziv na dan, šteje dneve zapored), sicer naključna pot: kratka, srednja ali dolga.
   2. Vozila: vsako odkritje (zelena država v katerem koli načinu, žig skrivnostne države, prečkana meja) šteje eno točko; z njimi se odklepajo vozila,
      ki potujejo po progi na dnu zaslona. Nič se ne kupuje in nič se ne izgubi.
   3. Utrjevanje: v krog prideta največ dve zeleni državi, ki je otrok ni videl vsaj 3 dni. Kdor uganko enkrat zadene, je sicer ne bi nikoli več ponovil.
   Meje so z istega zemljevida in z istimi popravki kot pri Skrivnostni državi (NAMIGI: Francija brez Gvajane, Španija brez Ceute …). */
'use strict';
{
S.cm = S.cm || {}; S.cm.meje = S.cm.meje || {}; S.cm.zv = S.cm.zv || {}; S.cm.dni = S.cm.dni || {}; S.zad = S.zad || {};
const sklon = (n, e, d, t, p) => { const m = n % 100; return m === 1 ? e : m === 2 ? d : m === 3 || m === 4 ? t : p; };
const danes = (z = 0) => { const t = new Date(); t.setDate(t.getDate() + z); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const klikZvok = () => ton(1, 0, .01, .0001, 'sine');

/* ============ meje ============ */
const M = new Map();   // koda → Set sosed
{
  const gs = SVET_TOPO.objects.countries.geometries, ns = topojson.neighbors(gs);
  const brez = k => [...(NAMIGI_PODATKI[k] && NAMIGI_PODATKI[k].brez || []), ...(NAMIGI_SVET.brez[k] || '').split(' ')];
  gs.forEach((x, i) => { const a = drzavaZa(x); if (!a) return; ns[i].forEach(j => { const b = drzavaZa(gs[j]); if (!b || b === a || brez(a.k).includes(b.k) || brez(b.k).includes(a.k)) return; if (!M.has(a.k)) M.set(a.k, new Set()); M.get(a.k).add(b.k); }); });
}
/* meja v resnici obstaja, a je drobna ali čez morje: dotik ne velja za napako, pot pa po njej ne gre */
const posebna = (a, b) => (NAMIGI_SVET.brez[a] || '').split(' ').includes(b) || (NAMIGI_SVET.brez[b] || '').split(' ').includes(a);
const kljucMeje = (a, b) => a < b ? a + b : b + a;
const POD = [
  { id: 'cm-ev', ime: 'Evropa', cel: 'Evropa', ext: [[-11, 35], [42, 70]] },
  { id: 'cm-az', ime: 'Azija', cel: 'Azija', ext: [[30, 2], [135, 58]] },
  { id: 'cm-af', ime: 'Afrika', cel: 'Afrika', ext: [[-20, -35], [52, 37]] },
  { id: 'cm-am', ime: 'Amerika', cel: ['Severna Amerika', 'Južna Amerika'], ext: [[-125, -55], [-35, 58]] },
];
const STOPNJE = [{ i: 1, ime: 'Kratka', od: 2, do: 3, e: '🚲' }, { i: 2, ime: 'Srednja', od: 4, do: 5, e: '🚂' }, { i: 3, ime: 'Dolga', od: 6, do: 9, e: '🚀' }];
const vPod = (d, p) => [].concat(p.cel).some(c => d.c.includes(c)) && M.has(d.k);
POD.forEach(p => { p.k = new Set(IGRA_DRZAVE.filter(d => vPod(d, p)).map(d => d.k)); p.k.forEach(k => PO_K.get(k).c.push(p.id)); });
const vsehMej = new Set(); M.forEach((s, a) => s.forEach(b => { if (POD.some(p => p.k.has(a) && p.k.has(b))) vsehMej.add(kljucMeje(a, b)); }));
const sosedi = (k, p) => [...M.get(k)].filter(x => p.k.has(x));
/* razdalje (število mej) od države z do vseh drugih v področju */
function razdalje(z, p) { const r = new Map([[z, 0]]), v = [z]; while (v.length) { const a = v.shift(); sosedi(a, p).forEach(b => { if (!r.has(b)) { r.set(b, r.get(a) + 1); v.push(b); } }); } return r; }
function najkrajsa(z, c, p) { const r = razdalje(c, p), pot = [z]; while (pot.at(-1) !== c) pot.push(sosedi(pot.at(-1), p).find(x => r.get(x) === r.get(pot.at(-1)) - 1)); return pot; }
/* začetek in cilj: brez držav, ki jih otrok na tem zemljevidu komaj vidi */
const DROBNE = new Set('ad li lu mc sm va mt cy bh qa sg xk me'.split(' '));
function izberiPot(p, st, nak = Math.random) {
  const vse = [...p.k].filter(k => !DROBNE.has(k) && k !== 'ru').sort();
  for (let i = 0; i < 400; i++) {
    const z = st.i === 0 ? 'si' : vse[Math.floor(nak() * vse.length)], r = razdalje(z, p);
    const c = vse.filter(k => k !== z && r.get(k) >= st.od && r.get(k) <= st.do && !(S.cm.zadnja === z + k)); if (c.length) return { z, c: c[Math.floor(nak() * c.length)] };
  }
  return null;
}
const seme = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
/* današnja pot: vedno iz Slovenije, da otrok sčasoma spozna vso okolico; cilj se ponovi šele, ko so bili na vrsti vsi */
const DNEVNI = (() => { const r = razdalje('si', POD[0]), n = seme('cez-meje'), a = [...POD[0].k].filter(k => !DROBNE.has(k) && r.get(k) >= 3).sort(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(n() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
function dnevna(dan = danes()) { return { z: 'si', c: DNEVNI[Math.round(Date.parse(dan + 'T00:00:00Z') / 864e5) % DNEVNI.length] }; }
function dniZapored() { let n = 0, z = S.cm.dni[danes()] ? 0 : -1; while (S.cm.dni[danes(z)]) { n++; z--; } return n; }

/* ============ vozila ============ */
const VOZILA = [[0, '👟', 'Superge'], [15, '🚲', 'Kolo'], [40, '🛶', 'Kanu'], [80, '🚂', 'Vlak'], [130, '🐪', 'Kamela'], [200, '⛵', 'Jadrnica'], [290, '🏎️', 'Dirkalnik'], [400, '🎈', 'Balon'], [540, '🚁', 'Helikopter'], [700, '🛸', 'Leteči krožnik'], [900, '🚀', 'Raketa']];
const OBRNI = '👟🚲🛶🚂🐪🏎️🚁';   // te sličice gledajo v levo, proga pa teče v desno
const odkritij = () => {
  let n = 0; Object.keys(NACINI).forEach(m => { const x = S.st[m] || {}; Object.keys(x).forEach(k => { if (x[k] === 1) n++; }); });
  return n + Object.values(S.sd && S.sd.zigi || {}).filter(t => t > 0).length + Object.keys(S.cm.meje).length;
};
/* najvišje doseženo vozilo ostane, tudi če se zelena država pozneje obarva rumeno */
function vozilo() { const n = odkritij(); let i = 0; VOZILA.forEach((v, j) => { if (n >= v[0]) i = j; }); if (i > (S.cm.voz || 0)) S.cm.voz = i; return Math.max(i, S.cm.voz || 0); }
const izbrano = () => Math.min(S.cm.izbVoz ?? vozilo(), vozilo());
const sl = i => `<span class="voz${OBRNI.includes(VOZILA[i][1]) ? ' obrni' : ''}" aria-hidden="true">${VOZILA[i][1]}</span>`;
const odkBes = n => `${n} ${sklon(n, 'odkritje', 'odkritji', 'odkritja', 'odkritij')}`;
function narisiVozilo() { const i = izbrano(); $('letalo').innerHTML = sl(i); }
let prejVoz = vozilo();
/* po vsakem koncu igre: ali je odklenjeno novo vozilo */
function preveriVozilo() { const i = vozilo(); if (i <= prejVoz) { prejVoz = i; return ''; } prejVoz = i; delete S.cm.izbVoz; shrani(); narisiVozilo(); setTimeout(() => { pasica(`Novo vozilo: ${VOZILA[i][2]}! ${VOZILA[i][1]}`); ZVOK.niz(); }, 1300); return `<span class="rekord">Novo vozilo: ${VOZILA[i][1]} ${VOZILA[i][2]}!</span>`; }
function doNaslednjegaVozila() { const n = odkritij(), i = vozilo(), v = VOZILA[i + 1]; return v ? `${VOZILA[i][1]} ${odkBes(n)} · do vozila ${v[1]} še ${Math.max(0, v[0] - n)}` : `🚀 ${odkBes(n)} · vsa vozila so tvoja!`; }

/* ============ videz ============ */
document.head.insertAdjacentHTML('beforeend', `<style>
  .voz { display: inline-block; font-size: 1.5rem; line-height: 1; } .voz.obrni { transform: scaleX(-1); }
  .letalo:has(.voz) { display: flex; align-items: center; justify-content: center; }
  .garaza { margin-left: auto; flex: 0 1 300px; display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,.13); border: 2px solid rgba(255,255,255,.4); border-radius: 14px; padding: 6px 12px; color: #fff; text-align: left; min-height: 52px; }
  .garaza .voz { font-size: 1.75rem; background: #fff; border-radius: 50%; width: 46px; height: 46px; flex: none; display: flex; align-items: center; justify-content: center; } .garaza em { font-style: normal; background: #fff; border-radius: 50%; padding: 1px 4px; } .garaza > span:last-child { flex: 1; font-size: .86rem; line-height: 1.2; } .garaza b { font-size: 1rem; }
  .garaza .crta { display: block; height: 9px; margin-top: 4px; border-radius: 9px; background: rgba(0,0,0,.35); overflow: hidden; } .garaza .crta i { display: block; height: 100%; background: var(--gold); }
  .vozila { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 10px; margin-top: 12px; }
  .vozila button { padding: 10px 6px; font-weight: 900; line-height: 1.2; } .vozila .voz { font-size: 2.3rem; } .vozila small { display: block; color: var(--muted); font-size: .82rem; } .vozila b { display: block; }
  .vozila button:disabled { opacity: .55; filter: grayscale(1); cursor: default; } .vozila [aria-pressed="true"] { background: var(--gold); }
  .cm-kartica { margin-top: 12px; background: linear-gradient(135deg, #1b7f63, #0f5c63); color: #fff; border: 3px solid var(--ink); border-radius: 16px; box-shadow: var(--hard); padding: 12px 14px; text-align: left; }
  .cm-kartica b.n { display: block; font-family: 'Lilita One', system-ui, sans-serif; font-weight: 400; font-size: 1.35rem; line-height: 1.05; color: #ffd35c; } .cm-kartica p { margin: 4px 0 9px; font-size: .9rem; line-height: 1.25; }
  .cm-kartica button { color: var(--ink); padding: 8px 14px; font-weight: 900; margin: 0 6px 4px 0; } .cm-kartica .glavni { background: var(--gold); }
  .cm-zgoraj { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 6; display: none; width: min(560px, calc(100vw - 330px)); background: var(--paper); border: 3px solid var(--ink); border-radius: 16px; box-shadow: var(--hard); padding: 8px 14px 9px; text-align: center; }
  .cm-zgoraj.on, .cm-spodaj.on { display: block; }
  .cm-smer { display: flex; align-items: center; justify-content: center; gap: 10px; font-family: 'Lilita One', system-ui, sans-serif; font-size: 1.3rem; line-height: 1.1; } .cm-smer img { height: 22px; border: 2px solid var(--ink); border-radius: 4px; vertical-align: -4px; margin-right: 6px; }
  .cm-odziv { margin-top: 5px; font-size: .98rem; line-height: 1.25; font-weight: 800; } .cm-odziv.ne { color: #b3261a; } .cm-odziv.ok { color: #14683f; }
  .cm-spodaj { position: fixed; left: 12px; right: 76px; bottom: 12px; z-index: 6; display: none; } .cm-spodaj > div { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; justify-content: center; }
  .cm-sled { background: var(--paper); border: 3px solid var(--ink); border-radius: 14px; padding: 7px 12px; font-weight: 900; display: flex; flex-wrap: wrap; align-items: center; gap: 3px 6px; max-width: 100%; } .cm-sled img { height: 17px; border: 1.5px solid var(--ink); border-radius: 3px; vertical-align: -3px; margin-right: 4px; } .cm-sled i { font-style: normal; color: var(--muted); }
  .cm-spodaj button { min-height: 46px; padding: 6px 14px; font-weight: 900; background: #fff; }
  .land.cm-pot, .mark.cm-pot { fill: #8fd6b4; } .land.cm-tu, .mark.cm-tu { fill: var(--g1); stroke-width: 2.4; } .land.cm-cilj, .mark.cm-cilj { fill: var(--gold); stroke-width: 2.4; } .land.cm-namig, .mark.cm-namig { fill: #ffe89a; } .land.cm-prava { fill: #9ec5ff; }
  .cm-ime { font-weight: 900; font-size: 13px; text-anchor: middle; paint-order: stroke; stroke: #fff; stroke-width: 4px; stroke-linejoin: round; fill: var(--ink); pointer-events: none; }
  .cm-crta { fill: none; stroke: var(--ink); stroke-width: 3.5; stroke-dasharray: 2 7; stroke-linecap: round; pointer-events: none; }
  .cm-zv { font-size: 2.6rem; letter-spacing: .1em; line-height: 1; } .cm-zv span { filter: grayscale(1); opacity: .35; }
  .cm-pravila { list-style: none; margin: 0 0 6px; padding: 0; text-align: left; } .cm-pravila li { display: flex; gap: 10px; padding: 5px 0; line-height: 1.3; font-weight: 700; } .cm-pravila i { font-style: normal; font-size: 1.3rem; width: 1.4em; text-align: center; flex: none; }
  .cm-izb { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 6px 0 12px; } .cm-izb.tri { grid-template-columns: repeat(3, minmax(0, 1fr)); } .cm-izb button { padding: 9px 4px; font-weight: 900; line-height: 1.15; } .cm-izb small { display: block; color: var(--muted); font-size: .8rem; } .cm-izb [aria-pressed="true"] { background: var(--ink); color: #fff; } .cm-izb [aria-pressed="true"] small { color: #d8def0; }
  body.cez .domov-wrap { display: none; }
  @media (max-width: 900px) { .cm-zgoraj { top: 62px; width: calc(100vw - 20px); } .cm-smer { font-size: 1.1rem; } }
  @media (max-width: 620px) { .platnica { flex-wrap: wrap; } .garaza { flex: 1 1 100%; margin: 4px 0 0; } .cm-izb { grid-template-columns: repeat(2, minmax(0, 1fr)); } .cm-spodaj { left: 8px; right: 62px; bottom: 8px; } .cm-sled { font-size: .86rem; } .cm-spodaj button { padding: 5px 10px; font-size: .92rem; } }
</style>`);

/* ============ potni list: garaža in kartica ============ */
document.querySelector('#zacetek .platnica').insertAdjacentHTML('beforeend', '<button class="garaza" id="garaza" aria-label="Moja vozila"></button>');
$('pr-karta').insertAdjacentHTML('afterend', '<div class="cm-kartica" id="cm-karta"></div>');
document.body.insertAdjacentHTML('beforeend', `
  <div class="cm-zgoraj" id="cm-zgoraj"><div class="cm-smer" id="cm-smer"></div><div class="cm-odziv" id="cm-odziv" role="status"></div></div>
  <div class="cm-spodaj" id="cm-spodaj"><div><div class="cm-sled" id="cm-sled"></div><button class="trd" id="cm-nazaj">↩ Korak nazaj</button><button class="trd" id="cm-namig">💡 Namig</button></div></div>
  <div class="zaves" id="cm-okno"><div class="potni" style="width:min(560px,100%)"><div class="platnica"><svg><use href="#i-globus"/></svg><div><small id="cm-nad"></small><div class="naslov" id="cm-naslov"></div></div></div><div class="stran" id="cm-telo"></div></div></div>`);
function narisiGarazo() {
  const n = odkritij(), i = vozilo(), v = VOZILA[i + 1], od = VOZILA[i][0];
  $('garaza').innerHTML = `${sl(izbrano())}<span><b>${odkBes(n)}</b>${v ? `<br>Do vozila <em>${v[1]}</em> še ${Math.max(0, v[0] - n)}<span class="crta"><i style="width:${Math.max(4, Math.min(100, (n - od) / (v[0] - od) * 100))}%"></i></span>` : '<br>Vsa vozila so tvoja!'}</span>`;
  narisiVozilo();
}
function narisiCmKartico() {
  const d = S.cm.dni[danes()], z = dniZapored(), n = Object.keys(S.cm.meje).length, p = dnevna();
  $('cm-karta').innerHTML = `<b class="n">🧭 Čez meje</b><p>Od Slovenije do cilja potuj samo po sosednjih državah. ${d ? `Današnja pot je končana: ${'⭐'.repeat(d)}` : `Današnji cilj: <b>${PO_K.get(p.c).sl}</b>.`}${z > 1 ? ` 🔥 ${z} ${sklon(z, 'dan', 'dneva', 'dnevi', 'dni')} zapored!` : ''}<br>Prečkane meje: ${n} od ${vsehMej.size}</p>`
    + `${d ? '' : '<button class="trd glavni" data-cm="dan">Današnja pot</button>'}<button class="trd${d ? ' glavni' : ''}" data-cm="izbira">Izberi svojo pot</button>`;
}
$('cm-karta').onclick = e => { const b = e.target.closest('[data-cm]'); if (!b) return; klikZvok(); if (b.dataset.cm === 'dan') uvod(); else izbira(); };
const okno = (nad, naslov, html) => { $('cm-nad').textContent = nad; $('cm-naslov').textContent = naslov; $('cm-telo').innerHTML = html; $('cm-okno').classList.add('on'); $('cm-okno').querySelector('.potni').scrollTop = 0; };
$('garaza').onclick = () => {
  klikZvok(); const n = odkritij(), i = vozilo(), izb = izbrano();
  $('zacetek').classList.remove('on');
  okno('MOJ POTNI LIST', 'Moja vozila', `<p style="margin:0;line-height:1.35;font-weight:700">Zbral/a si <b>${odkBes(n)}</b>. Odkritje je vsaka zelena država, vsak žig skrivnostne države in vsaka prvič prečkana meja. Izbrano vozilo potuje s teboj po progi na dnu zaslona.</p>
    <div class="vozila">${VOZILA.map((v, j) => `<button class="trd" data-v="${j}" aria-pressed="${j === izb}" ${j > i ? 'disabled' : ''}>${sl(j)}<b>${v[2]}</b><small>${j > i ? `🔒 ${odkBes(v[0])}` : j === izb ? 'potuje s teboj' : 'izberi'}</small></button>`).join('')}</div>
    <div class="gumbi"><button class="velik trd" data-meni>Potni list</button></div>`);
  $('cm-telo').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { S.cm.izbVoz = +b.dataset.v; shrani(); klikZvok(); $('garaza').onclick(); } else if (e.target.closest('[data-meni]')) meni(); };
};

/* ============ igra Čez meje ============ */
let cm = null, obmPrej = null;   // cm = { p, st, dan, z, c, min, pot: [kode], napak, namigov, nove: [], konec }
const PRAVILA = `<ul class="cm-pravila"><li><i>👆</i><span>Dotakni se države, ki <b>meji na državo, v kateri si</b>. Tja se premakneš.</span></li><li><i>🏁</i><span>Tako potuješ do cilja. Pot čez morje ni dovoljena.</span></li><li><i>⭐</i><span>Tri zvezdice dobiš za <b>najkrajšo pot</b> brez napake in brez namiga.</span></li></ul>`;
function uvod() {
  const p = dnevna(), prvic = !S.cm.videl;
  if (!prvic) return zacniCm(POD[0], STOPNJE[1], true);
  $('zacetek').classList.remove('on');
  okno('ČEZ MEJE · DANAŠNJA POT', `Slovenija → ${PO_K.get(p.c).sl}`, PRAVILA + '<div class="gumbi"><button class="velik trd" data-z>Začni</button><button class="tih trd" data-meni>Potni list</button></div>');
  $('cm-telo').onclick = e => { if (e.target.closest('[data-z]')) { S.cm.videl = 1; shrani(); klikZvok(); zacniCm(POD[0], STOPNJE[1], true); } else if (e.target.closest('[data-meni]')) meni(); };
}
function izbira() {
  const p = POD.find(x => x.id === S.cm.pod) || POD[0], st = STOPNJE.find(x => x.i === S.cm.stop) || STOPNJE[0]; $('zacetek').classList.remove('on');
  const zb = x => { const v = [...vsehMej].filter(m => x.k.has(m.slice(0, 2)) && x.k.has(m.slice(2))); return `${v.filter(m => S.cm.meje[m]).length} od ${v.length}`; };
  okno('ČEZ MEJE', 'Izberi svojo pot', `${PRAVILA}<h2>Kje potuješ?</h2><div class="cm-izb">${POD.map(x => `<button class="trd" data-p="${x.id}" aria-pressed="${x === p}">${x.ime}<small>meje: ${zb(x)}</small></button>`).join('')}</div>
    <h2>Kako dolga pot?</h2><div class="cm-izb tri">${STOPNJE.map(x => `<button class="trd" data-s="${x.i}" aria-pressed="${x === st}">${x.e} ${x.ime}<small>${x.i === 3 ? '6 ali več mej' : `${x.od} ali ${x.do} ${x.i === 1 ? 'meje' : 'mej'}`}</small></button>`).join('')}</div>
    <div class="gumbi"><button class="velik trd" data-z>Na pot!</button><button class="tih trd" data-meni>Potni list</button></div>`);
  $('cm-telo').onclick = e => { const a = e.target.closest('[data-p]'), b = e.target.closest('[data-s]');
    if (a) { S.cm.pod = a.dataset.p; shrani(); izbira(); } else if (b) { S.cm.stop = +b.dataset.s; shrani(); izbira(); }
    else if (e.target.closest('[data-z]')) { S.cm.videl = 1; shrani(); klikZvok(); zacniCm(p, st, false); } else if (e.target.closest('[data-meni]')) meni(); };
}
function pocistiCm() {
  $('cm-okno').classList.remove('on'); if (!cm) return; cm = null; document.body.classList.remove('cez');
  ['cm-zgoraj', 'cm-spodaj'].forEach(id => $(id).classList.remove('on')); gCm.selectAll('*').remove(); razredi(true);
  const i = OBMOCJA.findIndex(o => o.id === izbObm); if (i >= 0 && izbObm.startsWith('cm-')) OBMOCJA.splice(i, 1);
  if (obmPrej !== null) { izbObm = obmPrej; obmPrej = null; }
}
const gCm = svg.append('g');   // črta poti in imena že obiskanih držav, zunaj povečave
const razredi = pobrisi => ['cm-pot', 'cm-tu', 'cm-cilj', 'cm-namig', 'cm-prava'].forEach(r => { const je = k => !pobrisi && cm && (r === 'cm-tu' ? cm.pot.at(-1) === k : r === 'cm-pot' ? cm.pot.includes(k) : r === 'cm-cilj' ? cm.c === k : r === 'cm-namig' ? !!cm.sij && cm.sij.includes(k) : !!cm.prava && cm.prava.includes(k)); gL.selectAll('path').classed(r, f => !!f.d && je(f.d.k)); gM.selectAll('circle.mark').classed(r, m => je(m.d.k)); });
function zacniCm(p, st, dnevni) {
  const u = dnevni ? dnevna() : izberiPot(p, st); if (!u) return;
  pocistiCm(); $('zacetek').classList.remove('on');
  obmPrej = izbObm; OBMOCJA.push({ id: p.id, barva: '#0f5c63', ime: p.ime, ext: p.ext }); izbObm = p.id;
  S.cm.zadnja = u.z + u.c; shrani();
  cm = { p, st, dan: dnevni ? danes() : null, z: u.z, c: u.c, min: razdalje(u.z, p).get(u.c), pot: [u.z], napak: 0, namigov: 0, nove: [], konec: false, sij: null, prava: null };
  document.body.classList.add('cez'); $('nazaj-meni').style.display = '';
  gL.selectAll('path').attr('class', f => 'land ' + (!f.d ? 'neigra' : p.k.has(f.d.k) ? 'igra' : 'off')); gM.selectAll('circle.mark').attr('class', m => 'mark ' + (p.k.has(m.d.k) ? 'igra' : 'off'));
  gM.selectAll('circle.hit').style('display', m => p.k.has(m.d.k) ? null : 'none');
  $('cm-zgoraj').classList.add('on'); $('cm-spodaj').classList.add('on');
  narisiCm(`Si v državi <b>${PO_K.get(u.z).sl}</b>. Dotakni se sosednje države proti cilju.`); fit(obmocje());
}
const zast = k => `<img src="${zastava(k)}" alt="">`;
function narisiCm(t, vrsta = '') {
  const o = $('cm-odziv'); $('cm-smer').innerHTML = `<span>${zast(cm.z)}${PO_K.get(cm.z).sl}</span> <span>→</span> <span>${zast(cm.c)}${PO_K.get(cm.c).sl}</span>`;
  o.className = 'cm-odziv ' + vrsta; if (t) o.innerHTML = t;
  const n = cm.pot.length - 1; $('cm-sled').innerHTML = `<i>Najkrajša pot: ${cm.min} ${sklon(cm.min, 'meja', 'meji', 'meje', 'mej')} ·</i> prečkane: ${n}`;
  $('cm-nazaj').disabled = n === 0; $('cm-nazaj').style.opacity = n ? '' : .5; razredi(); crtaCm();
}
function crtaCm() {
  gCm.selectAll('*').remove(); if (!cm) return; const t = k => { const s = sidroDrzave(PO_K.get(k), cm.p.id); return T.apply([s.x, s.y]); };
  if (cm.pot.length > 1) gCm.append('path').attr('class', 'cm-crta').attr('d', 'M' + cm.pot.map(t).join('L'));
  const im = new Set([...cm.pot, cm.c, ...(cm.sij || []), ...(cm.prava || [])]); const zas = []; im.forEach(k => { const [x, y] = t(k), ime = PO_K.get(k).sl, w = ime.length * 7.4 / 2;   // imeni sosednjih malih držav se ne smeta prekriti
    const dy = [0, 17, -17, 32, -32].find(o => !zas.some(z => Math.abs(z.x - x) < z.w + w && Math.abs(z.y - y - o) < 15)) ?? 0; zas.push({ x, y: y + dy, w }); gCm.append('text').attr('class', 'cm-ime').attr('x', x).attr('y', y + dy + 4).text(k === cm.c ? '🏁 ' + ime : ime); });
}
zoom.on('zoom.cm', () => { if (cm) crtaCm(); });
const mejita = (a, b) => `${PO_K.get(a).sl} in ${PO_K.get(b).sl} nista sosedi.`;
function klikCm(e, d) {
  if (!d || cm.konec) { if (d) pokaziObl(e.clientX, e.clientY, opis(d), 1300); return; }
  const tu = cm.pot.at(-1), k = d.k; if (k === tu) return narisiCm(`Tu si zdaj: <b>${d.sl}</b>. Izberi sosednjo državo.`);
  if (!cm.p.k.has(k)) return pokaziObl(e.clientX, e.clientY, opis(d) + ' · ni na tej poti', 1300);
  cm.sij = null;
  if (!M.get(tu).has(k)) {
    if (posebna(tu, k)) return narisiCm(`Meja med državama ${PO_K.get(tu).sl} in ${d.sl} je tako kratka, da je na zemljevidu ne vidimo. Izberi drugo pot.`);
    cm.napak++; ZVOK.narobe(); sel(k).forEach(s => { s.classed('blisk', true); setTimeout(() => s.classed('blisk', false), 700); });
    return narisiCm('✕ ' + mejita(tu, k) + ' Poišči državo, ki se dotika tvoje.', 'ne');
  }
  const m = kljucMeje(tu, k), nova = !S.cm.meje[m]; if (nova) { S.cm.meje[m] = 1; cm.nove.push(m); shrani(); plavajoce(e.clientX, e.clientY, 'Nova meja!'); }
  cm.pot.push(k); ZVOK.prav();
  if (k === cm.c) return ciljCm();
  const r = razdalje(cm.c, cm.p), bl = r.get(k), pr = r.get(tu);
  narisiCm(`✓ Zdaj si v državi <b>${d.sl}</b>. ${bl < pr ? 'Bližje cilju si!' : bl === pr ? 'Do cilja je še enako daleč.' : 'Od cilja se oddaljuješ.'}`, bl < pr ? 'ok' : '');
}
$('cm-nazaj').onclick = () => { if (!cm || cm.konec || cm.pot.length < 2) return; klikZvok(); cm.pot.pop(); cm.sij = null; narisiCm(`Vrnil/a si se. Si v državi <b>${PO_K.get(cm.pot.at(-1)).sl}</b>.`); };
$('cm-namig').onclick = () => {
  if (!cm || cm.konec) return; klikZvok(); const tu = cm.pot.at(-1); if (!cm.sij) cm.namigov++;
  cm.sij = sosedi(tu, cm.p); const n = cm.sij.length; narisiCm(`💡 ${PO_K.get(tu).sl}: ${n === 1 ? 'sosednja država je ena' : `rumeno ${n === 2 ? 'sta označeni sosednji državi' : n < 5 ? `so označene ${n} sosednje države` : `je označenih ${n} sosednjih držav`}`}. Katera vodi proti cilju?`);
};
function ciljCm() {
  cm.konec = true; const x = cm, n = x.pot.length - 1, vec = n - x.min + x.napak + x.namigov, zv = vec === 0 ? 3 : vec <= 2 ? 2 : 1;
  if (n > x.min) x.prava = najkrajsa(x.z, x.c, x.p); narisiCm('🏁 Na cilju!', 'ok');
  if (x.dan) { S.cm.dni[x.dan] = Math.max(zv, S.cm.dni[x.dan] || 0); Object.keys(S.cm.dni).sort().slice(0, -60).forEach(k => delete S.cm.dni[k]); }
  const kl = x.p.id.slice(3) + x.st.i; if (!x.dan && zv === 3) S.cm.zv[kl] = (S.cm.zv[kl] || 0) + 1; shrani();
  const vz = preveriVozilo(), z = dniZapored(), kje = PO_K.get(x.c), dej = typeof ZANIMIVOSTI !== 'undefined' && ZANIMIVOSTI[x.c] || '';
  const razlaga = zv === 3 ? 'Najkrajša pot, brez napake in brez namiga!' : [n > x.min ? `${n - x.min} ${sklon(n - x.min, 'meja', 'meji', 'meje', 'mej')} več od najkrajše poti` : 'pot je bila najkrajša', x.napak ? `${x.napak} ${sklon(x.napak, 'napaka', 'napaki', 'napake', 'napak')}` : '', x.namigov ? `${x.namigov} ${sklon(x.namigov, 'namig', 'namiga', 'namigi', 'namigov')}` : ''].filter(Boolean).join(' · ');
  if (window.POPOTNIK_OBLAK) window.POPOTNIK_OBLAK();
  setTimeout(() => {
    if (cm !== x) return; ZVOK.konec(); if (zv === 3) konfeti(); ['cm-zgoraj', 'cm-spodaj'].forEach(id => $(id).classList.remove('on'));
    okno(x.dan ? 'ČEZ MEJE · DANAŠNJA POT' : `ČEZ MEJE · ${x.p.ime.toUpperCase()}`, `Cilj: ${kje.sl}`, `<div class="cm-zv" role="img" aria-label="${zv} od 3 zvezdic">${'⭐'.repeat(zv)}<span>${'⭐'.repeat(3 - zv)}</span></div><p style="margin:8px 0;font-weight:800;line-height:1.35">${razlaga}</p>${vz}
      ${x.nove.length ? `<p class="pr-novi">🧭 ${x.nove.length} ${sklon(x.nove.length, 'nova meja', 'novi meji', 'nove meje', 'novih mej')} v zbirki!</p>` : ''}${x.dan && z > 1 ? `<p style="margin:4px 0;font-weight:900">🔥 Današnjo pot rešuješ že ${z} ${sklon(z, 'dan', 'dneva', 'dnevi', 'dni')} zapored!</p>` : ''}
      <p style="margin:8px 0;line-height:1.5;font-weight:700"><b>Tvoja pot:</b> ${x.pot.map(k => PO_K.get(k).sl).join(' → ')}${x.prava ? `<br><b>Najkrajša pot:</b> ${x.prava.map(k => PO_K.get(k).sl).join(' → ')}` : ''}</p>
      <div class="nasvet">${zast(x.c).replace('alt=""', 'alt="" style="height:26px;border:2px solid var(--ink);border-radius:4px"')}<span><b>Ali veš?</b> ${dej}</span></div><p style="margin:8px 0 0;color:var(--muted);font-weight:800">${doNaslednjegaVozila()}</p>
      <div class="gumbi"><button class="velik trd" data-se>${x.dan ? 'Izberi svojo pot' : 'Nova pot'}</button>${zv < 3 ? '<button class="tih trd" data-znova>Še enkrat ista</button>' : ''}<button class="tih trd" data-meni>Potni list</button></div>`);
    $('cm-telo').onclick = e => { if (e.target.closest('[data-se]')) { klikZvok(); if (x.dan) { pocistiCm(); izbira(); } else zacniCm(x.p, x.st, false); } else if (e.target.closest('[data-znova]')) { klikZvok(); istaPot(x); } else if (e.target.closest('[data-meni]')) meni(); };
  }, x.prava ? 2200 : 900);
}
function istaPot(x) { zacniCm(x.p, x.st, !!x.dan); if (!x.dan) { cm.z = x.z; cm.c = x.c; cm.min = x.min; cm.pot = [x.z]; S.cm.zadnja = x.z + x.c; } narisiCm(`Si v državi <b>${PO_K.get(cm.z).sl}</b>. Poskusi najti krajšo pot brez napake.`); }

/* ============ vezava na igro ============ */
const klikPrej = klik; klik = function (e, d, f) { return cm ? klikCm(e, d) : klikPrej(e, d, f); };
const lebdiPrej = lebdiD; lebdiD = function (e, d) { if (cm) { if (!cm.konec && !cm.pot.includes(d.k)) return skrijObl(); return pokaziObl(e.clientX, e.clientY, opis(d)); } return lebdiPrej(e, d); };
const izbiroPrej = narisiIzbiro; narisiIzbiro = function () { izbiroPrej(); narisiGarazo(); narisiCmKartico(); };
const meniPrej = meni; meni = function () { pocistiCm(); meniPrej(); };
const tmPrej = odpriTekMeni; odpriTekMeni = function () { pocistiCm(); return tmPrej(); };
const razPrej = raziskuj; raziskuj = function (z) { pocistiCm(); razPrej(z); };
const zacPrej = zacni; zacni = function (s) { pocistiCm(); zacPrej(s); };
$('zacetek').querySelector('.pomoc').textContent = 'Raziskuj: dotakneš se države in vidiš njeno ime, brez točk in brez napak. Vsak krog nadaljuje tvojo pot: rdeče in rumene države pridejo spet na vrsto, včasih pa tudi zelena, da je ne pozabiš. Povečaš s kolescem, s prsti ali z gumbom +. Zemljevid premikaš z vlečenjem.';

/* utrjevanje: dan zadnjega pravilnega odgovora; zelena država brez zapisa (iz starega napredka) čaka od danes naprej */
const dneva = () => Math.floor(Date.now() / 864e5);
const pravPrej = pravilno; pravilno = function (e, d) { const n = igra.nacin; (S.zad[n] = S.zad[n] || {})[d.k] = dneva(); return pravPrej(e, d); };
window.UTRDI = (zelene, nac) => { const z = S.zad[nac] = S.zad[nac] || {}, t = dneva(); zelene.forEach(d => { if (!z[d.k]) z[d.k] = t; }); return zelene.filter(d => t - z[d.k] >= 3).sort((a, b) => z[a.k] - z[b.k]).slice(0, 2); };
const konPrej = koncaj; koncaj = function () { konPrej(); const v = preveriVozilo(); let el = $('k-vozilo'); if (!el) { el = document.createElement('div'); el.id = 'k-vozilo'; el.style.cssText = 'margin-top:8px;font-weight:800;color:var(--muted)'; $('k-obvlad').after(el); } el.innerHTML = (v ? v + '<br>' : '') + doNaslednjegaVozila(); };
/* napredek v računu (sola/supabase_zemljevid_popotnik.sql): naprava pošlje svoje, strežnik združi in vrne vse. Brez strežnika igra deluje, napredek ostane na napravi. */
let obTece = false;
window.POPOTNIK_OBLAK = async function () {
  if (!ucenec || obTece) return; obTece = true;
  try {
    const o = await rpc('sola_zemljevid_popotnik', { p_student: ucenec.id, p_stanje: { meje: Object.keys(S.cm.meje), dni: S.cm.dni, vozilo: vozilo() } });
    if (!o || !o.ok) return;
    o.meje.forEach(m => { if (vsehMej.has(m)) S.cm.meje[m] = 1; }); Object.entries(o.dni).forEach(([d, z]) => { S.cm.dni[d] = Math.max(z, S.cm.dni[d] || 0); }); S.cm.voz = Math.max(S.cm.voz || 0, o.vozilo); prejVoz = Math.max(prejVoz, S.cm.voz);
    shrani(); if ($('zacetek').classList.contains('on')) { narisiGarazo(); narisiCmKartico(); }
  } finally { obTece = false; }
};
window.POPOTNIK_OBLAK();
narisiVozilo();
window.POPOTNIK = { M, POD, STOPNJE, razdalje, najkrajsa, izberiPot, dnevna, vsehMej, odkritij, vozilo, VOZILA, cm: () => cm, zacniCm, klikCm, S: () => S };
}
