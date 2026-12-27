/* Preveri podatke igre Skrivnostne države (js/zemljevid-namigi.js): node orodja/preveri_namige.js  (z --vse izpiše namige vseh iskanih držav)
   1. vsaka država Evrope v igri ima vse podatke; 2. sosede z zemljevida so enake preverjenemu seznamu;
   3. namigi (po vseh šestih) določijo natanko eno od 47 držav; 4. primer dneva ima pet različnih iskanih držav;
   5. besedila povratnih informacij se sestavijo za vse pare; 6. smer in merilnik za znane primere. */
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
  preveri(p.rod && p.pr > 0 && typeof p.morje === 'string' && p.jez && p.jez.length && p.jez.every(Boolean) && p.vrh && p.vrh[0] && p.vrh[1] > 0 && p.vrh[1] < 6000, k + ': manjka podatek');
  preveri(poK.get(k).p && ZAN[k] && fs.existsSync(path.join(__dirname, '..', 'assets', 'zastave', k + '.svg')), k + ': manjka glavno mesto, zanimivost ali zastava');
  preveri([...sos.get(k)].sort().join(' ') === SOSEDE[k], `${k}: sosede z zemljevida (${[...sos.get(k)].sort().join(' ')}) niso ${SOSEDE[k]}`);
  N.VRSTE.forEach(v => preveri(!/undefined|NaN|null/.test(v.namig(k)), `${k}: namig ${v.id}: ${v.namig(k)}`));
});
preveri(new Set(ISK).size === ISK.length && ISK.every(k => EVR.includes(k)), 'seznam iskanih držav');

const poNamigih = [0, 0, 0, 0, 0, 0];
ISK.forEach(k => {
  let ost = EVR, kdaj = 0; const n = [];
  N.VRSTE.forEach((v, i) => { ost = ost.filter(x => v.kljuc(x) === v.kljuc(k)); n.push(ost.length); if (ost.length === 1 && !kdaj) kdaj = i + 1; });
  preveri(ost.length === 1 && ost[0] === k, `${k}: namigi ne določijo ene države (${ost})`);
  poNamigih[kdaj - 1]++;
  if (process.argv.includes('--vse')) console.log(`\n${poK.get(k).sl}  (ostane držav: ${n.join(' → ')})\n  ` + N.VRSTE.map(v => v.namig(k)).join('\n  '));
});

let parov = 0;
ISK.forEach(c => EVR.filter(u => u !== c).forEach(u => N.VRSTE.forEach((v, i) => { parov++; N.primerjaj(i, u, c).forEach(r => preveri(typeof r.ok === 'boolean' && !/undefined|NaN|null/.test(r.t), `${u}/${c}: ${r.t}`));
  preveri(N.primerjaj(i, u, c).every(r => r.ok) === (v.kljuc(u) === v.kljuc(c)), `${u}/${c}: ${v.id} se ne sklada s ključem`); })));

for (let t = Date.UTC(2026, 11, 27), i = 0; i < 1500; i++, t += 864e5) { const kl = new Date(t).toISOString().slice(0, 10), p = N.primerDneva(kl);
  preveri(p.length === 5 && new Set(p).size === 5 && p.every(k => ISK.includes(k)), `primer dneva ${kl}: ${p}`); }

const tocka = k => P[k].ll || poK.get(k).ll, km = (a, b) => d3.geoDistance([tocka(a)[1], tocka(a)[0]], [tocka(b)[1], tocka(b)[0]]) * 6371;
const top = (u, c) => N.TOPLOTA[N.toplota(km(u, c), sos.get(u).has(c))].ime;
[['at', 'ch', 'Vroče'], ['si', 'ch', 'Vroče'], ['pl', 'ch', 'Toplo'], ['pt', 'ch', 'Hladno'], ['is', 'ch', 'Ledeno'], ['ru', 'ch', 'Ledeno'], ['fi', 'gr', 'Ledeno'], ['fi', 'ee', 'Vroče']].forEach(([u, c, t]) => preveri(top(u, c) === t, `merilnik ${u} → ${c}: ${top(u, c)} (${Math.round(km(u, c))} km), pričakovano ${t}`));
const deli = {}; ISK.forEach(c => EVR.forEach(u => { if (u !== c) deli[top(u, c)] = (deli[top(u, c)] || 0) + 1; }));

console.log(`\nDržav s karticami: ${EVR.length}, iskanih: ${ISK.length}, primerjav: ${parov}`);
console.log('Ena sama država ostane po namigu 1–6 (število držav): ' + poNamigih.join(', '));
console.log('Merilnik, vsi pari: ' + Object.entries(deli).map(([a, b]) => `${a} ${Math.round(b / (ISK.length * 46) * 100)} %`).join(', '));
console.log(napak ? `\nNAPAK: ${napak}` : '\nVse je v redu.'); process.exit(napak ? 1 : 0);
