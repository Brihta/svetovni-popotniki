/* Zemljevid sveta: lupa za majhne države (Claudio, 27. 12. 2026). Naloži jo zemljevid-igra.html za js/zemljevid-novo.js (samo NOVO_VIDI).
   Učenci so povedali, da majhne države med tekmo težko zadenejo. Meritev (dotik z napako prsta 7 točk, iPad): pravo državo je zadelo
   75 % dotikov v Aziji, 62 % na celem svetu; vsak zgrešen dotik je stal 3 sekunde.
   Pravila: dotik točno na iskano državo velja takoj. Če je dotik dvoumen (tik ob meji ali ob majhni državi), se odpre lupa s povečavo
   tega mesta in otrok izbere v njej. Lupa sama ni napaka. Odpre se ne glede na to, ali je iskana država zraven, zato ničesar ne izda. */
'use strict';
{
const PRST = { blizu: 8, majhno: 17 }, MISKA = { blizu: 3, majhno: 8 };   // točke na zaslonu
const MAJHNA = 900;      // država z manjšo površino na zaslonu (30 × 30 točk) velja za majhno
let prstom = matchMedia('(pointer: coarse)').matches;
addEventListener('pointerdown', e => { prstom = e.pointerType !== 'mouse'; }, true);

document.head.insertAdjacentHTML('beforeend', `<style>
  .lupa-ozadje { position: fixed; inset: 0; z-index: 8; display: none; background: rgba(20, 40, 70, .22); touch-action: none; }
  .lupa-ozadje.on { display: block; }
  .lupa { position: absolute; border-radius: 50%; background: var(--sea); border: 6px solid var(--gold); outline: 3px solid var(--ink); box-shadow: 0 0 0 3px var(--ink) inset, 5px 8px 0 3px rgba(29,43,74,.55); overflow: hidden; animation: lupa .14s ease-out; }
  .lupa svg { display: block; border-radius: 50%; }
  .lupa .land { stroke-width: 1.4; } .lupa .mark { stroke-width: 2; }
  .lupa-napis { position: absolute; transform: translate(-50%, 0); background: var(--ink); color: #fff; border-radius: 999px; padding: 5px 14px; font-weight: 900; font-size: .98rem; white-space: nowrap; pointer-events: none; }
  @keyframes lupa { from { transform: scale(.55); opacity: .3; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .lupa { animation: none; } }
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div class="lupa-ozadje" id="lupa" role="dialog" aria-label="Lupa: izberi državo"><div class="lupa"></div><div class="lupa-napis">🔍 Dotakni se prave države</div></div>');
const ozadje = $('lupa'), okno = ozadje.firstElementChild, napis = ozadje.lastElementChild;
let odprta = null;   // { x, y } mesto dotika
const zapri = () => { odprta = null; ozadje.classList.remove('on'); okno.replaceChildren(); };

/* ali otrok zdaj išče državo na zemljevidu */
function isce() {
  if (tek) return !tek.konec && !tek.zaklenjeno && tek.vrsta;
  if (razisk) return false;
  if (PRIM()) return PRIM().stanje === 'igra';
  return !!igra && !igra.konec && !igra.zaklenjeno && igra.nacin !== 'poimenuj';
}
const iskana = () => tek ? tek.vrsta[tek.i] : igra && !PRIM() ? igra.vrsta[igra.i] : null;
const ze = k => tek ? tek.najdene.has(k) : PRIM() ? PRIM().ugibi.includes(k) || PRIM().napake.includes(k) || PRIM().rez.some(r => r.k === k) : igra.stanje.has(k);

let plos = null;     // površina države na nepovečanem zemljevidu
const povrsina = d => { if (!plos || plos.w !== W) { plos = { w: W, m: new Map() }; feats.forEach(f => { if (f.d) plos.m.set(f.d.k, (plos.m.get(f.d.k) || 0) + path.area(f)); }); } return (plos.m.get(d.k) || 0) * T.k * T.k; };

/* pravokotnik največjega dela države na nepovečanem zemljevidu */
let okv = null;
function okvir(d) {
  if (!okv || okv.w !== W) { okv = { w: W, m: new Map() };
    feats.forEach(f => { if (!f.d) return; const deli = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map(c => ({ type: 'Polygon', coordinates: c })) : [f.geometry];
      deli.forEach(q => { const a = path.area(q), p = okv.m.get(f.d.k); if (!p || a > p.a) okv.m.set(f.d.k, { a, b: path.bounds(q) }); }); }); }
  const o = okv.m.get(d.k); return o && o.b;
}
/* države (še nenajdene, na tem območju) v krogu s polmerom r okrog dotika */
function okrog(x, y, r) {
  const obm = aktivnoObm(), s = new Set(), [mx, my] = T.invert([x, y]);
  const dodaj = d => { if (d && vObmocju(d, obm) && !ze(d.k)) s.add(d); };
  marks.forEach(m => { if (m.vid && Math.hypot(m.x - mx, m.y - my) * T.k <= r) dodaj(m.d); });
  const tocke = [[0, 0]];
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; tocke.push([Math.cos(a) * r / 2, Math.sin(a) * r / 2]); }
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; tocke.push([Math.cos(a) * r, Math.sin(a) * r]); }
  tocke.forEach(([dx, dy]) => { const el = document.elementsFromPoint(x + dx, y + dy).find(e => e.classList && e.classList.contains('land')); if (el) dodaj(d3.select(el).datum().d); });
  return s;
}
function kandidati(x, y) {
  const m = prstom ? PRST : MISKA, s = okrog(x, y, m.blizu);
  okrog(x, y, m.majhno).forEach(d => { if (povrsina(d) < MAJHNA) s.add(d); });
  // vzorčne točke lahko majhno državo preskočijo, zato še po pravokotniku
  const obm = aktivnoObm(), [mx, my] = T.invert([x, y]);
  IGRA_DRZAVE.forEach(d => { if (s.has(d) || !vObmocju(d, obm) || ze(d.k) || povrsina(d) >= MAJHNA) return; const b = okvir(d); if (!b) return;
    const dx = Math.max(b[0][0] - mx, 0, mx - b[1][0]), dy = Math.max(b[0][1] - my, 0, my - b[1][1]); if (Math.hypot(dx, dy) * T.k <= m.majhno * .8) s.add(d); });
  return [...s];
}

function odpri(x, y, kand) {
  const R = Math.min(150, (innerWidth - 40) / 2), [mx, my] = T.invert([x, y]);
  // povečava: najmanjši kandidat naj bo velik vsaj ~40 točk, krogca dveh zelo majhnih držav vsaj ~50 točk narazen
  const strani = kand.map(d => Math.sqrt(povrsina(d))).filter(s => s > 3), krog = marks.filter(m => m.vid && kand.includes(m.d));
  let raz = Infinity; krog.forEach((a, i) => krog.slice(i + 1).forEach(b => { raz = Math.min(raz, Math.hypot(a.x - b.x, a.y - b.y) * T.k); }));
  const z = Math.max(3, Math.min(R / 21, Math.max(strani.length ? 40 / Math.min(...strani) : 0, isFinite(raz) ? 50 / Math.max(raz, 1) : 0))), k = T.k * z;
  const svgL = d3.create('svg').attr('width', 2 * R).attr('height', 2 * R).attr('viewBox', `${-R} ${-R} ${2 * R} ${2 * R}`), gl = svgL.append('g').attr('transform', `scale(${k}) translate(${-mx},${-my})`);
  const rob = R / k, vid = [];
  gL.selectAll('path').each(function (f) {
    const b = f.__b && f.__w === W ? f.__b : (f.__w = W, f.__b = path.bounds(f));
    if (b[0][0] > mx + rob || b[1][0] < mx - rob || b[0][1] > my + rob || b[1][1] < my - rob) return;
    gl.append('path').datum(f).attr('class', this.getAttribute('class').replace(/\b(blisk|pulz)\b/g, '')).attr('d', this.getAttribute('d'));
  });
  gM.selectAll('circle.mark').each(function (m) {
    if (m.a * k * k >= 700 || !vObmocju(m.d, aktivnoObm()) || Math.hypot(m.x - mx, m.y - my) > rob) return;
    vid.push(m); gl.append('circle').attr('class', this.getAttribute('class').replace(/\b(blisk|pulz)\b/g, '')).attr('cx', m.x).attr('cy', m.y).attr('r', 9 / k);
  });
  okno.replaceChildren(svgL.node());
  const cx = Math.max(R + 14, Math.min(innerWidth - R - 14, x)), cy = Math.max(R + 100, Math.min(innerHeight - R - 50, y));
  okno.style.cssText = `left:${cx - R - 6}px;top:${cy - R - 6}px;width:${2 * R + 12}px;height:${2 * R + 12}px`;
  napis.style.left = cx + 'px'; napis.style.top = cy + R + 14 + 'px';
  odprta = { x, y, cx, cy, k, mx, my, vid, cas: performance.now() }; ozadje.classList.add('on');
}

function izberi(e) {
  const o = odprta; if (!o) return;
  if (performance.now() - o.cas < 120) return;   // isti dotik (dvojni klik) naj ne izbere česa po nesreči
  const x = e.clientX - o.cx, y = e.clientY - o.cy;
  if (Math.hypot(x, y) > okno.offsetWidth / 2) return zapri();   // dotik zunaj lupe jo zapre, brez kazni
  const r = o.vid.map(m => ({ d: m.d, r: Math.hypot((m.x - o.mx) * o.k - x, (m.y - o.my) * o.k - y) })).sort((a, b) => a.r - b.r)[0];
  const el = document.elementsFromPoint(e.clientX, e.clientY).find(q => q.classList && q.classList.contains('land')), kop = el && okno.contains(el) ? d3.select(el).datum().d : null;
  let d = r && (r.r <= 12 || (r.r <= 26 && (!kop || kop === r.d || !vObmocju(kop, aktivnoObm())))) ? r.d : kop;
  if (!d) {   // morje v lupi: najbližje kopno do 14 točk
    for (let q = 4; q <= 14 && !d; q += 5) for (let i = 0; i < 12 && !d; i++) { const a = i * Math.PI / 6, p = document.elementsFromPoint(e.clientX + Math.cos(a) * q, e.clientY + Math.sin(a) * q).find(w => w.classList && w.classList.contains('land')); if (p && okno.contains(p)) { const f = d3.select(p).datum(); if (f.d && vObmocju(f.d, aktivnoObm())) d = f.d; } }
  }
  if (!d || !vObmocju(d, aktivnoObm()) || ze(d.k)) return;   // ostane odprta
  zapri(); if (isce()) klikBrezLupe(e, d, null);
}
ozadje.addEventListener('click', e => { e.stopPropagation(); izberi(e); });
addEventListener('keydown', e => { if (e.key === 'Escape' && odprta) { e.stopPropagation(); zapri(); } }, true);
addEventListener('resize', zapri);

const klikBrezLupe = klik;
klik = function (e, d, f) {
  if (!isce()) return klikBrezLupe(e, d, f);
  if (d && d === iskana()) return klikBrezLupe(e, d, f);
  const k = kandidati(e.clientX, e.clientY);
  if (d && vObmocju(d, aktivnoObm()) && !ze(d.k)) { if (k.some(x => x !== d)) return odpri(e.clientX, e.clientY, [...new Set([d, ...k])]); return klikBrezLupe(e, d, f); }
  // morje, že najdena država ali država zunaj območja tik ob iskani okolici
  if (k.length > 1) return odpri(e.clientX, e.clientY, k);
  return klikBrezLupe(e, k.length === 1 ? k[0] : d, f);
};
// dotik morja tik ob obali (prej se ni zgodilo nič)
svg.on('click.lupa', e => { if ((e.target === svg.node() || e.target === gG.node()) && isce()) { const k = kandidati(e.clientX, e.clientY); if (k.length > 1) odpri(e.clientX, e.clientY, k); else if (k.length) klikBrezLupe(e, k[0], null); } });
// novo vprašanje, konec ali meni: lupa se zapre
zoom.on('start.lupa', zapri);
const pravila = document.querySelector('.ar-pravila');
if (pravila) pravila.innerHTML = 'Napačen klik: +3 s. Po treh napakah na isti državi se pokaže, kje je, in dobiš še +10 s.<br>🔍 Pri majhnih državah se odpre lupa: v njej izbereš državo. Lupa ni napaka.';
window.LUPA = { odprta: () => odprta, kandidati, zapri };
}
