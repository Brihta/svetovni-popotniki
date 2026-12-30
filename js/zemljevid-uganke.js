/* Zemljevid sveta: uganke za Čez meje (Claudio, 30. 12. 2026). Samo pravila in ustvarjanje ugank, brez zaslona; kliče jih js/zemljevid-popotnik.js, preveri pa preveri-uganke.js.
   Uganka = začetek, cilj, število mej, prepovedi (veljajo za države VMES) in obvezni postanki, opisani z namigom.
   Vsaka uganka mora držati: ima 1 do 4 rešitve; najkrajša pot brez pravil je vedno past; brez katerega koli pravila ali postanka bi bila uganka lažja;
   nobena rešitev ne gre čez državo, pri kateri podatek ni jasen (v = null), zato ni spornih odgovorov. */
'use strict';
const UGANKE = (() => {
  const L = NAMIGI_SVET.lastnosti, W = t => new Set((t || '').split(' ').filter(Boolean));
  const D = new Map(IGRA_DRZAVE.map(d => [d.k, d]));
  const izL = id => { const da = W(L[id].da), m = W(L[id].morda); return k => da.has(k) ? true : m.has(k) ? null : false; };
  const obrni = f => k => { const v = f(k); return v === null ? null : !v; };
  const brezMorja = W(NAMIGI_SVET.brezMorja), nejasnoMorje = new Set([...W(NAMIGI_SVET.kaspijske), 'ba', 'jo', 'cd', 'iq']);   // Kaspijsko jezero in obale, ki so na zemljevidu komaj vidne
  const morje = k => nejasnoMorje.has(k) ? null : !brezMorja.has(k);
  const vecPrestolnic = W('za bo il ps lk sz my nl ci bj tz bi');   // več mest, sporno ali se je nedavno spremenilo
  const slovanski = W('si hr ba rs me mk bg cz sk pl ua by ru');
  const nemski = W('de at ch li be lu');
  const KOMAJ = W('plru ltru aztr aocg kpru afcn hrme');   // meje, ki so na zemljevidu komaj vidne: vsaj ena rešitev mora obstajati brez njih
  const DROBNE = W('ad li lu mc sm va mt cy bh qa sg xk me');

  /* prepovedi: t = pravilo, v(država) = ali jo prepoveduje (null = ni jasno), z(država) = zakaj, d = vrstica v odgovoru na vprašanje */
  const vrsta = (ime, f) => k => { const x = f(k); return `${ime}: ${x === null ? 'ni čisto jasno' : x ? 'da' : 'ne'}`; };
  const PREPOVEDI = [
    { id: 'eu', e: '🇪🇺', t: 'Ne potuj čez države, ki <b>so v Evropski uniji</b>.', v: izL('eu'), z: () => 'je v Evropski uniji', d: vrsta('V Evropski uniji', izL('eu')) },
    { id: 'neeu', e: '🇪🇺', t: 'Ne potuj čez države, ki <b>niso v Evropski uniji</b>.', v: obrni(izL('eu')), z: () => 'ni v Evropski uniji', d: vrsta('V Evropski uniji', izL('eu')) },
    { id: 'morje', e: '🌊', t: 'Ne potuj čez države, ki <b>imajo morje</b>.', v: morje, z: () => 'ima morje', d: vrsta('Ima morje', morje) },
    { id: 'brezmorja', e: '⛰️', t: 'Ne potuj čez države, ki <b>nimajo morja</b>.', v: obrni(morje), z: () => 'nima morja', d: vrsta('Ima morje', morje) },
    { id: 'slov', e: '💬', t: 'Ne potuj čez države, kjer govorijo <b>slovanski jezik</b> (podoben slovenščini).', v: k => k === 'xk' ? null : slovanski.has(k), z: () => 'uradni jezik je slovanski', d: vrsta('Slovanski jezik', k => k === 'xk' ? null : slovanski.has(k)), le: 'cm-ev' },
    { id: 'nem', e: '💬', t: 'Ne potuj čez države, kjer je <b>nemščina</b> uradni jezik.', v: k => k === 'it' ? null : nemski.has(k), z: () => 'nemščina je uradni jezik', d: vrsta('Nemščina', k => k === 'it' ? null : nemski.has(k)), le: 'cm-ev' },
    ...[['rdeca', 'rdečo'], ['zelena', 'zeleno'], ['modra', 'modro']].map(([id, b]) => ({ id, e: '🚩', t: `Ne potuj čez države, ki imajo na zastavi <b>${b} barvo</b>.`, v: izL(id), z: () => `na zastavi ima ${b} barvo`, zastava: true })),
    ...[['arabsko', 'arabščina'], ['francosko', 'francoščina'], ['anglesko', 'angleščina'], ['spansko', 'španščina']].map(([id, j]) => ({ id, e: '💬', t: `Ne potuj čez države, kjer je <b>${j}</b> uradni jezik.`, v: izL(id), z: () => `${j} je uradni jezik`, d: vrsta(j[0].toUpperCase() + j.slice(1), izL(id)) })),
    { id: 'sssr', e: '🧩', t: 'Ne potuj čez države, ki so bile nekoč del <b>Sovjetske zveze</b>.', v: izL('sovjetska'), z: () => 'je bila del Sovjetske zveze', d: vrsta('Nekoč del Sovjetske zveze', izL('sovjetska')) },
    { id: 'sahara', e: '🏜️', t: 'Ne potuj čez države, v katerih je del puščave <b>Sahara</b>.', v: izL('sahara'), z: () => 'tam je Sahara', d: vrsta('Sahara', izL('sahara')), le: 'cm-af' },
    { id: 'sredoz', e: '🌊', t: 'Ne potuj čez države ob <b>Sredozemskem morju</b>.', v: izL('sredozemsko'), z: () => 'leži ob Sredozemskem morju', d: vrsta('Ob Sredozemskem morju', izL('sredozemsko')) },
    { id: 'pacifik', e: '🌊', t: 'Ne potuj čez države ob <b>Tihem oceanu</b>.', v: izL('pacifik'), z: () => 'leži ob Tihem oceanu', d: vrsta('Ob Tihem oceanu', izL('pacifik')), le: 'cm-am' },
    { id: 'ekvator', e: '🌐', t: 'Ne potuj čez države, skozi katere poteka <b>ekvator</b>.', v: izL('ekvator'), z: () => 'tam poteka ekvator', d: vrsta('Ekvator', izL('ekvator')) },
    ...'ABDKLMNPRSTV'.split('').flatMap(c => [
      { id: 'gm' + c, e: '🏛️', t: `Ne potuj čez države, katerih <b>glavno mesto</b> se začne na črko <b>${c}</b>.`, v: k => vecPrestolnic.has(k) ? null : D.get(k).p[0] === c, z: k => `glavno mesto je ${D.get(k).p}`, crka: 1 },
      { id: 'im' + c, e: '🔤', t: `Ne potuj čez države, katerih <b>ime</b> se začne na črko <b>${c}</b>.`, v: k => D.get(k).sl[0] === c, z: () => `ime se začne na ${c}`, crka: 1 }]),
  ];
  const POD = new Map(PREPOVEDI.map(p => [p.id, p]));

  /* namigi za skrite države: nadaljevanje besede »država« oziroma »državo« */
  function namigi(k) {
    const n = NAMIGI_PODATKI[k] || {}, a = [];
    if (!vecPrestolnic.has(k)) a.push(`z glavnim mestom <b>${D.get(k).p}</b>`);
    if (n.kraj) a.push(`v kateri je mesto <b>${n.kraj}</b>`);
    if (n.znan) a.push(`za katero velja: »${n.znan[0] === '+' ? 'Tam so ' + n.znan.slice(1) : 'Tam je ' + n.znan}.«`);
    if (n.oseba) a.push(`za katero velja: »Tam se je ${n.oseba}.«`);
    const f = n.fora || NAMIGI_SVET.fora[k]; if (f) a.push(`za katero velja: »${f}«`);
    return a;
  }

  const STOPNJE = [
    { i: 1, ime: 'Zvito', e: '🦊', opis: 'en pogoj, en postanek', prepovedi: 1, postanki: 1, od: 3, do: 5, resitev: 3 },
    { i: 2, ime: 'Težko', e: '🧠', opis: 'več pogojev, cilj ni označen', prepovedi: 2, postanki: 1, od: 4, do: 7, resitev: 3 },
    { i: 3, ime: 'Mojstrsko', e: '👑', opis: 'tudi cilj je uganka', prepovedi: 2, postanki: 2, od: 5, do: 9, resitev: 4 },
  ];

  function razdalje(z, sos, sme) { const r = new Map([[z, 0]]), v = [z]; for (let i = 0; i < v.length; i++) for (const b of sos.get(v[i])) if (!r.has(b)) { r.set(b, r.get(v[i]) + 1); if (sme(b)) v.push(b); } return r; }
  /* vse poti brez ponovljene države, dolge največ n mej; null = preveč možnosti */
  function vsePoti(z, c, n, sos, sme) {
    const r = razdalje(c, sos, sme), ven = [], pot = [z], na = new Set(pot); let kor = 0, prevec = false;
    (function hodi(a) {
      if (prevec || ++kor > 25000) { prevec = true; return; }
      for (const b of sos.get(a)) { if (b === c) { ven.push([...pot, c]); continue; } if (na.has(b) || !sme(b) || !r.has(b) || pot.length + r.get(b) > n) continue; pot.push(b); na.add(b); hodi(b); pot.pop(); na.delete(b); }
    })(z);
    return prevec ? null : ven;
  }
  const krsi = (u, k) => u.prepovedi.map(id => POD.get(id)).filter(p => p.v(k) === true);
  /* preverjanje otrokovega načrta: drži se pravil, ne seznama rešitev */
  function preveri(u, pot) {
    const n = pot.length - 1, vmes = pot.slice(1, pot.at(-1) === u.c ? -1 : undefined);
    const o = { cilj: pot.at(-1) === u.c, dolzina: u.natanko ? n === u.n : n <= u.n, prepovedi: u.prepovedi.map(id => !vmes.some(k => POD.get(id).v(k) === true)), postanki: u.postanki.map(p => vmes.includes(p.k)), krive: vmes.filter(k => krsi(u, k).length) };
    o.prav = o.cilj && o.dolzina && o.prepovedi.every(Boolean) && o.postanki.every(Boolean); return o;
  }

  function ustvari(p, st, M, nak = Math.random) {
    if (p.id === 'cm-am' && st.i > 1) st = { ...st, prepovedi: 1, postanki: st.i, resitev: 4 };   // Amerika ima malo držav: manj prepovedi, več postankov
    const el = a => a[Math.floor(nak() * a.length)], vse = [...p.k].filter(k => !DROBNE.has(k) && k !== 'ru').sort();
    const sos = new Map([...p.k].map(k => [k, [...M.get(k)].filter(x => p.k.has(x)).sort()]));
    const pravila = PREPOVEDI.filter(q => { if (q.le && q.le !== p.id) return false; const n = vse.filter(k => q.v(k) === true).length / vse.length; return n >= (q.crka ? .07 : .12) && n <= .62; });
    for (let i = 0; i < 4000; i++) {
      const pr = []; while (pr.length < st.prepovedi) { const q = el(pravila); if (!pr.some(x => x.id === q.id || x.id.slice(0, 2) === q.id.slice(0, 2) && q.crka || x.zastava && q.zastava || x.e === q.e)) pr.push(q); }
      const sme = k => !pr.some(q => q.v(k) === true), z = el(vse), r0 = razdalje(z, sos, () => true), r1 = razdalje(z, sos, sme);
      const cilji = vse.filter(k => r1.has(k) && r0.get(k) >= 2 && r1.get(k) > r0.get(k) && r1.get(k) <= st.do); if (!cilji.length) continue;
      const c = el(cilji), vsaka = vsePoti(z, c, st.do, sos, sme); if (!vsaka || !vsaka.length) continue;
      const kand = vse.filter(k => k !== z && k !== c && sme(k) && !pr.some(q => q.v(k) === null) && namigi(k).length && vsaka.some(t => t.includes(k))); if (kand.length < st.postanki) continue;
      const ps = []; while (ps.length < st.postanki) { const k = el(kand); if (!ps.includes(k)) ps.push(k); }
      const ok = vsaka.filter(t => ps.every(k => t.includes(k))); if (!ok.length) continue;
      const min = Math.min(...ok.map(t => t.length - 1)), natanko = st.i === 3 && nak() < .5, n = natanko ? min + 1 : min; if (n < st.od || n > st.do) continue;
      const velja = t => natanko ? t.length - 1 === n : t.length - 1 <= n, res = ok.filter(velja);
      if (!res.length || res.length > st.resitev || res.some(t => t.slice(1, -1).some(k => pr.some(q => q.v(k) === null)))) continue;
      const vidna = t => !t.some((k, j) => j && KOMAJ.has([t[j - 1], k].sort().join(''))); if (!res.some(vidna)) continue;
      /* vsako pravilo mora nekaj pomeniti: brez njega je rešitev več */
      if (ps.some(k => vsaka.filter(t => velja(t) && ps.every(x => x === k || t.includes(x))).length <= res.length)) continue;
      const brez = q => { const v = vsePoti(z, c, n, sos, k => !pr.some(x => x !== q && x.v(k) === true)); return !v || v.filter(t => velja(t) && ps.every(x => t.includes(x))).length > res.length; };
      if (!pr.every(brez)) continue;
      const past = (() => { const rc = razdalje(c, sos, () => true), t = [z]; while (t.at(-1) !== c) t.push(sos.get(t.at(-1)).find(x => rc.get(x) === rc.get(t.at(-1)) - 1)); return t; })();
      return { p: p.id, st: st.i, z, c, n, natanko, prepovedi: pr.map(q => q.id), postanki: ps.map(k => ({ k, t: el(namigi(k)) })), ciljNamig: st.i === 3 ? el(namigi(c)) : null, resitev: res.find(vidna), stResitev: res.length, past };
    }
    return null;
  }
  return { STOPNJE, PREPOVEDI, POD, DROBNE, namigi, ustvari, preveri, krsi, vsePoti };
})();
if (typeof module !== 'undefined') module.exports = { UGANKE };
