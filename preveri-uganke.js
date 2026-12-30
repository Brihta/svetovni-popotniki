/* Preverjanje ugank Čez meje: node preveri-uganke.js [koliko na stopnjo in področje]. Neodvisno od igre prešteje rešitve z iskanjem v širino po vseh poteh. */
const fs = require('fs'), vm = require('vm'), K = +process.argv[2] || 60, ctx = { console, module: undefined, window: {} }; vm.createContext(ctx);
const beri = f => fs.readFileSync(__dirname + '/js/' + f, 'utf8');
vm.runInContext(['topojson-client.min.js', 'svet-50m.js', 'igra-podatki.js', 'zemljevid-namigi.js', 'zemljevid-namigi-svet.js', 'zemljevid-uganke.js'].map(beri).join('\n;\n') + `
;var PO_K = new Map(IGRA_DRZAVE.map(d => [d.k, d])), PO_ID = new Map(IGRA_DRZAVE.map(d => [d.id, d])); this.U = UGANKE; this.NP = NAMIGI_PODATKI; this.NS = NAMIGI_SVET; this.IG = IGRA_DRZAVE; this.TOPO = SVET_TOPO; this.TJ = topojson; this.PO_K = PO_K;`, ctx);
const { U, NP, NS, IG, TOPO, TJ, PO_K } = ctx, poId = new Map(IG.map(d => [d.id, d])), M = new Map();
const gs = TOPO.objects.countries.geometries, ns = TJ.neighbors(gs), dz = x => poId.get(String(x.id).padStart(3, '0')) || IG.find(d => d.id === (x.properties && x.properties.name)) || (x.properties && x.properties.name === 'Kosovo' ? PO_K.get('xk') : null);
const brez = k => [...(NP[k] && NP[k].brez || []), ...(NS.brez[k] || '').split(' ')];
gs.forEach((x, i) => { const a = dz(x); if (!a) return; ns[i].forEach(j => { const b = dz(gs[j]); if (!b || a === b || brez(a.k).includes(b.k) || brez(b.k).includes(a.k)) return; if (!M.has(a.k)) M.set(a.k, new Set()); M.get(a.k).add(b.k); }); });
const POD = [['cm-ev', ['Evropa']], ['cm-az', ['Azija']], ['cm-af', ['Afrika']], ['cm-am', ['Severna Amerika', 'Južna Amerika']]].map(([id, c]) => ({ id, k: new Set(IG.filter(d => c.some(x => d.c.includes(x)) && M.has(d.k)).map(d => d.k)) }));
const zrno = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let slabe = 0, vseh = 0, najd = 0; const ime = k => PO_K.get(k).sl;
for (const p of POD) for (const st of U.STOPNJE) {
  let nic = 0, res = {}, dol = {}, pr = {}, vz = null; const razl = new Set();
  for (let i = 0; i < K; i++) {
    const t0 = Date.now(), u = U.ustvari(p, st, M, zrno(i * 7919 + st.i * 101 + p.id.charCodeAt(3))); najd = Math.max(najd, Date.now() - t0); if (!u) { nic++; continue; } vseh++;
    /* neodvisno: v širino vse poti do n mej, ocena s preveri() */
    let plast = [[u.z]], st1 = 0, sporne = 0; for (let k = 1; k <= u.n; k++) { const nov = []; for (const t of plast) for (const b of M.get(t.at(-1))) { if (!p.k.has(b) || t.includes(b)) continue; const q = [...t, b]; if (b === u.c) { if (U.preveri(u, q).prav) { st1++; if (q.slice(1, -1).some(x => u.prepovedi.some(id => U.POD.get(id).v(x) === null))) sporne++; } } else if (!U.krsi(u, b).length) nov.push(q); } plast = nov; }
    const napake = []; if (st1 !== u.stResitev) napake.push(`rešitev ${st1} ≠ ${u.stResitev}`); if (sporne) napake.push('sporna'); if (!U.preveri(u, u.resitev).prav) napake.push('rešitev ne drži'); if (U.preveri(u, u.past).prav) napake.push('past je pravilna'); if (u.past.length - 1 >= u.n) napake.push('past ni krajša');
    if (napake.length) { slabe++; console.log('SLABA', p.id, st.i, i, napake.join(', '), JSON.stringify(u)); }
    res[u.stResitev] = (res[u.stResitev] || 0) + 1; dol[u.n] = (dol[u.n] || 0) + 1; u.prepovedi.forEach(x => pr[x] = (pr[x] || 0) + 1); razl.add(u.z + u.c + u.prepovedi + u.postanki.map(x => x.k)); vz = vz || u;
  }
  console.log(`${p.id} ${st.ime}: brez uganke ${nic}, različnih ${razl.size}, rešitev ${JSON.stringify(res)}, mej ${JSON.stringify(dol)}, vrst pravil ${Object.keys(pr).length}`);
  if (vz) console.log(`   ${ime(vz.z)} → ${vz.ciljNamig || ime(vz.c)}, ${vz.natanko ? 'natanko' : 'največ'} ${vz.n} | ${vz.prepovedi.map(x => U.POD.get(x).t.replace(/<\/?b>/g, '')).join(' ')} | ${vz.postanki.map(x => x.t.replace(/<\/?b>/g, '')).join(' + ')} | ${vz.resitev.map(ime).join(' → ')} | past: ${vz.past.map(ime).join(' → ')}`);
}
console.log(`ugank ${vseh}, slabih ${slabe}, najdlje ${najd} ms`); process.exit(slabe ? 1 : 0);
