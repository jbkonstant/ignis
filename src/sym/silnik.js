// Wątek obliczeniowy: strona pozostaje płynna nawet na słabszym telefonie.
import { Mieszkanie, Elewacja, koduj, wczytaj } from './pole.js';
let m, typ, gra = false, tempo = 8, zeg = 0, dlug = 0, wsad = null, h;
const nowy = (mig) => { m = typ === 'elewacja' ? new Elewacja() : new Mieszkanie(h); if (mig) wczytaj(m, mig); if (wsad) zastosuj(); if (mig) for (let i = 0; i < 12; i++) m.krok(.05); };
const zastosuj = () => { if (typ === 'elewacja') { if (m.w.m !== wsad.m) { m.g.S.fill(0); m.g.T.fill(293); } m.w = wsad; } else { m.otworz(wsad.drzwi, wsad.okno); m.woda = wsad.woda; } };
const wyslij = () => { const n = m.g.T.length * 4, a = new Uint8Array(n), b = new Uint8Array(n); koduj(m.g, a, b); postMessage({ a, b, nx: m.g.nx, ny: m.g.ny, t: m.t, pom: m.pomiar?.(), real }, [a.buffer, b.buffer]); };
let real = 0, tR = 0, ostR = 0;
function takt() {
  const teraz = performance.now(), dt = Math.min(.12, (teraz - zeg) / 1000); zeg = teraz;
  if (gra) { const k = typ === 'elewacja' ? .04 : .05; dlug = Math.min(dlug + dt * tempo, k * 14); const kon = teraz + 55; let n = 0; while (dlug >= k && performance.now() < kon) { m.krok(k); dlug -= k; n++; } tR += n * k; if (teraz - ostR > 1000) { real = tR / ((teraz - ostR) / 1000); tR = 0; ostR = teraz; } if (n) wyslij(); }
  setTimeout(takt, Math.max(2, 33 - (performance.now() - teraz)));
}
onmessage = ({ data: d }) => {
  if (d.typ) { typ = d.typ; h = d.h; tempo = d.tempo ?? tempo; wsad = d.wsad; nowy(d.mig); zeg = performance.now(); wyslij(); takt(); }
  if (d.wsad && m) { wsad = d.wsad; zastosuj(); } if ('gra' in d) gra = d.gra; if (d.reset) { nowy(d.mig); dlug = 0; wyslij(); }
  if (d.skok) { const e = m.t + d.skok; while (m.t < e) m.krok(typ === 'elewacja' ? .04 : .05); wyslij(); }
};
