/* Preveri podatke igre Skrivnostna država (js/zemljevid-namigi.js): node orodja/preveri_namige.js  (z --vse izpiše tudi besedila namigov)
   1. vsaka država Evrope v igri ima vse podatke; 2. sosede z zemljevida so enake preverjenemu seznamu;
   3. lastnosti (morja, EU, zastave ...) so med seboj skladne; 4. vsak namig velja za iskano državo in ima razlago za druge;
   5. odigra 200 iger na državo z različnim znanjem: vsaka se mora končati, nov namig mora izločiti zadnjo državo (--igre izpiše zglede);
   6. države dneva: tri različne, prva za vse enaka, najprej nerešene; 7. točke in žigi. */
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

// lastnosti: samo znane kode, brez prekrivanja, skladne s posebno potjo »Evropska unija« in z obalami
const LAST = require(js('zemljevid-namigi.js')).NAMIGI_LASTNOSTI, ko = s => s.split(' ').filter(Boolean);
Object.entries(LAST).forEach(([id, l]) => { const a = ko(l.da), m = ko(l.morda); preveri([...a, ...m].every(k => P[k]) && new Set([...a, ...m]).size === a.length + m.length, 'lastnost ' + id); });
const potEU = fs.readFileSync(js('zemljevid-novo.js'), 'utf8').match(/id: 'eu'.*? k: '([^']+)'/)[1];
preveri(ko(potEU).sort().join() === ko(LAST.eu.da).sort().join(), 'Evropska unija se ne ujema s posebno potjo');
['baltik', 'jadran', 'crno', 'severno', 'atlantik', 'otok'].forEach(id => preveri(ko(LAST[id].da).every(k => P[k].morje), id + ': država brez morja'));
[['baltik', /Baltsk/], ['jadran', /Jadransk/], ['crno', /Črno/], ['atlantik', /Atlantsk/]].forEach(([id, re]) => EVR.forEach(k => { if (re.test(P[k].morje)) preveri(ko(LAST[id].da).includes(k), `${id}: manjka ${k}`); }));
preveri(new Set(ISK.map(k => P[k].fora)).size === ISK.length && ISK.every(k => P[k].fora), 'zabavni namig manjka ali se ponovi');

/* besedila vseh namigov in razlag */
let namigov = 0;
ISK.forEach(c => { const ime = poK.get(c).sl; if (process.argv.includes('--vse')) console.log('\n' + ime);
  [...N.siroki(c), ...N.ozki(c), { id: 'mesto', x: null }].forEach(h => { const b = N.besedilo(h, c); namigov++; if (process.argv.includes('--vse')) console.log('   ' + b.replace(/<[^>]+>/g, ''));
    preveri(b && !/undefined|null/.test(b) && !b.includes(ime) && N.ikona(h), `${c}: namig »${b}«`); preveri(N.ustreza(h, c, c), `${c}: ${N.kljuc(h)} ne velja za iskano`);
    EVR.forEach(u => { if (u !== c && !N.ustreza(h, u, c)) preveri(!/undefined|null/.test(N.zakaj(h, u, c)), `${u}/${c}: ${N.zakaj(h, u, c)}`); }); }); });

/* odigra igre: znalec se dotika samo držav, ki ustrezajo; začetnik se v polovici primerov dotakne katerekoli države. Obe igri se morata končati. */
function odigraj(c, znanje, nak) {
  let odkriti = [N.naslednji(c, {}, nak)], videni = odkriti.map(N.kljuc), poskusi = [], dotikov = 0, napak = 0, prvi = EVR.filter(u => N.ustreza(odkriti[0], u, c)).length;
  for (;;) {
    const prosti = EVR.filter(u => !poskusi.includes(u)), dobri = prosti.filter(u => odkriti.every(h => N.ustreza(h, u, c))), izb = nak() < znanje ? dobri : prosti, u = izb[Math.floor(nak() * izb.length)];
    dotikov++; preveri(dobri.includes(c), c + ': namigi ne dovolijo iskane države'); if (u === c) return { dotikov, napak, prvi, odkriti };
    poskusi.push(u);
    if (dobri.includes(u)) { const h = N.naslednji(c, { odkriti, zadnja: u, poskusi, videni }, nak); preveri(h, c + ': zmanjkalo je namigov');
      if (h) { preveri(!odkriti.map(N.kljuc).includes(N.kljuc(h)), c + ': namig se ponovi'); preveri(!N.ustreza(h, u, c), `${c}: nov namig ${N.kljuc(h)} ne izloči ${u}`); odkriti = [...odkriti, h]; videni.push(N.kljuc(h)); } }
    else { napak++; if (odkriti.length > 1) odkriti = odkriti.slice(0, -1); }
  }
}
const stat = (z, ime) => { const v = []; ISK.forEach(c => { const nak = N.seme(ime + c); for (let i = 0; i < 200; i++) v.push(odigraj(c, z, nak)); }); const p = f => (v.reduce((a, x) => a + f(x), 0) / v.length).toFixed(1), s = v.map(x => x.dotikov).sort((a, b) => a - b);
  console.log(`${ime}: dotikov ${p(x => x.dotikov)} (največ ${s[s.length - 1]}, 9 od 10 iger do ${s[Math.floor(s.length * .9)]}), napak ${p(x => x.napak)}, namigov na koncu ${p(x => x.odkriti.length)}, prvi namig velja za ${p(x => x.prvi)} držav`); return v; };
const zn = stat(1, 'Kdor vedno izbere državo, ki ustreza'); preveri(zn.every(x => !x.napak), 'znalec je dobil napako'); stat(.75, 'Eden od štirih dotikov na slepo'); stat(.5, 'Vsak drugi dotik na slepo');
if (process.argv.includes('--igre')) ISK.slice(0, 37).forEach(c => { const g = odigraj(c, 1, N.seme('zgled' + c)); console.log(`  ${poK.get(c).sl}: ` + g.odkriti.map(h => N.besedilo(h, c).replace(/<[^>]+>/g, '')).join(' → ')); });

const razl = new Set(), skupne = [];
for (let t = Date.UTC(2026, 11, 27), i = 0; i < 1500; i++, t += 864e5) { const kl = new Date(t).toISOString().slice(0, 10), a = N.drzaveDneva(kl, 'a'), b = N.drzaveDneva(kl, 'b');
  preveri([a, b].every(p => p.length === 3 && new Set(p).size === 3 && p.every(k => ISK.includes(k))) && a[0] === b[0] && a.join() === N.drzaveDneva(kl, 'a').join(), `države dneva ${kl}: ${a} | ${b}`);
  if (a.slice(1).join() !== b.slice(1).join()) razl.add(kl); skupne.push(a[0]); }
preveri(razl.size > 1450, 'različna otroka imata prevečkrat isti državi'); preveri(new Set(skupne).size === ISK.length, 'skupna država ne kroži skozi vse');
{ const res = ISK.slice(0, 35), p = N.drzaveDneva('2027-01-04', 'a', res); preveri(ISK.slice(35).filter(k => k !== p[0]).every(k => p.includes(k)), 'nerešene niso prve: ' + p); }

[[0, 100, 'zlat'], [1, 85, 'zlat'], [2, 70, 'zlat'], [3, 55, 'srebrn'], [4, 40, 'srebrn'], [5, 25, 'bronast'], [6, 20, 'bronast'], [60, 20, 'bronast']].forEach(([u, t, z]) => { const r = N.zapis('ch', true, u); preveri(N.tocke(r) === t && N.zig(t) === z && r.u <= 46, `točke pri ${u} napakah: ${N.tocke(r)}`); });
preveri(N.tocke(N.zapis('ch', false, 1)) === 0 && N.tocke({ ok: true, n: 8, u: 1, komp: true }) === 10 && N.tocke({ ok: true, n: 5, u: 1, spomin: true }) === 55, 'predana država ali stari zapis');

console.log(`\nDržav s karticami: ${EVR.length}, iskanih: ${ISK.length}, namigov: ${namigov}`);
console.log(napak ? `\nNAPAK: ${napak}` : '\nVse je v redu.'); process.exit(napak ? 1 : 0);
