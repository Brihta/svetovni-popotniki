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
const SV = require(js('zemljevid-namigi-svet.js')).NAMIGI_SVET;
let napak = 0; const preveri = (ok, t) => { if (!ok) { napak++; console.log('✗ ' + t); } };

const poK = new Map(DRZ.map(d => [d.k, d])), poId = new Map(DRZ.map(d => [d.id, d])), ZDR = { Somaliland: 'so', 'N. Cyprus': 'cy', Kosovo: 'xk' };
const zaObliko = g => ZDR[g.properties.name] ? poK.get(ZDR[g.properties.name]) : poId.get(g.id);
const gs = TOPO.objects.countries.geometries, sos = new Map(DRZ.map(d => [d.k, new Set()]));
topojson.neighbors(gs).forEach((n, i) => { const a = zaObliko(gs[i]); if (a) n.forEach(j => { const b = zaObliko(gs[j]); if (b && b !== a && !(P[a.k] && P[a.k].brez || []).includes(b.k) && !(SV.brez[a.k] || '').split(' ').includes(b.k)) sos.get(a.k).add(b.k); }); });
N.nastavi(k => poK.get(k), k => sos.get(k), DRZ.map(d => d.k), SV);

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

// svet: kode obstajajo, brez prekrivanja; EU in evropske obale enake kot v Evropi; poloble pokrijejo vse
{ const lst = { ...SV.lastnosti, ...SV.pokrajine }; Object.entries(lst).forEach(([id, l]) => { const a = ko(l.da || ''), m = ko(l.morda); preveri([...a, ...m].every(k => poK.has(k)) && new Set([...a, ...m]).size === a.length + m.length, `svet, lastnost ${id}: ${[...a, ...m].filter((k, i, x) => !poK.has(k) || x.indexOf(k) !== i)}`); });
  preveri(ko(SV.lastnosti.eu.da).sort().join() === ko(LAST.eu.da).sort().join(), 'svet: EU'); EVR.forEach(k => preveri(ko(SV.brezMorja).includes(k) === !P[k].morje, 'svet: morje ' + k));
  const brezM = ko(SV.brezMorja); ['atlantik', 'pacifik', 'indijski', 'karibsko', 'sredozemsko', 'rdece', 'otok'].forEach(id => preveri(ko(SV.lastnosti[id].da).every(k => !brezM.includes(k)), `svet, ${id}: država brez morja`));
  DRZ.forEach(d => { if (!d.c.includes('Evropa') && !brezM.includes(d.k) && !ko(SV.kaspijske).includes(d.k)) preveri(['atlantik', 'pacifik', 'indijski', 'karibsko', 'sredozemsko', 'rdece', 'crno'].some(id => ko(SV.lastnosti[id].da + ' ' + SV.lastnosti[id].morda).includes(d.k)), 'svet: nobena obala: ' + d.k); });
  ['rdeca', 'atlantik', 'otok'].forEach(id => EVR.forEach(k => { const a = l => ko(l.morda).includes(k) ? '?' : ko(l.da).includes(k); const x = a(LAST[id]), y = a(SV.lastnosti[id]); preveri(x === y || x === '?' || y === '?', `${id}: Evropa in svet se razlikujeta: ${k}`); }));
  const pok = DRZ.filter(d => /Afrika|Azija/.test(d.c[0]) && Object.values(SV.pokrajine).filter(p => ko(p.da + ' ' + p.morda).includes(d.k)).length === 0); preveri(!pok.length, 'brez pokrajine: ' + pok.map(d => d.k));
  Object.keys(SV.fora).forEach(k => preveri(!EVR.includes(k) || k === 'tr', 'fora za evropsko državo ' + k)); preveri(new Set(Object.values(SV.fora)).size === Object.keys(SV.fora).length, 'fora se ponovi'); }

/* besedila vseh namigov in razlag; v razlagi in namigu ne sme biti imena iskane države ali njegovega korena */
let namigov = 0; const OBM = ['Evropa', 'svet'];
const koren = k => poK.get(k).sl.split(' ').filter(b => b.length > 3 && !/^(Severna|Južna|Vzhodni|Nova|Velika|republika|otoki|Obala|obala|Združen|Demokratična|Združene|Združeni|države|kraljestvo|Združeno|Srednjeafriška|Slonokoščena)$/.test(b)).map(b => b.slice(0, 5).toLowerCase());
OBM.forEach(o => { const U = N.obmocje(o); U.iskane.forEach(c => { const ime = poK.get(c).sl, sirokiN = N.siroki(c); if (process.argv.includes('--vse')) console.log(`\n${o} · ${ime}`);
  preveri(N.fora(c), 'brez zabavnega namiga: ' + c);
  [...sirokiN, ...N.ozki(c), { id: 'mesto', x: null }].forEach(h => { const b = N.besedilo(h, c), g = b && b.replace(/<[^>]+>/g, ''); namigov++; if (process.argv.includes('--vse')) console.log('   ' + g);
    preveri(b && !/undefined|null/.test(b) && !new RegExp(`${ime}(?!\\p{L})`, 'u').test(b) && N.ikona(h), `${o}/${c}: namig »${b}«`); if (h.id === 'fora') preveri(!koren(c).some(x => g.toLowerCase().includes(x)), `${c}: namig izda ime: ${g}`);
    preveri(N.ustreza(h, c, c), `${c}: ${N.kljuc(h)} ne velja za iskano`);
    U.VSE.forEach(u => { if (u !== c && !N.ustreza(h, u, c)) { const z = N.zakaj(h, u, c); preveri(!/undefined|null/.test(z), `${u}/${c}: ${z}`); } }); }); }); });

/* odigra igre: znalec se dotika samo držav, ki ustrezajo; začetnik se v polovici primerov dotakne katerekoli države. Obe igri se morata končati. */
function odigraj(U, c, znanje, nak) {
  let odkriti = [N.naslednji(c, {}, nak)], videni = odkriti.map(N.kljuc), poskusi = [], dotikov = 0, napak = 0; const VSE = U.VSE, prvi = VSE.filter(u => N.ustreza(odkriti[0], u, c)).length;
  for (;;) {
    const prosti = VSE.filter(u => !poskusi.includes(u)), dobri = prosti.filter(u => odkriti.every(h => N.ustreza(h, u, c))), izb = nak() < znanje ? dobri : prosti, u = izb[Math.floor(nak() * izb.length)];
    dotikov++; preveri(dobri.includes(c), c + ': namigi ne dovolijo iskane države'); if (u === c) return { dotikov, napak, prvi, odkriti };
    poskusi.push(u);
    if (dobri.includes(u)) { const h = N.naslednji(c, { odkriti, zadnja: u, poskusi, videni }, nak); preveri(h, c + ': zmanjkalo je namigov');
      if (h) { preveri(!odkriti.map(N.kljuc).includes(N.kljuc(h)), c + ': namig se ponovi'); preveri(!N.ustreza(h, u, c), `${c}: nov namig ${N.kljuc(h)} ne izloči ${u}`); odkriti = [...odkriti, h]; videni.push(N.kljuc(h)); } }
    else { napak++; if (odkriti.length > 1) odkriti = odkriti.slice(0, -1); }
  }
}
const stat = (o, z, ime) => { const U = N.obmocje(o), v = [], krat = o === 'svet' ? 60 : 100; U.iskane.forEach(c => { const nak = N.seme(ime + c); for (let i = 0; i < krat; i++) v.push(odigraj(U, c, z, nak)); }); const p = f => (v.reduce((a, x) => a + f(x), 0) / v.length).toFixed(1), s = v.map(x => x.dotikov).sort((a, b) => a - b);
  console.log(`${ime}: dotikov ${p(x => x.dotikov)} (največ ${s[s.length - 1]}, 9 od 10 iger do ${s[Math.floor(s.length * .9)]}), napak ${p(x => x.napak)}, namigov na koncu ${p(x => x.odkriti.length)}, prvi namig velja za ${p(x => x.prvi)} držav`); return v; };
OBM.forEach(o => { const zn = stat(o, 1, `${o}, znalec`); preveri(zn.every(x => !x.napak), 'znalec je dobil napako'); stat(o, .5, `${o}, vsak drugi dotik na slepo`); });
if (process.argv.includes('--igre')) { const U = N.obmocje('svet'); U.iskane.forEach(c => { const g = odigraj(U, c, 1, N.seme('zgled' + c)); console.log(`  ${poK.get(c).sl}: ` + g.odkriti.map(h => N.besedilo(h, c).replace(/<[^>]+>/g, '')).join(' → ')); }); }
{ const U = N.obmocje('svet'), nak = N.seme('izbor'), st = {}; for (let i = 0; i < 3000; i++) { const a = N.izberi(nak); preveri(new Set(a.map(N.celina)).size === 3 && a.every(k => U.iskane.includes(k)), 'izbor sveta ' + a); a.forEach(k => st[N.celina(k)] = (st[N.celina(k)] || 0) + 1); } console.log('Iskanih na svetu: ' + U.iskane.length + '; celine v vaji: ' + Object.entries(st).map(([a, b]) => `${a} ${Math.round(b / 90)} %`).join(', ')); }
// žigi: 163 držav; Cel svet najprej izbira države brez žiga, s treh celin, dokler tam še manjkajo; ves album se napolni brez ponovitev
{ const Z = N.zaZige(), nak = N.seme('zigi'); preveri(Z.length === 163 && new Set(Z).size === 163, 'držav z žigom ni 163'); N.obmocje('svet'); let najvec = 0;
  for (let i = 0; i < 200; i++) { const ima = []; let iger = 0; while (ima.length < 163 && iger < 100) { iger++; const manjka = Z.filter(k => !ima.includes(k)), a = N.izberi(nak, ima), novih = a.filter(k => !ima.includes(k)).length;
      preveri(new Set(a).size === 3 && novih === Math.min(3, manjka.length), 'Cel svet: država z žigom, čeprav jih še manjka'); preveri(new Set(manjka.map(N.celina)).size < 3 || new Set(a.map(N.celina)).size === 3, 'Cel svet: celina se ponovi prezgodaj'); ima.push(...a.filter(k => !ima.includes(k))); }
    najvec = Math.max(najvec, iger); }
  preveri(new Set(N.izberi(nak, Z).map(N.celina)).size === 3, 'Cel svet pri polnem albumu'); console.log(`Poln album: ${najvec} iger Cel svet, če otrok najde vse`);
  // seznam v SQL (repozitorij sola, če je zraven) mora biti enak
  const sql = path.join(__dirname, '..', '..', 'sola', 'supabase_zemljevid_svet_zigi.sql');
  if (fs.existsSync(sql)) { const m = fs.readFileSync(sql, 'utf8').match(/regexp_split_to_array\(\s*'([^']+)'/); preveri(m && m[1].split(/\s+/).sort().join() === Z.slice().sort().join(), 'seznam držav v SQL ni enak seznamu v igri'); } }
N.obmocje('Evropa');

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
