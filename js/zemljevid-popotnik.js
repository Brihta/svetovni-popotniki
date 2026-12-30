/* Zemljevid sveta: popotnik (Claudio, 29. 12. 2026). Naloži jo zemljevid-igra.html za js/zemljevid-dirka.js, dokler ni POPOTNIK_ZA_VSE = true, samo za pik5.
   1. Čez meje (predelano 30. 12. 2026, Nino: »make it so students need to really think«): uganka z načrtovanjem. Otrok vnaprej načrta celo pot po sosednjih državah,
      ki mora držati vsa pravila (prepovedi, postanki z namigi, število mej). Igra med načrtovanjem ne pove, ali je prav; trije poskusi, tri vprašanja o državah.
      Uganke ustvari in preverja js/zemljevid-uganke.js (preizkus: node preveri-uganke.js). Današnja uganka je ista za vse, ob koncu tedna mojstrska.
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
const STOPNJE = UGANKE.STOPNJE;
const vPod = (d, p) => [].concat(p.cel).some(c => d.c.includes(c)) && M.has(d.k);
POD.forEach(p => { p.k = new Set(IGRA_DRZAVE.filter(d => vPod(d, p)).map(d => d.k)); p.k.forEach(k => PO_K.get(k).c.push(p.id)); });
const vsehMej = new Set(); M.forEach((s, a) => s.forEach(b => { if (POD.some(p => p.k.has(a) && p.k.has(b))) vsehMej.add(kljucMeje(a, b)); }));
const seme = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
/* današnja uganka: ista za vse, Evropa; od ponedeljka do petka težka, v soboto in nedeljo mojstrska */
const dnevne = new Map();
function dnevna(dan = danes()) { if (!dnevne.has(dan)) { const v = new Date(dan + 'T12:00:00Z').getUTCDay(), st = STOPNJE[v === 0 || v === 6 ? 2 : 1]; let u = null; for (let i = 0; i < 9 && !u; i++) u = UGANKE.ustvari(POD[0], st, M, seme(`uganka ${dan} ${i}`)); dnevne.set(dan, u); } return dnevne.get(dan); }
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
  .cm-zgoraj { width: min(640px, calc(100vw - 330px)); text-align: left; } .cm-smer { justify-content: flex-start; flex-wrap: wrap; gap: 2px 10px; } .cm-smer .skrit { font-family: Nunito, system-ui, sans-serif; font-size: 1.02rem; line-height: 1.25; font-weight: 700; } .cm-smer .skrit b { font-weight: 900; }
  .cm-prav { list-style: none; margin: 6px 0 0; padding: 0; } .cm-prav li { display: flex; gap: 8px; padding: 3px 0; line-height: 1.25; font-weight: 600; font-size: .96rem; } .cm-prav i { font-style: normal; flex: none; width: 1.5em; text-align: center; } .cm-prav b { font-weight: 900; } .cm-prav .ne { color: #b3261a; } .cm-prav .ok { color: #14683f; }
  .cm-odziv { border-top: 2px dashed rgba(24,33,59,.25); padding-top: 5px; } .cm-odziv ul { margin: 2px 0 0; padding-left: 1.2em; } .cm-odziv img { height: 20px; border: 1.5px solid var(--ink); border-radius: 3px; vertical-align: -4px; margin-right: 5px; }
  .cm-spodaj .glavni { background: var(--g1); color: #fff; } .cm-spodaj [aria-pressed="true"] { background: var(--ink); color: #fff; } .cm-spodaj button:disabled { opacity: .5; }
  .land.cm-krive, .mark.cm-krive { fill: #ff8f7a; stroke-width: 2.4; } .cm-vozi { font-size: 30px; text-anchor: middle; pointer-events: none; }
  .cm-razlaga { text-align: left; line-height: 1.4; font-weight: 600; margin: 8px 0; } .cm-razlaga p { margin: 6px 0; } .cm-razlaga b { font-weight: 900; }
  body.cez .domov-wrap, body.cez .napredek { display: none; }
  @media (max-width: 900px) { .cm-zgoraj { top: 62px; width: calc(100vw - 20px); } .cm-smer { font-size: 1.1rem; } }
  @media (max-width: 620px) { .platnica { flex-wrap: wrap; } .garaza { flex: 1 1 100%; margin: 4px 0 0; } .cm-izb { grid-template-columns: repeat(2, minmax(0, 1fr)); } .cm-zgoraj { padding: 6px 10px; } .cm-prav li { font-size: .86rem; padding: 1px 0; } .cm-odziv { font-size: .88rem; } .cm-spodaj { left: 8px; right: 62px; bottom: 8px; } .cm-sled { font-size: .86rem; } .cm-spodaj button { padding: 5px 10px; font-size: .92rem; } }
</style>`);

/* ============ potni list: garaža in kartica ============ */
document.querySelector('#zacetek .platnica').insertAdjacentHTML('beforeend', '<button class="garaza" id="garaza" aria-label="Moja vozila"></button>');
$('pr-karta').insertAdjacentHTML('afterend', '<div class="cm-kartica" id="cm-karta"></div>');
document.body.insertAdjacentHTML('beforeend', `
  <div class="cm-zgoraj" id="cm-zgoraj"><div class="cm-smer" id="cm-smer"></div><ul class="cm-prav" id="cm-pravila"></ul><div class="cm-odziv" id="cm-odziv" role="status"></div></div>
  <div class="cm-spodaj" id="cm-spodaj"><div><div class="cm-sled" id="cm-sled"></div><button class="trd" id="cm-nazaj">↩ Nazaj</button><button class="trd" id="cm-vpr" aria-pressed="false"></button><button class="trd glavni" id="cm-pojdi">Odpotuj!</button></div></div>
  <div class="zaves" id="cm-okno"><div class="potni" style="width:min(560px,100%)"><div class="platnica"><svg><use href="#i-globus"/></svg><div><small id="cm-nad"></small><div class="naslov" id="cm-naslov"></div></div></div><div class="stran" id="cm-telo"></div></div></div>`);
function narisiGarazo() {
  const n = odkritij(), i = vozilo(), v = VOZILA[i + 1], od = VOZILA[i][0];
  $('garaza').innerHTML = `${sl(izbrano())}<span><b>${odkBes(n)}</b>${v ? `<br>Do vozila <em>${v[1]}</em> še ${Math.max(0, v[0] - n)}<span class="crta"><i style="width:${Math.max(4, Math.min(100, (n - od) / (v[0] - od) * 100))}%"></i></span>` : '<br>Vsa vozila so tvoja!'}</span>`;
  narisiVozilo();
}
function narisiCmKartico() {
  const t = danes(), d = S.cm.dni[t], z = dniZapored(), n = Object.keys(S.cm.meje).length, kon = d || S.cm.dan && S.cm.dan.d === t && S.cm.dan.konec;
  $('cm-karta').innerHTML = `<b class="n">🧭 Čez meje</b><p>Uganka za bistre glave: načrtuj pot, ki drži vsa pravila. ${d ? `Današnja uganka je rešena: ${'⭐'.repeat(d)}` : kon ? 'Današnje uganke ti ni uspelo rešiti. Jutri te čaka nova.' : ''}${z > 1 ? ` 🔥 ${z} ${sklon(z, 'dan', 'dneva', 'dnevi', 'dni')} zapored!` : ''}<br>Prečkane meje: ${n} od ${vsehMej.size}</p>`
    + `${kon ? '' : '<button class="trd glavni" data-cm="dan">Današnja uganka</button>'}<button class="trd${kon ? ' glavni' : ''}" data-cm="izbira">Izberi uganko</button>`;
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
let cm = null, obmPrej = null;   // cm = { p, st, dan, u: uganka, pot: [kode], poskus: porabljeni, vpr: preostala vprašanja, sprasuje, znane: Set, krive: [], izid, nove, konec, kje }
const POSKUSOV = 3, VPRASANJ = 3, ime = k => PO_K.get(k).sl, mejB = n => `${n} ${sklon(n, 'meja', 'meji', 'meje', 'mej')}`, mejT = n => `${n} ${sklon(n, 'mejo', 'meji', 'meje', 'mej')}`;
const PRAVILA = `<ul class="cm-pravila"><li><i>🗺️</i><span>Najprej preberi <b>vsa pravila</b>. Nato na zemljevidu načrtaj celo pot od začetka do cilja, vedno po sosednjih državah.</span></li><li><i>🤫</i><span>Igra ti med načrtovanjem <b>ne pove</b>, ali je prav. Najkrajša pot je vedno past!</span></li><li><i>🧳</i><span>Ko je načrt gotov, pritisni <b>Odpotuj!</b> Imaš 3 poskuse: prvi prinese ⭐⭐⭐.</span></li><li><i>❓</i><span>Trikrat lahko vprašaš o državi. Dobro premisli, o kateri.</span></li></ul>`;
function uvod() {
  if (S.cm.videl === 2) return zacniCm(null, null, true);
  $('zacetek').classList.remove('on');
  okno('ČEZ MEJE', 'Današnja uganka', PRAVILA + '<div class="gumbi"><button class="velik trd" data-z>Začni</button><button class="tih trd" data-meni>Potni list</button></div>');
  $('cm-telo').onclick = e => { if (e.target.closest('[data-z]')) { klikZvok(); zacniCm(null, null, true); } else if (e.target.closest('[data-meni]')) meni(); };
}
function izbira() {
  const p = POD.find(x => x.id === S.cm.pod) || POD[0], st = STOPNJE.find(x => x.i === S.cm.stop) || STOPNJE[0], R = S.cm.res = S.cm.res || {}; $('zacetek').classList.remove('on');
  const res = (x, i) => { const n = (R[x.id.slice(3) + i] || [0])[0]; return n ? `rešenih: ${n}` : 'še nobena'; };
  okno('ČEZ MEJE', 'Izberi uganko', `${PRAVILA}<h2>Kje potuješ?</h2><div class="cm-izb">${POD.map(x => `<button class="trd" data-p="${x.id}" aria-pressed="${x === p}">${x.ime}</button>`).join('')}</div>
    <h2>Kako zahtevna uganka?</h2><div class="cm-izb tri">${STOPNJE.map(x => `<button class="trd" data-s="${x.i}" aria-pressed="${x === st}">${x.e} ${x.ime}<small>${x.opis}</small><small>${res(p, x.i)}</small></button>`).join('')}</div>
    <div class="gumbi"><button class="velik trd" data-z>Na pot!</button><button class="tih trd" data-meni>Potni list</button></div>`);
  $('cm-telo').onclick = e => { const a = e.target.closest('[data-p]'), b = e.target.closest('[data-s]');
    if (a) { S.cm.pod = a.dataset.p; shrani(); izbira(); } else if (b) { S.cm.stop = +b.dataset.s; shrani(); izbira(); }
    else if (e.target.closest('[data-z]')) { klikZvok(); zacniCm(p, st, false); } else if (e.target.closest('[data-meni]')) meni(); };
}
function pocistiCm() {
  $('cm-okno').classList.remove('on'); if (!cm) return; cm = null; document.body.classList.remove('cez');
  ['cm-zgoraj', 'cm-spodaj'].forEach(id => $(id).classList.remove('on')); gCm.selectAll('*').remove(); razredi(true);
  const i = OBMOCJA.findIndex(o => o.id === izbObm); if (i >= 0 && izbObm.startsWith('cm-')) OBMOCJA.splice(i, 1);
  if (obmPrej !== null) { izbObm = obmPrej; obmPrej = null; }
}
const gCm = svg.append('g');   // črta načrta in imena držav v načrtu, zunaj povečave
const ciljViden = () => cm && (cm.konec || cm.u.st === 1);
const razredi = pobrisi => ['cm-pot', 'cm-tu', 'cm-cilj', 'cm-krive'].forEach(r => { const je = k => !pobrisi && !!cm && (r === 'cm-tu' ? cm.pot[cm.kje ?? cm.pot.length - 1] === k : r === 'cm-pot' ? cm.pot.includes(k) : r === 'cm-cilj' ? ciljViden() && cm.u.c === k : cm.krive.includes(k)); gL.selectAll('path').classed(r, f => !!f.d && je(f.d.k)); gM.selectAll('circle.mark').classed(r, m => je(m.d.k)); });
function zacniCm(p, st, dnevni) {
  let u = null; if (dnevni) u = dnevna(); else for (let i = 0; i < 9 && !u; i++) { u = UGANKE.ustvari(p, st, M); if (u && i < 5 && S.cm.zadnja === u.z + u.c) u = null; }
  if (!u) return pasica('Uganke ni bilo mogoče pripraviti. Poskusi znova.');
  pocistiCm(); $('zacetek').classList.remove('on'); p = POD.find(x => x.id === u.p); st = STOPNJE.find(x => x.i === u.st);
  obmPrej = izbObm; OBMOCJA.push({ id: p.id, barva: '#0f5c63', ime: p.ime, ext: p.ext }); izbObm = p.id;
  S.cm.zadnja = u.z + u.c; S.cm.videl = 2; const t = danes(); if (dnevni && !(S.cm.dan && S.cm.dan.d === t)) S.cm.dan = { d: t, poskus: 0, vpr: VPRASANJ }; shrani();
  const d = dnevni ? S.cm.dan : null;   // porabljeni poskusi današnje uganke ostanejo, tudi če otrok vmes odide
  cm = { p, st, dan: dnevni ? t : null, u, pot: [u.z], poskus: d ? d.poskus : 0, vpr: d ? d.vpr : VPRASANJ, sprasuje: false, znane: new Set(), krive: [], izid: null, nove: [], konec: false };
  document.body.classList.add('cez'); $('nazaj-meni').style.display = '';
  gL.selectAll('path').attr('class', f => 'land ' + (!f.d ? 'neigra' : p.k.has(f.d.k) ? 'igra' : 'off')); gM.selectAll('circle.mark').attr('class', m => 'mark ' + (p.k.has(m.d.k) ? 'igra' : 'off'));
  gM.selectAll('circle.hit').style('display', m => p.k.has(m.d.k) ? null : 'none');
  $('cm-zgoraj').classList.add('on'); $('cm-spodaj').classList.add('on');
  narisiCm(`Začneš v državi <b>${ime(u.z)}</b>. Preberi pravila in načrtaj pot.`); fit(obmocje());
}
const vej = t => (t.startsWith('z ') ? ' ' : ', ') + t;   // »državo z glavnim mestom …«, a »državo, v kateri …«
const zast = k => `<img src="${zastava(k)}" alt="">`;
const skrijZastave = () => !cm.konec && cm.u.prepovedi.some(id => UGANKE.POD.get(id).zastava);   // pri pravilu o zastavah jih igra ne pokaže zastonj
function narisiCm(t, vrsta = '') {
  const o = $('cm-odziv'), u = cm.u, x = cm.izid, znak = (e, ok) => x ? `<li class="${ok ? 'ok' : 'ne'}"><i>${ok ? '✓' : '✕'}</i>` : `<li><i>${e}</i>`, zz = k => skrijZastave() ? '' : zast(k);
  $('cm-smer').innerHTML = `<span>${zz(u.z)}${ime(u.z)}</span> <span>→</span> ${u.ciljNamig && !cm.konec ? `<span class="skrit">🏁 država${vej(u.ciljNamig)}</span>` : `<span>${zz(u.c)}${ime(u.c)}</span>`}`;
  $('cm-pravila').innerHTML = `${znak('📏', x && x.dolzina)}<span>Prečkaj <b>${u.natanko ? 'natanko' : 'največ'} ${mejT(u.n)}</b>.</span></li>`
    + u.prepovedi.map((id, i) => { const q = UGANKE.POD.get(id); return `${znak(q.e, x && x.prepovedi[i])}<span>${q.t}</span></li>`; }).join('')
    + u.postanki.map((q, i) => `${znak('📍', x && x.postanki[i])}<span>Obišči državo${vej(q.t)}${/«$/.test(q.t) ? '' : '.'}</span></li>`).join('') + (x && !x.cilj ? '<li class="ne"><i>✕</i><span>Zadnja država v načrtu ni cilj.</span></li>' : '');
  o.className = 'cm-odziv ' + vrsta; if (t) o.innerHTML = t;
  const n = cm.pot.length - 1; $('cm-sled').innerHTML = `Načrt: ${mejB(n)}<i>· ${u.natanko ? 'natanko' : 'največ'} ${u.n} ·</i><span aria-label="Preostali poskusi: ${POSKUSOV - cm.poskus}">${'🧳'.repeat(POSKUSOV - cm.poskus)}</span>`;
  $('cm-nazaj').disabled = n === 0; $('cm-pojdi').disabled = n === 0; $('cm-vpr').disabled = cm.vpr === 0; $('cm-vpr').textContent = `❓ Vprašaj (${cm.vpr})`; $('cm-vpr').setAttribute('aria-pressed', cm.sprasuje);
  razredi(); crtaCm();
}
function crtaCm() {
  gCm.selectAll('*').remove(); if (!cm) return; const t = k => { const s = sidroDrzave(PO_K.get(k), cm.p.id); return T.apply([s.x, s.y]); };
  if (cm.pot.length > 1) gCm.append('path').attr('class', 'cm-crta').attr('d', 'M' + cm.pot.map(t).join('L'));
  const im = new Set([...cm.pot, ...(ciljViden() ? [cm.u.c] : []), ...cm.znane]); const zas = []; im.forEach(k => { const [x, y] = t(k), i = cm.pot.indexOf(k), ozko = W < 620 && i > 0 && i < cm.pot.length - 1 && !cm.znane.has(k), n = ozko ? String(i) : (k === cm.u.c && ciljViden() ? '🏁 ' : i > 0 ? i + '. ' : '') + ime(k), w = n.length * 7.4 / 2;   // imeni sosednjih malih držav se ne smeta prekriti
    const dy = [0, 17, -17, 32, -32].find(o => !zas.some(z => Math.abs(z.x - x) < z.w + w && Math.abs(z.y - y - o) < 15)) ?? 0; zas.push({ x, y: y + dy, w }); gCm.append('text').attr('class', 'cm-ime').attr('x', x).attr('y', y + dy + 4).text(n); });
  if (cm.kje !== undefined) { const [x, y] = t(cm.pot[cm.kje]); gCm.append('text').attr('class', 'cm-vozi').attr('x', x).attr('y', y - 12).text(VOZILA[izbrano()][1]); }
}
/* zemljevid naj se vidi med pravili zgoraj in gumbi spodaj */
const fitPrej = fit; fit = function (o, cas = 750) {
  if (!cm) return fitPrej(o, cas); const [[x0, y0], [x1, y1]] = obmMeje(o), top = $('cm-zgoraj').getBoundingClientRect().bottom + 8, dno = H - $('cm-spodaj').getBoundingClientRect().top + 8;
  const k = Math.min(60, Math.max(1, Math.min((W - 24) / (x1 - x0), (H - top - dno) / (y1 - y0)))); svg.transition().duration(cas).call(zoom.transform, d3.zoomIdentity.translate(W / 2, top + (H - top - dno) / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
};
zoom.on('zoom.cm', () => { if (cm) crtaCm(); });
function odgovorO(k) {   // kartica države: dejstva, sklep naredi otrok sam
  const d = PO_K.get(k), vr = cm.u.prepovedi.map(id => UGANKE.POD.get(id).d).filter(Boolean).map(f => f(k)), n = cm.u.postanki.some(q => q.k === k) ? '📍 To je država iz namiga.' : cm.u.ciljNamig && cm.u.c === k ? '🏁 To je cilj.' : '';
  return `❓ ${zast(k)}<b>${d.sl}</b> · glavno mesto: ${d.p}${vr.length ? ' · ' + [...new Set(vr)].join(' · ') : ''}${n ? `<br><b>${n}</b>` : ''}`;
}
function klikCm(e, d) {
  if (!d) return; if (cm.konec) return pokaziObl(e.clientX, e.clientY, opis(d), 1300);
  const tu = cm.pot.at(-1), k = d.k;
  if (!cm.p.k.has(k)) return pokaziObl(e.clientX, e.clientY, d.sl + ' · ni na tem zemljevidu poti', 1300);
  if (cm.sprasuje) { cm.sprasuje = false; if (!cm.znane.has(k)) { cm.vpr--; cm.znane.add(k); if (cm.dan) { S.cm.dan.vpr = cm.vpr; shrani(); } } klikZvok(); return narisiCm(odgovorO(k)); }
  if (k === tu) return narisiCm(`<b>${d.sl}</b> je zadnja država v tvojem načrtu.`);
  if (cm.pot.includes(k)) return narisiCm(`<b>${d.sl}</b> je že v načrtu. Vsako državo lahko obiščeš samo enkrat.`);
  if (!M.get(tu).has(k)) return narisiCm(posebna(tu, k) ? 'Ta meja je tako kratka, da je na zemljevidu ne vidimo. Izberi drugo pot.' : `Ta država se ne dotika države ${ime(tu)}. Izberi njeno sosedo.`);
  if (cm.pot.length > cm.u.n) return narisiCm(`Načrt že ima ${mejT(cm.u.n)}, več jih ne smeš prečkati. Popravi ga z gumbom Nazaj.`);
  cm.izid = null; cm.pot.push(k); klikZvok(); narisiCm(`Dodano: <b>${d.sl}</b>.`);
}
$('cm-nazaj').onclick = () => { if (!cm || cm.konec || cm.pot.length < 2) return; klikZvok(); const k = cm.pot.pop(); cm.izid = null; narisiCm(`Iz načrta je izbrisana država <b>${ime(k)}</b>.`); };
$('cm-vpr').onclick = () => { if (!cm || cm.konec || !cm.vpr) return; klikZvok(); cm.sprasuje = !cm.sprasuje; narisiCm(cm.sprasuje ? '❓ Dotakni se države, o kateri želiš izvedeti več.' : 'Vprašanje si prihranil/a.'); };
$('cm-pojdi').onclick = () => preveriNacrt();
function preveriNacrt() {
  if (!cm || cm.konec || cm.pot.length < 2) return; if (cm.izid) return narisiCm('Načrt je še enak kot prej. Najprej ga popravi.', 'ne'); const x = UGANKE.preveri(cm.u, cm.pot); cm.sprasuje = false;
  if (x.prav) return ciljCm(true);
  cm.poskus++; cm.izid = x; if (cm.dan) { S.cm.dan.poskus = cm.poskus; shrani(); } ZVOK.narobe();
  if (cm.poskus >= POSKUSOV) return ciljCm(false);
  const n = x.krive.length;
  if (cm.poskus === 1) return narisiCm(`Ta načrt še ne drži. Poglej, kje je ✕, in ga popravi.${n ? ` Pravilo krši ${n} ${sklon(n, 'država', 'državi', 'države', 'držav')}.` : ''} Ostaneta ti še 2 poskusa.`, 'ne');
  cm.krive = [...new Set([...cm.krive, ...x.krive])]; narisiCm(`${n ? 'Države, ki kršijo pravilo, so rdeče. ' : 'Poglej, kje je ✕. '}Še zadnji poskus, zato dobro premisli.`, 'ne');
}
function ciljCm(uspeh) {
  const x = cm, u = x.u, zv = uspeh ? POSKUSOV - x.poskus : 0; x.konec = true; x.izid = uspeh ? UGANKE.preveri(u, x.pot) : null; x.krive = []; x.tvoja = x.pot; if (!uspeh) x.pot = u.resitev;
  if (uspeh) {
    x.pot.forEach((k, i) => { if (!i) return; const m = kljucMeje(x.pot[i - 1], k); if (!S.cm.meje[m]) { S.cm.meje[m] = 1; x.nove.push(m); } });
    if (x.dan) { S.cm.dni[x.dan] = Math.max(zv, S.cm.dni[x.dan] || 0); Object.keys(S.cm.dni).sort().slice(0, -60).forEach(k => delete S.cm.dni[k]); }
    else { const R = S.cm.res = S.cm.res || {}, kl = x.p.id.slice(3) + x.st.i, r = R[kl] || [0, 0]; R[kl] = [r[0] + 1, r[1] + (zv === 3 ? 1 : 0)]; }
  }
  if (x.dan) S.cm.dan.konec = 1; shrani(); if (window.POPOTNIK_OBLAK) window.POPOTNIK_OBLAK();
  x.kje = 0; narisiCm(uspeh ? '🏁 Načrt drži! Srečno pot!' : 'Zdaj pa poglej, kje je šla prava pot.', uspeh ? 'ok' : '');
  const korak = () => { if (cm !== x) return; if (x.kje < x.pot.length - 1) { x.kje++; if (uspeh) ton(420 + x.kje * 60, 0, .09, .05, 'sine'); razredi(); crtaCm(); setTimeout(korak, uspeh ? 420 : 700); } else setTimeout(() => konecCm(x, uspeh, zv), 700); };
  setTimeout(korak, 700);
}
function konecCm(x, uspeh, zv) {
  if (cm !== x) return; const u = x.u, z = dniZapored(), dej = ZANIMIVOSTI[u.c] || '', vz = uspeh ? preveriVozilo() : '';
  if (uspeh) { ZVOK.konec(); if (zv === 3) konfeti(); } ['cm-zgoraj', 'cm-spodaj'].forEach(id => $(id).classList.remove('on'));
  const vrsta = p => p.map(ime).join(' → '), kr = u.past.slice(1, -1).map(k => [k, UGANKE.krsi(u, k)]).filter(a => a[1].length);
  const isk = [...u.postanki.map(q => `📍 <b>${ime(q.k)}</b> je država${vej(q.t)}${/«$/.test(q.t) ? '' : '.'}`), ...(u.ciljNamig ? [`🏁 <b>${ime(u.c)}</b> je država${vej(u.ciljNamig)}${/«$/.test(u.ciljNamig) ? '' : '.'}`] : [])];
  okno(x.dan ? 'ČEZ MEJE · DANAŠNJA UGANKA' : `ČEZ MEJE · ${x.p.ime.toUpperCase()} · ${x.st.ime.toUpperCase()}`, uspeh ? (zv === 3 ? 'Mojstrski načrt!' : 'Uganka je rešena!') : 'Tokrat ni šlo', `<div class="cm-zv" role="img" aria-label="${zv} od 3 zvezdic">${'⭐'.repeat(zv)}<span>${'⭐'.repeat(3 - zv)}</span></div>
    <p style="margin:8px 0;font-weight:800;line-height:1.35">${zv === 3 ? 'Rešeno v prvem poskusu!' : zv === 2 ? 'Rešeno v drugem poskusu.' : zv === 1 ? 'Rešeno v tretjem poskusu.' : 'Ta je bila trda. Poglej razlago in poskusi z novo uganko.'}</p>${vz}
    ${x.nove.length ? `<p class="pr-novi">🧭 ${x.nove.length} ${sklon(x.nove.length, 'nova meja', 'novi meji', 'nove meje', 'novih mej')} v zbirki!</p>` : ''}${x.dan && uspeh && z > 1 ? `<p style="margin:4px 0;font-weight:900">🔥 Današnjo uganko rešuješ že ${z} ${sklon(z, 'dan', 'dneva', 'dnevi', 'dni')} zapored!</p>` : ''}
    <div class="cm-razlaga"><p><b>${uspeh ? 'Tvoja pot' : u.stResitev > 1 ? 'Ena od pravih poti' : 'Prava pot'}:</b> ${vrsta(x.pot)}</p>${isk.map(t => `<p>${t}</p>`).join('')}
      <p>🪤 <b>Past:</b> ${vrsta(u.past)}. To je krajša pot, vendar ni dovoljena: ${kr.map(([k, q]) => `${ime(k)} (${q.map(r => r.z(k)).join(', ')})`).join(', ')}.</p></div>
    ${dej ? `<div class="nasvet">${zast(u.c).replace('alt=""', 'alt="" style="height:26px;border:2px solid var(--ink);border-radius:4px"')}<span><b>Ali veš?</b> ${dej}</span></div>` : ''}<p style="margin:8px 0 0;color:var(--muted);font-weight:800">${doNaslednjegaVozila()}</p>
    <div class="gumbi"><button class="velik trd" data-se>${x.dan ? 'Izberi uganko' : 'Nova uganka'}</button>${x.dan ? '' : '<button class="tih trd" data-izb>Druga stopnja</button>'}<button class="tih trd" data-meni>Potni list</button></div>`);
  $('cm-telo').onclick = e => { const se = e.target.closest('[data-se]'); if (e.target.closest('[data-izb]') || se && x.dan) { klikZvok(); pocistiCm(); izbira(); } else if (se) { klikZvok(); zacniCm(x.p, x.st, false); } else if (e.target.closest('[data-meni]')) meni(); };
}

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
window.POPOTNIK = { M, POD, STOPNJE, dnevna, preveriNacrt: () => preveriNacrt(), vsehMej, odkritij, vozilo, VOZILA, cm: () => cm, zacniCm, klikCm, S: () => S };
}
