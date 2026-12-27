/* Preveri podatke igre Skrivnostna država (js/zemljevid-namigi.js): node orodja/preveri_namige.js  (z --vse izpiše tudi besedila namigov)
   1. vsaka država Evrope v igri ima vse podatke; 2. sosede z zemljevida so enake preverjenemu seznamu;
   3. za vsako iskano državo izpiše, koliko od 47 držav še ustreza po vsakem namigu; na koncu mora ostati ena sama;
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
  N.VRSTE.forEach(v => preveri(!/undefined|NaN|null/.test(v.namig(k)), `${k}: namig ${v.id}: ${v.namig(k)}`));
});
preveri(new Set(ISK).size === ISK.length && ISK.every(k => EVR.includes(k)), 'seznam iskanih držav');

preveri(new Set(EVR.map(N.znan)).size === EVR.length, 'znamenitost se ponovi');
// besedilo namiga ne sme vsebovati imena iskane države; 3. namig (soseda) ga sme samo, če ime vsebuje ime sosede
const NV = N.VRSTE.length, poNamigih = Array(NV).fill(0);
console.log('Koliko držav še ustreza po namigu 1–' + NV + ' (' + N.VRSTE.map(v => v.ime.toLowerCase()).join(', ') + ')');
ISK.slice().sort((a, b) => poK.get(a).sl.localeCompare(poK.get(b).sl, 'sl')).forEach(k => {
  let ost = EVR, kdaj = 0; const n = [], ime = poK.get(k).sl;
  N.VRSTE.forEach((v, i) => { ost = ost.filter(x => v.ustreza(x, k)); n.push(ost.length); if (ost.length === 1 && !kdaj) kdaj = i + 1;
    preveri(v.ustreza(k, k), `${k}: namig ${v.id} ne velja za iskano državo`); preveri(!v.namig(k).includes(ime), `${k}: namig ${v.id} izda ime`); });
  preveri(ost.length === 1 && ost[0] === k, `${k}: namigi ne določijo ene države (${ost})`);
  poNamigih[kdaj - 1]++;
  console.log(`  ${ime.padEnd(22)} ${n.map(x => String(x).padStart(2)).join(' → ')}   ${N.VRSTE[2].namig(k)}`);
  if (process.argv.includes('--vse')) console.log('      ' + N.VRSTE.map(v => v.namig(k).replace(/<[^>]+>/g, '')).join('\n      '));
});

// razpon v namigu in število na kartici se morata ujemati
EVR.forEach(k => { const m = N.prebKartica(k).match(/približno (\d+)\u2011krat/), h = N.VRSTE[1].namig(k), r = h.match(/(\d+)\u2011 do (\d+)/), v = h.match(/več kot (\d+)/), d = h.match(/največ (\d+)/); if (m) preveri(d ? +m[1] <= +d[1] : r ? +m[1] >= +r[1] && +m[1] <= +r[2] : v && +m[1] > +v[1], `${k}: kartica ${m[0]}, namig ${h}`); });

let parov = 0;
ISK.forEach(c => EVR.filter(u => u !== c).forEach(u => N.VRSTE.forEach((v, i) => { parov++; const r = N.primerjaj(i, u, c); r.forEach(x => preveri(typeof x.ok === 'boolean' && !/undefined|NaN|null/.test(x.t), `${u}/${c}: ${x.t}`));
  preveri(r.every(x => x.ok) === v.ustreza(u, c), `${u}/${c}: ${v.id} se ne sklada z namigom`); })));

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
console.log('Ena sama država ostane po namigu 1–' + NV + ' (število držav): ' + poNamigih.join(', '));
console.log('Kompas, vsi pari: ' + Object.entries(deli).map(([a, b]) => `${a} ${Math.round(b / (ISK.length * 46) * 100)} %`).join(', '));
console.log(napak ? `\nNAPAK: ${napak}` : '\nVse je v redu.'); process.exit(napak ? 1 : 0);
