/* Preveri podatke igre Skrivnostna država (js/zemljevid-namigi.js): node orodja/preveri_namige.js  (z --vse izpiše tudi besedila namigov)
   1. vsaka država Evrope v igri ima vse podatke; 2. sosede z zemljevida so enake preverjenemu seznamu;
   3. za vsako iskano državo sestavi 300 naključnih zaporedij namigov in izpiše, koliko od 47 držav povprečno še ustreza; na koncu mora vedno ostati ena sama;
   4. države dneva: tri različne, prva za vse enaka, najprej nerešene; 5. povratne informacije za vse pare; 6. vprašanja za spomin imajo eno pravo možnost;
   7. točke in žigi; 8. kompas za znane primere. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'js', f), topojson = require(js('topojson-client.min.js')), d3 = require(js('d3.min.js'));
const { NAMIGI_PODATKI: P, NAMIGI_ISKANE: ISK, NAMIGI: N } = require(js('zemljevid-namigi.js'));
const beri = (f, ime) => vm.runInNewContext(fs.readFileSync(js(f), 'utf8') + `\n;${ime}`);
const DRZ = beri('igra-podatki.js', 'IGRA_DRZAVE'), TOPO = beri('svet-50m.js', 'SVET_TOPO'), ZAN = beri('zemljevid-zanimivosti.js', 'ZANIMIVOSTI');
let napak = 0; const preveri = (ok, t) => { if (!ok) { napak++; console.log('✗ ' + t); } };

const poK = new Map(DRZ.map(d => [d.k, d])), poId = new Map(DRZ.map(d => [d.id, d])), ZDR = { Somaliland: 'so', 'N. Cyprus': 'cy', Kosovo: 'xk' };
const zaObliko = g => ZDR[g.properties.name] ? poK.get(ZDR[g.properties.name]) : poId.get(g.id);
const gs = TOPO.objects.countries.geometries, sos = new Map(DRZ.map(d => [d.k, new Set()]));
topojson.neighbors(gs).forEach((n, i) => { const a = zaObliko(gs[i]); if (a) n.forEach(j => { const b = zaObliko(gs[j]); if (b && b !== a && !(P[a.k] && P[a.k].brez || []).includes(b.k)) sos.get(a.k).add(b.k); }); });
N.nastavi(k => poK.get(k), k => sos.get(k));

// preverjeno z world-countries in CIA World Factbook
const SOSEDE = { al: 'gr me mk xk', ad: 'es fr', at: 'ch cz de hu it li si sk', be: 'de fr lu nl', by: 'lt lv pl ru ua', bg: 'gr mk ro rs tr', ba: 'hr me rs', cy: '', dk: 'de', ee: 'lv ru', fi: 'no ru se',
  fr: 'ad be ch de es it lu mc', gr: 'al bg mk tr', hr: 'ba hu me rs si', ie: 'gb', is: '', it: 'at ch fr si sm va', xk: 'al me mk rs', lv: 'by ee lt ru', li: 'at ch', lt: 'by lv pl ru', lu: 'be de fr',
  hu: 'at hr ro rs si sk ua', mt: '', md: 'ro ua', mc: 'fr', de: 'at be ch cz dk fr lu nl pl', nl: 'be de', no: 'fi ru se', pl: 'by cz de lt ru sk ua', pt: 'es', ro: 'bg hu md rs ua',
  ru: 'az by cn ee fi ge kp kz lt lv mn no pl ua', sm: 'it', mk: 'al bg gr rs xk', sk: 'at cz hu pl ua', si: 'at hr hu it', rs: 'ba bg hr hu me mk ro xk', tr: 'am az bg ge gr iq ir sy',
  ua: 'by hu md pl ro ru sk', va: 'it', gb: 'ie', cz: 'at de pl sk', me: 'al ba hr rs xk', es: 'ad fr pt', se: 'fi no', ch: 'at de fr it li' };

const EVR = DRZ.filter(d => d.c.includes('Evropa')).map(d => d.k);
preveri(EVR.length === 47 && Object.keys(P).length === 47, `držav: ${EVR.length} v igri, ${Object.keys(P).length} s podatki, pričakovano 47`);
EVR.forEach(k => {
  const p = P[k]; if (!p) return preveri(false, k + ': ni podatkov');
  preveri(p.rod && p.pr > 0 && typeof p.morje === 'string' && p.jez && p.jez.length && p.jez.every(Boolean) && p.vrh && p.vrh[0] && p.vrh[1] > 0 && p.vrh[1] < 6000 && ['S', 'SR', 'Z', 'V', 'J', 'JV'].includes(p.del) && p.znan, k + ': manjka podatek');
  preveri(poK.get(k).p && ZAN[k] && fs.existsSync(path.join(__dirname, '..', 'assets', 'zastave', k + '.svg')), k + ': manjka glavno mesto, zanimivost ali zastava');
  preveri([...sos.get(k)].sort().join(' ') === SOSEDE[k], `${k}: sosede z zemljevida (${[...sos.get(k)].sort().join(' ')}) niso ${SOSEDE[k]}`);
});
preveri(new Set(ISK).size === ISK.length && ISK.every(k => EVR.includes(k)), 'seznam iskanih držav');

preveri(new Set(EVR.map(N.znan)).size === EVR.length, 'znamenitost se ponovi');
const REKE = require(js('zemljevid-namigi.js')).NAMIGI_REKE;
Object.entries(REKE).forEach(([r, d]) => preveri(d.split(' ').every(k => P[k]), 'reka ' + r));
['kraj', 'oseba'].forEach(x => { const a = EVR.filter(k => P[k][x]).map(k => P[k][x]); preveri(new Set(a).size === a.length, x + ' se ponovi'); });
ISK.forEach(k => { preveri(P[k].kraj && /^rodila? /.test(P[k].oseba), k + ': manjka mesto ali oseba'); if (!N.reke(k).length) console.log('  brez reke: ' + poK.get(k).sl); });
EVR.forEach(k => preveri(P[k].kraj !== poK.get(k).p, k + ': mesto je glavno mesto'));

// en sam uradni jezik, ki je uraden tudi v večjezični državi, mora imeti v namigu »samo en jezik« (Avstrija in Švica)
EVR.forEach(k => { const j = P[k].jez, tudi = EVR.some(x => x !== k && P[x].jez.length > 1 && P[x].jez.includes(j[0]));
  if (j.length === 1) preveri(N.besedilo({ id: 'jezik' }, k).startsWith('V vsej državi') === tudi, k + ': namig o jeziku ni enoličen'); });

/* namigi so naključni, zato za vsako državo sestavi 300 zaporedij: besedilo ne sme izdati imena, na koncu mora ostati ena sama država,
   vsaka povratna informacija se mora skladati z namigom. Izpiše povprečno število držav, ki še ustrezajo po vsakem namigu. */
let parov = 0; const vrsteVse = {}, povp = Array(N.MESTO).fill(0);
console.log('Koliko držav še ustreza po namigu 1–' + N.MESTO + ' (povprečje 300 naključnih zaporedij)');
ISK.slice().sort((a, b) => poK.get(a).sl.localeCompare(poK.get(b).sl, 'sl')).forEach(k => {
  const nak = N.seme('preizkus' + k), vsota = Array(N.MESTO).fill(0), videni = new Map(), ime = poK.get(k).sl; let zadnje;
  for (let i = 0; i < 300; i++) {
    const z = zadnje = N.zaporedje(k, nak); let ost = EVR;
    preveri(z.length === N.MESTO && new Set(z.map(h => h.id)).size === N.MESTO && z[0].id === 'lega' && ['soseda', 'reka'].includes(z[1].id) && z[3].id === 'zadnja' && z[6].id === 'prva' && z[7].id === 'mesto', `${k}: zaporedje ${z.map(h => h.id)}`);
    z.forEach((h, j) => { ost = ost.filter(x => N.ustreza(h, x, k)); vsota[j] += ost.length; videni.set(h.id + '|' + h.x, h); });
    preveri(ost.length === 1 && ost[0] === k, `${k}: namigi ne določijo ene države (${ost})`);
  }
  videni.forEach(h => { const b = N.besedilo(h, k); vrsteVse[h.id] = (vrsteVse[h.id] || 0) + 1; preveri(!/undefined|NaN|null/.test(b) && !b.includes(ime), `${k}: namig »${b}«`); preveri(N.ustreza(h, k, k), `${k}: namig ${h.id} ne velja za iskano državo`);
    EVR.filter(u => u !== k).forEach(u => { parov++; const r = N.primerjaj(h, u, k); r.forEach(x => preveri(typeof x.ok === 'boolean' && !/undefined|NaN|null/.test(x.t), `${u}/${k}: ${x.t}`)); preveri(r.every(x => x.ok) === N.ustreza(h, u, k), `${u}/${k}: ${h.id} se ne sklada z namigom`); }); });
  console.log(`  ${ime.padEnd(22)} ${vsota.map((x, j) => { povp[j] += x / 300 / ISK.length; return (x / 300).toFixed(1).padStart(4); }).join(' → ')}`);
  if (process.argv.includes('--vse')) console.log('      ' + [...videni.values()].map(h => N.besedilo(h, k).replace(/<[^>]+>/g, '')).join('\n      '));
  preveri(JSON.stringify(N.zaporedje(k, N.seme('2026-12-27/' + k))) === JSON.stringify(N.zaporedje(k, N.seme('2026-12-27/' + k))), k + ': dnevni namigi niso stalni');
});
console.log('  povprečje vseh         ' + povp.map(x => x.toFixed(1).padStart(4)).join(' → '));

let vpr = 0;
ISK.forEach(c => [false, true].forEach(m => N.vprasanja(c, m).forEach(q => { vpr++; preveri(q.prave.length > 0 && !q.krive.some(x => q.prave.includes(x)) && new Set(q.krive).size > 1 && !/undefined|null/.test(q.t + q.krive + q.prave), `${c}: vprašanje ${q.id}`); preveri(m || q.id !== 'mesto', c + ': mesto prezgodaj'); })));
for (let i = 0; i < 4000; i++) { const c = ISK[i % ISK.length], q = N.vprasanje(c, i % 2 === 0), vse = N.vprasanja(c, true).find(x => x.id === q.id);
  preveri(q.moz.length === 3 && new Set(q.moz).size === 3 && q.moz.filter(x => vse.prave.includes(x)).length === 1 && vse.prave.includes(q.moz[q.prava]), `${c}: možnosti ${q.moz}`); }

const razl = new Set(), skupne = [];
for (let t = Date.UTC(2026, 11, 27), i = 0; i < 1500; i++, t += 864e5) { const kl = new Date(t).toISOString().slice(0, 10), a = N.drzaveDneva(kl, 'a'), b = N.drzaveDneva(kl, 'b');
  preveri([a, b].every(p => p.length === 3 && new Set(p).size === 3 && p.every(k => ISK.includes(k))) && a[0] === b[0] && a.join() === N.drzaveDneva(kl, 'a').join(), `države dneva ${kl}: ${a} | ${b}`);
  if (a.slice(1).join() !== b.slice(1).join()) razl.add(kl); skupne.push(a[0]); }
preveri(razl.size > 1450, 'različna otroka imata prevečkrat isti državi'); preveri(new Set(skupne).size === ISK.length, 'skupna država ne kroži skozi vse');
{ const res = ISK.slice(0, 35), p = N.drzaveDneva('2027-01-04', 'a', res); preveri(ISK.slice(35).filter(k => k !== p[0]).every(k => p.includes(k)), 'nerešene niso prve: ' + p); }

[[{ ok: true, n: 1, u: 0 }, 90, 'zlat'], [{ ok: true, n: 2, u: 0, spomin: 1 }, 100, 'zlat'], [{ ok: true, n: 4, u: 0 }, 70, 'zlat'], [{ ok: true, n: 3, u: 1 }, 65, 'srebrn'], [{ ok: true, n: 8, u: 0, komp: 0, spomin: 1 }, 40, 'srebrn'],
  [{ ok: true, n: 8, u: 1, komp: 1 }, 10, 'bronast'], [{ ok: true, n: 8, u: 9, komp: 1, spomin: 1 }, 20, 'bronast'], [{ ok: false, n: 3, u: 1 }, 0, null]].forEach(([r, t, z]) => preveri(N.tocke(r) === t && N.zig(N.tocke(r)) === z, `točke ${JSON.stringify(r)}: ${N.tocke(r)}, ${N.zig(N.tocke(r))}`));

const tocka = k => P[k].ll || poK.get(k).ll, km = (a, b) => d3.geoDistance([tocka(a)[1], tocka(a)[0]], [tocka(b)[1], tocka(b)[0]]) * 6371;
const top = (u, c) => N.TOPLOTA[N.toplota(km(u, c), sos.get(u).has(c))].ime;
[['at', 'ch', 'Vroče'], ['si', 'ch', 'Vroče'], ['pl', 'ch', 'Toplo'], ['pt', 'ch', 'Hladno'], ['is', 'ch', 'Ledeno'], ['ru', 'ch', 'Ledeno'], ['fi', 'gr', 'Ledeno'], ['fi', 'ee', 'Vroče']].forEach(([u, c, t]) => preveri(top(u, c) === t, `kompas ${u} → ${c}: ${top(u, c)} (${Math.round(km(u, c))} km), pričakovano ${t}`));
const deli = {}; ISK.forEach(c => EVR.forEach(u => { if (u !== c) deli[top(u, c)] = (deli[top(u, c)] || 0) + 1; }));

console.log(`\nDržav s karticami: ${EVR.length}, iskanih: ${ISK.length}, primerjav: ${parov}, vprašanj za spomin: ${vpr}`);
console.log('Kompas, vsi pari: ' + Object.entries(deli).map(([a, b]) => `${a} ${Math.round(b / (ISK.length * 46) * 100)} %`).join(', '));
console.log(napak ? `\nNAPAK: ${napak}` : '\nVse je v redu.'); process.exit(napak ? 1 : 0);
