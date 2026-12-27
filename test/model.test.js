import test from 'node:test';
import assert from 'node:assert/strict';
import { Mieszkanie } from '../src/sym/pole.js';
import { linia, strata100, odwrotBezPunktu, powietrze, poziom } from '../src/sym/wzory.js';
import { rozdzialy } from '../src/dane/rozdzialy.js';
import { zrodla } from '../src/dane/zrodla.js';
import { rady, ciekawostki } from '../src/dane/rady.js';
import fs from 'node:fs';
import { pytania, kolejne, TEMAT } from '../src/dane/pytania.js';

// jeden pożar przy zamkniętych drzwiach, potem trzy różne decyzje w 240. sekundzie
function do_(m, t, h = []) { while (m.t < t) { m.krok(.05); if (Math.round(m.t * 20) % 40 === 0) h.push(m.pomiar()); } return h; }
const max = (h, k) => Math.max(...h.map((x) => x[k])), zam = new Mieszkanie(.08), hz = do_(zam, 240);
const kopia = () => { const m = new Mieszkanie(.08); for (const k of ['T', 'O', 'F', 'S', 'P', 'Tw', 'u', 'v', 'p', 'q']) m.g[k].set(zam.g[k]); m.g.t = zam.g.t; for (const k of ['wiek', 'plom', 'wt', 'zuz', 'moc']) m[k] = zam[k]; m.zap.set(zam.zap); return m; };

test('zamknięte mieszkanie: tlen spada, pożar słabnie, zbierają się gazy', () => { const p = hz.at(-1); assert.ok(p.tlen < 10, 'tlen ' + p.tlen); assert.ok(p.moc < max(hz, 'moc') / 3); assert.ok(p.gazy > .02); });
test('model nie spala więcej tlenu, niż było w mieszkaniu', () => { const powietrze = 1.2 * 6.7 * 2.6 * 3.6; assert.ok(zam.zuz < powietrze * .232 * 13.1e6 * 1.15, String(zam.zuz)); });
const o = kopia(); o.otworz(1, 0); const ho = do_(o, 330), w = kopia(); w.otworz(1, 0); w.woda = 200; const hw = do_(w, 330);
test('otwarcie drzwi bez wody podnosi moc i temperaturę', () => { assert.ok(max(ho, 'moc') > hz.at(-1).moc + 700, String(max(ho, 'moc'))); assert.ok(max(ho, 'sufit') > hz.at(-1).sufit + 150); });
test('woda razem z otwarciem zapobiega wzrostowi', () => { assert.ok(hw.at(-1).moc < 300, String(hw.at(-1).moc)); assert.ok(hw.at(-1).sufit < ho.at(-1).sufit / 2); });
test('górą drzwi wypływają gazy, dołem napływa powietrze', () => { const sr = (y) => { let s = 0; for (let i = 0; i < 200; i++) { o.krok(.05); s += o.g.predkosc(2.32, .32 + y)[0]; } return s; }; assert.ok(sr(1.85) < 0); assert.ok(sr(.25) > 0); });
test('przy zamkniętym oknie nic nie pali się na zewnątrz', () => { let q = 0; o.g.prost(9.4, 11.2, .4, 3.5, (k) => { q = Math.max(q, o.g.q[k]); }); assert.ok(q < 2e4, String(q)); });
test('skala temperatur: poniżej 1250 °C', () => assert.ok(max([...hz, ...ho], 'sufit') < 1250));
test('linia, powietrze, kierowanie', () => {
  assert.equal(strata100('W52', 200), .7); assert.ok(Math.abs(linia({ q: 200, l75: 0, l52: 100, h: 10, pradownica: 5 }).pompa - 6.7) < 1e-9);
  assert.equal(odwrotBezPunktu(300), 180); assert.equal(powietrze({ p: 300, butla: 6, q: 60, dojscie: 5, mnoznik: 1 }).odwrot, 110); assert.equal(poziom(1, true), 'taktyczny'); assert.equal(poziom(1, false), 'interwencyjny');
});
test('treść: każdy akapit i rada ma źródło, pytanie ma jedną dobrą odpowiedź', () => {
  for (const r of rozdzialy) { for (const [, z] of r.p) for (const k of z.split(' ')) assert.ok(zrodla[k], r.nr + ' ' + k); }
  for (const p of pytania) { assert.equal(p.q.o.length, 3, p.id); assert.equal(p.q.o.filter((x) => x[1]).length, 1, p.id); assert.ok(p.q.o.every((x) => x[2]), p.id); } assert.equal(new Set(pytania.map((p) => p.id)).size, pytania.length);
  const id = new Set(rozdzialy.map((r) => r.id)); for (const k of [...Object.keys(kolejne), ...Object.keys(rady), ...Object.keys(ciekawostki)]) assert.ok(id.has(k), k);
  for (const x of [...Object.values(rady), ...Object.values(ciekawostki)]) assert.ok(zrodla[x[1]]);
});
test('zestaw KG PSP: komplet 1..1495, każde pytanie w jednym temacie, klucz i rysunki na miejscu', () => {
  const b = JSON.parse(fs.readFileSync('public/igo.json')), dz = JSON.parse(fs.readFileSync('src/dane/tematy.json')), t = new Map(dz.flatMap((d) => d.tematy.map((x) => [x.id, d.id])));
  assert.equal(new Set([...t.keys(), ...dz.map((d) => d.id)]).size, t.size + dz.length); assert.deepEqual(new Set(b.map((q) => String(q.n))), new Set([...Array.from({ length: 1495 }, (_, i) => String(i + 1)), '738b'])); assert.equal(b.length, 1496);
  for (const q of b) { assert.equal(t.get(q.m), q.d, q.n); assert.ok(q.t.length > 4 && q.o.length > 1 && q.o.every(Boolean) && q.o[q.k], String(q.n)); if (q.i) assert.ok(fs.existsSync(`public/igo/${q.n}.webp`)); }
  for (const r of rozdzialy) assert.ok(t.has(TEMAT[r.id]), r.id);
  // próbka klucza sprawdzona wzrokowo z drukiem
  for (const [n, k] of [[1, 0], [4, 1], [10, 2], [39, 1], [599, 0], [1019, 1], [1084, 1], [1113 - 913, 2], [1378, 1]]) assert.equal(b.find((q) => q.n === n).k, k, String(n));
});
