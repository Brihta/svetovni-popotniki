/* Zemljevid sveta: glasba tekmovanja (Claudio, 31. 12. 2026). Vse je zloženo tukaj z Web Audio, brez zvočnih datotek in brez tujih pesmi.
   meni  = živahna skladba za izbiro tekme in za konec tekme
   odst  = odštevanje 3, 2, 1: naraščajoč šum in bobni, ki se iztečejo v Start!
   dirka = mehek, tih ritem med tekmo; vsakih 8 taktov se zamenjajo akordi, vzorec in glasbila, vsakih 32 taktov lega
   Stran pove samo, kaj naj igra: TGLASBA.nastavi('meni' | 'odst' | 'dirka' | null). Gumb ♫, skrit zavihek in prvi dotik ureja ta datoteka.
   Glasnosti so izmerjene glede na zvok pravilnega odgovora (README, Tekmovanje). */
'use strict';
const TGLASBA = (() => {
const GLASNOST = { meni: .34, odst: .3, dirka: .22 }, TEMPO = { meni: 126, dirka: 110 };
const hz = m => 440 * 2 ** ((m - 69) / 12);

/* ============ glasbila (c = zvočni kontekst, b = izhod skladbe, t = čas) ============ */
const sumi = new WeakMap();
function sum(c) {
  if (!sumi.has(c)) { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; sumi.set(c, b); }
  return sumi.get(c);
}
function ovoj(c, t, dolz, glas, napad) {
  const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(glas, t + napad); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(dolz, napad + .01)); return g;
}
function nota(c, b, m, t, dolz, glas, oblika, filt, napad = .006) {
  const o = c.createOscillator(), g = ovoj(c, t, dolz, glas, napad); o.type = oblika; o.frequency.value = hz(m);
  if (filt) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(filt, t); f.frequency.exponentialRampToValueAtTime(filt * .45, t + dolz); o.connect(f).connect(g); } else o.connect(g);
  g.connect(b); o.start(t); o.stop(t + dolz + .03);
}
function boben(c, b, t, glas, od, dol, dolz) {
  const o = c.createOscillator(), g = ovoj(c, t, dolz, glas, .003); o.frequency.setValueAtTime(od, t); o.frequency.exponentialRampToValueAtTime(dol, t + dolz * .5);
  o.connect(g).connect(b); o.start(t); o.stop(t + dolz + .03);
}
function sumek(c, b, t, dolz, glas, vrsta, f, q = .7) {
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = ovoj(c, t, dolz, glas, .002); s.buffer = sum(c); fl.type = vrsta; fl.frequency.value = f; fl.Q.value = q;
  s.connect(fl).connect(g).connect(b); s.start(t, Math.random() * .5, dolz + .05);
}

/* ============ skladba menija: 16 taktov, C-dur ============ */
const M_AK = [[48, 'dur'], [43, 'dur'], [45, 'mol'], [41, 'dur'], [48, 'dur'], [43, 'dur'], [41, 'dur'], [43, 'dur'],
              [45, 'mol'], [41, 'dur'], [48, 'dur'], [43, 'dur'], [45, 'mol'], [41, 'dur'], [43, 'dur'], [43, 'dur']];
/* melodija po taktih: [šestnajstinka, ton, dolžina v šestnajstinkah] */
const M_MEL = [
  [[0, 67, 2], [3, 72, 2], [6, 76, 2], [8, 79, 4], [12, 76, 2], [14, 74, 2]],
  [[0, 74, 3], [3, 71, 2], [6, 74, 2], [8, 79, 6]],
  [[0, 81, 3], [3, 79, 2], [6, 76, 2], [8, 72, 3], [12, 74, 2], [14, 76, 2]],
  [[0, 77, 3], [3, 76, 2], [6, 72, 2], [8, 69, 4], [12, 72, 2], [14, 74, 2]],
  [[0, 67, 2], [3, 72, 2], [6, 76, 2], [8, 79, 4], [12, 76, 2], [14, 74, 2]],
  [[0, 74, 3], [3, 71, 2], [6, 74, 2], [8, 79, 6]],
  [[0, 81, 2], [2, 81, 2], [4, 79, 2], [6, 77, 2], [8, 76, 3], [11, 77, 3], [14, 76, 2]],
  [[0, 74, 4], [6, 71, 2], [8, 74, 2], [10, 76, 2], [12, 79, 4]],
  [[0, 76, 2], [2, 76, 2], [6, 74, 2], [8, 72, 4]],
  [[0, 77, 2], [2, 77, 2], [6, 76, 2], [8, 72, 4], [14, 74, 2]],
  [[0, 76, 2], [2, 76, 2], [6, 79, 2], [8, 84, 4]],
  [[0, 83, 3], [3, 79, 2], [6, 74, 6]],
  [[0, 76, 2], [2, 76, 2], [6, 74, 2], [8, 72, 4], [12, 76, 2], [14, 79, 2]],
  [[0, 81, 3], [3, 79, 2], [6, 77, 2], [8, 76, 2], [10, 77, 2], [12, 81, 4]],
  [[0, 79, 2], [3, 79, 2], [6, 79, 2], [8, 81, 2], [11, 81, 2], [14, 83, 2]],
  [[0, 83, 6], [8, 74, 2], [10, 76, 2], [12, 77, 2], [14, 71, 2]]];
function korakMeni(c, b, t, k, s) {
  const st = k % 16, takt = (k >> 4) % 16, [os, vr] = M_AK[takt], terca = vr === 'dur' ? 4 : 3, zadnji = takt % 8 === 7;
  if (st % 4 === 0) boben(c, b, t, .85, 170, 52, .2);
  if (st === 4 || st === 12) { sumek(c, b, t, .13, .42, 'bandpass', 1700, .8); sumek(c, b, t + .012, .1, .25, 'bandpass', 2300, .8); }
  if (zadnji && st > 11) sumek(c, b, t, .08, .16 + (st - 11) * .06, 'bandpass', 2000, .7);
  sumek(c, b, t, st % 4 === 2 ? .1 : .035, st % 4 === 2 ? .2 : .08, 'highpass', 7500);
  // bas: žaga s filtrom, da ga slišiš tudi na zvočniku tablice (višji toni), ne le na velikih zvočnikih
  if ([0, 3, 6, 8, 11, 14].includes(st)) nota(c, b, os + (st === 6 || st === 14 ? 12 : 0), t, s * 2, .34, 'sawtooth', 900);
  if (st % 4 === 2) [12, 12 + terca, 19].forEach(i => nota(c, b, os + i + (os < 45 ? 12 : 0), t, s * 1.6, .1, 'sawtooth', 2400));
  for (const [kd, m, d] of M_MEL[takt]) if (kd === st) { nota(c, b, m, t, s * d * .95 + .05, .24, 'square', 3200); nota(c, b, m + 12, t, s * d * .6 + .04, .07, 'triangle'); }
}

/* ============ ritem med tekmo ============ */
const D_PROG = [[45, 41, 48, 43], [48, 45, 41, 43], [41, 43, 45, 45], [45, 43, 41, 43], [48, 43, 45, 41]];
const D_MOL = { 45: 1 }, D_LEGA = [0, 2, -3, 3, -1];
const D_VZOREC = ['0.1.2.1.0.1.2.1.', '0..1..2...1.2...', '0...2...1..2..1.', '..0.1...2.1.0...', '0.2...1...2.0.1.', '2...1...0...1...', '0..2..1..0..2.1.'];
/* sestava po 8 taktov: b = boben, s = tleskanje, h = šum, p = brenkanje, l = visok odgovor */
const D_SESTAVA = ['bshp', 'bshpl', 'hp', 'bsh', 'bshp', 'bhpl', 'bspl', 'sp', 'bshpl', 'bhp', 'bsh'];
function korakDirka(c, b, t, k, s, zacetek) {
  const st = k % 16, takt = k >> 4, del = takt >> 3, d = del + zacetek, ima = x => !del ? 'bshp'.includes(x) : D_SESTAVA[d % D_SESTAVA.length].includes(x);
  const os = D_PROG[d % D_PROG.length][takt % 4], terca = D_MOL[os] ? 3 : 4, lega = D_LEGA[(del >> 2) % D_LEGA.length], ak = [12, 12 + terca, 19];
  if (ima('b') && (st === 0 || st === 8 || (st === 10 && takt % 2))) boben(c, b, t, .42, 150, 60, .18);
  if (ima('s') && (st === 4 || st === 12)) sumek(c, b, t, .07, .2, 'bandpass', 1500, 1);
  if (ima('h') && st % 2 === 0) sumek(c, b, t, .04, st % 4 === 2 ? .09 : .045, 'highpass', 6500);
  if (st === 0 || st === 6 || (st === 11 && takt % 2 === 0) || (st === 14 && takt % 4 === 3)) nota(c, b, os + lega + (st === 14 ? 7 : 0), t, s * (st ? 2.5 : 4), .34, 'triangle', 0, .012);
  if (st === 0 || st === 6) nota(c, b, os + 24 + lega, t, s * 2.5, .08, 'triangle', 0, .012);
  const z = D_VZOREC[d % D_VZOREC.length][st];
  if (ima('p') && z !== '.') nota(c, b, os + lega + ak[+z], t, s * 2.4, .24, 'triangle', 1600);
  if (ima('l') && takt % 4 === 3 && [8, 11, 14].includes(st)) nota(c, b, os + lega + 12 + [7, 12, 7][(st - 8) / 3], t, s * 3, .08, 'sine');
}

/* ============ odštevanje: 3, 2, 1 pade na 0,15 s, 0,9 s in 1,65 s, Start! na 2,4 s ============ */
function odstej(c, b, t) {
  [.15, .9, 1.65].forEach((x, i) => { boben(c, b, t + x, .8, 150 + i * 25, 60, .28); nota(c, b, 43 + i * 2, t + x, .4, .25, 'sawtooth', 700); });
  for (let i = 0; i < 12; i++) sumek(c, b, t + .9 + i * .125, .07, .06 + i * .02, 'bandpass', 1600 + i * 60, .8);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = sum(c); s.loop = true; f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(350, t + .15); f.frequency.exponentialRampToValueAtTime(5000, t + 2.4);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.02, t + .2); g.gain.exponentialRampToValueAtTime(.3, t + 2.34); g.gain.linearRampToValueAtTime(.0001, t + 2.4);
  s.connect(f).connect(g).connect(b); s.start(t); s.stop(t + 2.45);
}

/* ============ predvajalnik: vedno največ ena skladba ============ */
let zelja = null, odKdaj = 0, zeljaOb = 0, zdaj = null, dotik = false, caka = 0, naVrsti = false, dirkaZac = 0, ctx = null, vklop = () => true;
function utihni(naglo) {
  if (!zdaj) return; const { c, b, ura } = zdaj, t = c.currentTime, d = naglo ? .12 : .35; clearInterval(ura); zdaj = null;
  b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + d); setTimeout(() => b.disconnect(), 900);
}
function zaigraj(kaj, c) {
  const b = c.createGain(), v = GLASNOST[kaj], t = c.currentTime; b.connect(c.destination);
  b.gain.setValueAtTime(0, t); b.gain.linearRampToValueAtTime(v, t + (kaj === 'meni' ? .5 : .03));
  zdaj = { kaj, c, b, ura: 0 };
  if (kaj === 'odst') return odstej(c, b, t);
  const s = 15 / TEMPO[kaj]; let k = 0, cas = t + .05;
  const naprej = () => { while (cas < c.currentTime + .25) { if (cas >= c.currentTime) kaj === 'meni' ? korakMeni(c, b, cas, k, s) : korakDirka(c, b, cas, k, s, dirkaZac); cas += s; k++; } };   // zamujeni koraki se izpustijo, ritem ostane
  naprej(); zdaj.ura = setInterval(naprej, 50);
}
function osvezi() {
  clearTimeout(caka);
  let hoce = dotik && vklop() && !document.hidden && !document.querySelector('#projektor.on') ? zelja : null;
  const se = odKdaj - performance.now();
  if (hoce && se > 0) { caka = setTimeout(osvezi, se + 5); hoce = null; }
  if (hoce && (!zdaj || zdaj.kaj !== hoce)) {
    try {
      const c = ctx();
      if (hoce === 'odst' && performance.now() - zeljaOb > 150) return utihni();   // ♫ prižgan sredi odštevanja: naslednji je ritem ob Start!
      utihni(true); zaigraj(hoce, c);
    } catch (e) { zdaj = null; }
  } else if (!hoce) utihni();
  if (hoce) zbudi();
}
function zbudi() { try { const c = ctx(); if (c.state !== 'running') c.resume().catch(() => {}); } catch (e) {} }
/* brskalnik dovoli zvok šele po prvem dotiku; po zaklepu iPada ga lahko ustavi in ga vrne šele nov dotik */
function obDotiku(e) {
  dotik = true; if (e.target && e.target.closest && e.target.closest('#glasba')) return;
  if (!zelja || !vklop()) return; if (!zdaj) osvezi(); else zbudi();
}
return {
  pripravi(moznosti) {
    ctx = moznosti.ctx; vklop = moznosti.vklop;
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(d => window.addEventListener(d, obDotiku, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', osvezi); window.addEventListener('pageshow', osvezi);
  },
  /* zamik v ms: na cilju najprej fanfara, potem glasba. Izvede se po koncu klika, zato prehod konec → meni skladbe ne prekine. */
  nastavi(kaj, zamik = 0) {
    zelja = kaj; zeljaOb = performance.now(); odKdaj = zamik ? zeljaOb + zamik : 0; if (kaj === 'odst') dirkaZac = Math.random() * 385 | 0;
    if (!naVrsti) { naVrsti = true; queueMicrotask(() => { naVrsti = false; osvezi(); }); }
  },
  osvezi,
  stanje: () => ({ zelja, igra: zdaj && zdaj.kaj, izhod: zdaj && zdaj.b }),
  /* za meritve: skladbo zapiše v OfflineAudioContext */
  _zapisi(c, kaj, sekund, zac = 0) {
    const b = c.createGain(); b.gain.value = GLASNOST[kaj]; b.connect(c.destination); if (kaj === 'odst') return odstej(c, b, 0);
    const s = 15 / TEMPO[kaj]; for (let k = 0; k * s < sekund; k++) kaj === 'meni' ? korakMeni(c, b, k * s, k, s) : korakDirka(c, b, k * s, k, s, zac);
  },
};
})();
