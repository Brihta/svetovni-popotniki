/* Zemljevid sveta: tekmovanje proti sebi (Claudio, 27. 12. 2026). Naloži jo zemljevid-igra.html za js/zemljevid-lupa.js (NOVO_ZA_VSE).
   1. senca tvojega rekorda: bledo letalo na progi in razlika do rekorda po vsaki državi (sled najboljše tekme, na napravi)
   2. medalje za čas na državo: tudi kdor ni med prvimi na lestvici, ima svoj naslednji cilj
   3. kratka dirka: 10 naključnih držav območja, brez lestvice (Afrika ima 54 držav, začetnik zanjo rabi 15 minut)
   4. na cilju: »Vadi zgrešene« odpre vadbo z državami, kjer je bila napaka
   Pravila in lestvica tekmovanja (vse države, kazni) so nespremenjena. */
'use strict';
{
S.tekSled = S.tekSled || {}; S.tekKr = S.tekKr || {};
const KRATKA = 10;
let kratka = !!S.kratka;
/* meje v sekundah na državo, s kaznimi; najboljši učenci so decembra 2026 imeli 1–2 s, začetniki 12–20 s */
const MEDALJE = [{ id: 'diamant', s: 1.8, e: '💎', ime: 'diamantna' }, { id: 'zlata', s: 3.5, e: '🥇', ime: 'zlata' }, { id: 'srebrna', s: 7, e: '🥈', ime: 'srebrna' }, { id: 'bronasta', s: 15, e: '🥉', ime: 'bronasta' }];
const MED_SKLON = { diamant: 'diamantne', zlata: 'zlate', srebrna: 'srebrne', bronasta: 'bronaste' };
const medalja = (ms, n) => MEDALJE.find(m => ms / 1000 / n <= m.s) || null;
const ciljMedalje = (ms, n) => { const i = MEDALJE.findIndex(m => ms / 1000 / n <= m.s); return i === 0 ? null : MEDALJE[(i < 0 ? MEDALJE.length : i) - 1]; };
const sek = ms => (ms / 1000).toFixed(1).replace('.', ',');

document.head.insertAdjacentHTML('beforeend', `<style>
  .napredek .senca { position: absolute; top: 50%; left: 0; width: 26px; height: 26px; margin-top: -13px; color: #7a3fc4; opacity: .6; transition: left .3s linear; display: none; }
  .napredek .senca.on { display: block; } .napredek .senca svg { width: 100%; height: 100%; transform: rotate(90deg); }
  .razlika { position: absolute; left: 50%; bottom: 30px; transform: translateX(-50%); background: #fff; border: 2px solid var(--ink); border-radius: 999px; padding: 2px 12px; font-weight: 900; font-size: .92rem; white-space: nowrap; display: none; font-variant-numeric: tabular-nums; }
  .razlika.on { display: block; } .razlika.prej { background: #d9f5e4; } .razlika.kasneje { background: #fff1c9; }
  .kr-izbira { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin: 14px 0 0; }
  .kr-izbira button { font-size: .95rem; padding: 7px 14px; }
  .tk-med { margin: 8px auto 0; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 7px 12px; display: flex; align-items: center; gap: 10px; text-align: left; line-height: 1.25; font-weight: 700; }
  .tk-med i { font-style: normal; font-size: 2rem; line-height: 1; } .tk-med b { font-weight: 900; }
</style>`);
$('napredek').insertAdjacentHTML('afterbegin', '<div class="senca" id="t-senca" title="Tvoj rekord"><svg><use href="#i-letalo"/></svg></div>');
$('napredek').insertAdjacentHTML('beforeend', '<div class="razlika" id="t-razlika" role="status"></div>');
$('t-celine').insertAdjacentHTML('afterend', '<div class="kr-izbira" id="t-dolzina"><button class="chip trd" data-kr="0">Vse države · za lestvico</button><button class="chip trd" data-kr="1">⚡ Kratka dirka · 10 držav</button></div>');
$('tk-rekord').insertAdjacentHTML('afterend', '<div class="tk-med" id="tk-med"></div>');
$('tk-znova').parentElement.insertAdjacentHTML('beforebegin', '<div class="gumbi" id="tk-vadi-v" style="display:none"><button class="velik trd modri" id="tk-vadi" style="font-size:1.1rem">Vadi zgrešene</button></div>');

/* ============ izbira dolžine in medalje na ploščicah ============ */
const kljucKr = o => 'kr:' + o;
const menPrej = narisiTekMeni;
narisiTekMeni = function () {
  menPrej();
  const smeKr = tekObm !== 'svet' || pokalOdklenjen();
  document.querySelectorAll('#t-dolzina button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.kr === '1') === kratka));
  document.querySelectorAll('#t-celine [data-t]').forEach(b => { const o = b.dataset.t, r = mojRekord(o), m = r && medalja(r, tekN(o)), kr = S.tekKr[o]; const sm = b.querySelector('small');
    if (kratka) sm.textContent = kr ? `${(medalja(kr, KRATKA) || { e: '✓' }).e} ${fmtCas(kr)}` : '10 držav'; else if (m) sm.textContent = `${m.e} ${fmtCas(r)}`; });
  const st = $('t-start'); if (smeKr) st.textContent = kratka ? 'Start! ⚡' : 'Start! ⏱';
};
$('t-dolzina').onclick = e => { const b = e.target.closest('[data-kr]'); if (!b) return; kratka = b.dataset.kr === '1'; S.kratka = kratka; shrani(); narisiTekMeni(); };

/* ============ med tekmo ============ */
let senca = null, sencaCas = 0;
function ugasni() { clearInterval(sencaCas); senca = null; $('t-senca').classList.remove('on'); $('t-razlika').className = 'razlika'; }
const pocistiPrej = tekPocisti;
tekPocisti = function () { ugasni(); return pocistiPrej(); };
const zacniPrej = tekZacni;
tekZacni = function () {
  const kr = kratka;
  zacniPrej(); if (!tek) return;
  tek.sled = []; tek.zgr = [];
  if (kr) { tek.kratka = true; tek.vrsta = tek.vrsta.slice(0, Math.min(KRATKA, tek.vrsta.length)); tekStevec(); $('v-cilj').textContent = tekIme(tek.obm) + ' · 10 držav'; }
  const sl = S.tekSled[kr ? kljucKr(tek.obm) : tek.obm];
  if (Array.isArray(sl) && sl.length === tek.vrsta.length) {
    senca = sl; const el = $('t-senca'), n = sl.length; el.style.left = '0'; el.classList.add('on');
    sencaCas = setInterval(() => { if (!tek || !senca || tek.konec) return; const c = tekCas(); let i = 0; while (i < n && sl[i] <= c) i++; const p = i >= n ? n : i + (c - (i ? sl[i - 1] : 0)) / Math.max(1, sl[i] - (i ? sl[i - 1] : 0)); el.style.left = `calc(${p / n * 100}% - ${p / n * 26}px)`; }, 300);
  }
};
const klikPrej = tekKlik;
tekKlik = function (e, d, f) { const t = tek, n = t.napak, c = t.vrsta[t.i]; klikPrej(e, d, f); if (t.napak > n && t.zgr && !t.zgr.includes(c)) t.zgr.push(c); };
const naprejPrej = tekNaprej;
tekNaprej = function (vrni) {
  if (tek && tek.sled) {
    tek.sled.push(Math.round(tekCas()));
    if (senca && tek.sled.length < tek.vrsta.length) {
      const r = tek.sled.at(-1) - senca[tek.sled.length - 1], el = $('t-razlika');
      el.textContent = Math.abs(r) < 50 ? 'enako kot rekord' : r < 0 ? `${sek(-r)} s pred rekordom` : `${sek(r)} s za rekordom`;
      el.className = 'razlika on ' + (r <= 0 ? 'prej' : 'kasneje');
    }
  }
  return naprejPrej(vrni);
};

/* ============ cilj ============ */
function pokaziCilj(cas, n) {
  const m = medalja(cas, n), c = ciljMedalje(cas, n);
  $('tk-med').innerHTML = `<i>${m ? m.e : '💪'}</i><span>${m ? `Tvoja medalja je <b>${m.ime}</b>.` : 'Prišel/a si do cilja!'} Povprečje: ${sek(cas / n)} s na državo.${c ? ` Do ${MED_SKLON[c.id]} ti manjka še ${sek(cas - c.s * n * 1000)} s.` : ' Hitreje skoraj ne gre!'}</span>`;
  const z = tek.zgr || []; $('tk-vadi-v').style.display = z.length ? '' : 'none'; $('tk-vadi').textContent = `Vadi zgrešene (${z.length})`;
}
function shraniSled(kl, prej, cas) { if (tek.sled && tek.sled.length === tek.vrsta.length && (!S.tekSled[kl] || prej == null || cas <= prej)) { S.tekSled[kl] = tek.sled.slice(); shrani(); } }
const koncajTekPrej = tekKoncaj;
tekKoncaj = async function () {
  const t = tek, n = t.vrsta.length, kr = t.kratka, kl = kr ? kljucKr(t.obm) : t.obm, sledPrej = S.tekSled[kl] ? S.tekSled[kl].at(-1) : null;
  clearInterval(sencaCas); $('t-senca').classList.remove('on'); $('t-razlika').className = 'razlika';
  if (!kr) { const cas = Math.round(tekCas() / 100) * 100; shraniSled(kl, sledPrej, cas); pokaziCilj(cas, n); return koncajTekPrej(); }
  // kratka dirka: samo rekord na tej napravi, na strežnik ne gre nič
  t.konec = true; t.konecOb = performance.now(); t.zaklenjeno = true; cancelAnimationFrame(t.raf); glasbaUstavi();
  const cas = Math.round(tekCas() / 100) * 100, prej = S.tekKr[t.obm] ?? null;
  $('t-ura').textContent = fmtCas(cas); tekStevec(); $('vprasanje').classList.remove('on');
  shraniSled(kl, prej, cas); if (prej == null || cas < prej) { S.tekKr[t.obm] = cas; shrani(); }
  $('tk-obm').textContent = 'KRATKA DIRKA · ' + tekIme(t.obm).toUpperCase(); $('tk-cas').textContent = fmtCas(cas);
  $('tk-drzav').textContent = n; $('tk-napak').textContent = t.napak; $('tk-kazen').textContent = Math.round(t.kazen / 1000) + ' s';
  $('tk-naslov').textContent = prej != null && cas < prej ? 'Nov rekord!' : 'Na cilju!';
  $('tk-rekord').innerHTML = prej == null ? '<span class="rekord">Tvoja prva kratka dirka tukaj! 🎉</span>' : cas < prej ? `<span class="rekord">Nov osebni rekord! Hitreje za ${sek(prej - cas)} s 🎉</span>` : `<p style="margin:4px 0 0;color:var(--muted)">Tvoj rekord: <b>${fmtCas(prej)}</b></p>`;
  pokaziCilj(cas, n);
  $('tk-lest').innerHTML = `<div class="prazno">Kratka dirka je za ogrevanje. Za lestvico izberi vse države (${tekN(t.obm)}).</div>`;
  fit(obmocje(t.obm));
  setTimeout(() => { if (tek !== t) return; $('tek-konec').classList.add('on'); ZVOK.konec(); tekGlasba('meni', 1100); if (prej == null || cas < prej) konfeti(); }, 500);
};
$('tk-vadi').onclick = () => {
  const z = tek && tek.zgr ? tek.zgr.slice() : [], o = tek && tek.obm; if (!z.length) return;
  ton(1, 0, .01, .0001, 'sine'); izbObm = o; izbNac = 'ime'; S.izbor.obm = o; S.izbor.nac = 'ime'; shrani(); meni(); zacni(z);
};
}
