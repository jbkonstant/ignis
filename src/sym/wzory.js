// Straty ciśnienia na 100 m linii [at], tabela z prezentacji OS KW PSP Toruń, 23.04.2018 (źródło Z29).
const TAB = {
  W52: [[0, 0], [100, .2], [150, .4], [200, .7], [250, 1], [300, 1.5], [350, 1.9], [400, 2.5], [500, 3.8], [600, 5.4], [700, 6], [800, 6.6]],
  W75: [[0, 0], [200, .1], [250, .2], [300, .2], [350, .3], [500, .6], [600, .8], [700, 1.1], [800, 1.4], [1000, 2.2], [1200, 3], [1500, 4.3], [1600, 4.5]],
};
export function strata100(waz, q) {
  const t = TAB[waz], i = t.findIndex(([x]) => x >= q);
  if (i < 0) throw new RangeError('przepływ poza tabelą');
  if (i === 0) return 0;
  const [a, A] = t[i - 1], [b, B] = t[i];
  return A + (B - A) * (q - a) / (b - a);
}
export function linia({ q, l75, l52, h, pradownica }) {
  const s75 = strata100('W75', q) * l75 / 100, s52 = strata100('W52', q) * l52 / 100, wys = h / 10;
  return { s75, s52, wys, pradownica, pompa: s75 + s52 + wys + pradownica };
}
// Zapas i odwrót: rezerwa 60 bar i podział reszty na pół wg dobrych praktyk KW PSP Poznań 2023 (źródło Z13).
export const REZERWA = 60;
export const odwrotBezPunktu = (p) => (p - REZERWA) / 2 + REZERWA;
export function powietrze({ p, butla, q, dojscie, mnoznik }) {
  const naMinute = q / butla;                         // bar/min
  const punkt = p - naMinute * dojscie;               // ciśnienie w punkcie pracy
  const odwrot = REZERWA + naMinute * mnoznik * dojscie; // tyle trzeba mieć, żeby wyjść z nienaruszoną rezerwą
  const zapas = punkt - odwrot;
  return { naMinute, punkt, odwrot, praca: Math.max(0, zapas / naMinute), osiagalny: zapas >= 0 };
}
// Poziomy kierowania: § 23 rozporządzenia o KSRG, Dz.U. 2026 poz. 872.
export const poziom = (wielkosc, grupa) => wielkosc > 4 ? 'strategiczny' : wielkosc > 1 || grupa ? 'taktyczny' : 'interwencyjny';
