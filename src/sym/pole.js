// Uproszczony model polowy 2D (przekrój pionowy): siatka przesunięta, wypór, rzutowanie ciśnienia,
// rozszerzanie gazu od ciepła, spalanie ograniczone mieszaniem i tlenem, dym, para, nagrzewanie ścian.
// Idea jak w kodach inżynierskich, ale siatka jest gruba i brak trzeciego wymiaru: służy do nauki, nie do projektowania.
const G = 9.81, T0 = 293, O0 = 0.232, RO0 = 1.2, CP = 1100, SB = 5.67e-8;
export const HC = 20e6, S_O2 = HC / 13.1e6;       // J/kg paliwa lotnego, kg tlenu na kg paliwa (reguła Thorntona)
const kl = (x, a, b) => x < a ? a : x > b ? b : x;

export class Pole {
  constructor({ L, H, h, glebia, buduj }) {
    this.h = h; this.nx = Math.round(L / h); this.ny = Math.round(H / h); this.L = L; this.H = H; this.W = glebia;
    const { nx, ny } = this, n = nx * ny, F = (k) => new Float32Array(k);
    this.u = F((nx + 1) * ny); this.v = F(nx * (ny + 1)); this.bu = F((nx + 1) * ny).fill(1); this.bv = F(nx * (ny + 1)).fill(1);
    this.T = F(n).fill(T0); this.O = F(n).fill(O0); this.F = F(n); this.S = F(n); this.P = F(n); this.q = F(n); this.p = F(n); this.div = F(n); this.Tw = F(n).fill(T0);
    this.tmp = F((nx + 1) * (ny + 1)); this.tmp2 = F((nx + 1) * (ny + 1)); this.st = new Uint8Array(n); this.sciana = new Uint8Array(n); this.diag = F(n); this.t = 0; this.otw = {};
    buduj(this); this.granice();
  }
  prost(x0, x1, y0, y1, f) { const { h, nx, ny } = this; for (let j = Math.max(0, Math.round(y0 / h)); j < Math.min(ny, Math.round(y1 / h)); j++) for (let i = Math.max(0, Math.round(x0 / h)); i < Math.min(nx, Math.round(x1 / h)); i++) f(j * nx + i, i, j); }
  mur(x0, x1, y0, y1) { this.prost(x0, x1, y0, y1, (k) => { this.st[k] = 1; }); }
  otwor(nazwa, x0, x1, y0, y1) { const a = []; this.prost(x0, x1, y0, y1, (k, i, j) => { this.st[k] = 0; a.push(j * (this.nx + 1) + i); if (i === Math.round(x1 / this.h) - 1) a.push(j * (this.nx + 1) + i + 1); }); this.otw[nazwa] = a; }
  // x to udział pola: otwór jest węższy niż pokój, a zamknięty ma nieszczelność 0,4%
  ustaw(nazwa, x) { for (const f of this.otw[nazwa]) this.bu[f] = Math.max(0.004, x); this.diagon(); }
  granice() {
    const { nx, ny, st, bu, bv } = this;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (st[j * nx + i]) { bu[j * (nx + 1) + i] = bu[j * (nx + 1) + i + 1] = 0; bv[j * nx + i] = bv[(j + 1) * nx + i] = 0; }
    for (let i = 0; i < nx; i++) bv[i] = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (st[k]) continue; this.sciana[k] = (i > 0 && st[k - 1] ? 1 : 0) + (i < nx - 1 && st[k + 1] ? 1 : 0) + (j > 0 ? st[k - nx] : 1) + (j < ny - 1 && st[k + nx] ? 1 : 0); }
    this.diagon();
  }
  diagon() { const { nx, ny, bu, bv, diag } = this; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, k = j * nx + i; diag[k] = bu[a] + bu[a + 1] + bv[k] + bv[k + nx]; } }
  adw(a, w, hh, ox, oy, dt, scal) { // półlagranżowskie przenoszenie
    const { nx, ny, u, v, h, st, tmp, bu } = this, c = dt / h, U = nx + 1;
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i; if (scal && st[k]) { tmp[k] = a[k]; continue; }
      let uu, vv;
      if (scal) { const f = j * U + i; uu = ((bu[f] < .02 ? 0 : u[f]) + (bu[f + 1] < .02 ? 0 : u[f + 1])) * .5; vv = (v[k] + v[k + nx]) * .5; /* zamknięty otwór nie przenosi gazu całym polem */ }
      else if (ox) { uu = a[k]; const i0 = i > 0 ? i - 1 : 0, i1 = i < nx ? i : nx - 1, q = j * nx; vv = (v[q + i0] + v[q + i1] + v[q + nx + i0] + v[q + nx + i1]) * .25; }
      else { vv = a[k]; const j0 = j > 0 ? j - 1 : 0, j1 = j < ny ? j : ny - 1; uu = (u[j0 * U + i] + u[j0 * U + i + 1] + u[j1 * U + i] + u[j1 * U + i + 1]) * .25; }
      let x = kl(i - uu * c, 0, w - 1.001), y = kl(j - vv * c, 0, hh - 1.001); const i0 = x | 0, j0 = y | 0; x -= i0; y -= j0; const q = j0 * w + i0;
      if (scal) { let s = 0, W = 0, z; if (!st[q]) { z = (1 - x) * (1 - y); s += z * a[q]; W += z; } if (!st[q + 1]) { z = x * (1 - y); s += z * a[q + 1]; W += z; } if (!st[q + w]) { z = (1 - x) * y; s += z * a[q + w]; W += z; } if (!st[q + w + 1]) { z = x * y; s += z * a[q + w + 1]; W += z; } tmp[k] = W > .01 ? s / W : a[k]; }
      else tmp[k] = (a[q] * (1 - x) + a[q + 1] * x) * (1 - y) + (a[q + w] * (1 - x) + a[q + w + 1] * x) * y;
    }
    a.set(tmp.subarray(0, w * hh));
  }
  cisnienie(dt, iter) {
    const { nx, ny, u, v, bu, bv, p, div, diag, h, st } = this, U = nx + 1, c = h / dt; let sr = 0;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, a = j * U + i; this.tmp2[k] = c * (bu[a + 1] * u[a + 1] - bu[a] * u[a] + bv[k + nx] * v[k + nx] - bv[k] * v[k] - div[k] * h); }
    const b = this.tmp2, w = 1.86;
    for (let it = 0; it < iter; it++) for (let kol = 0; kol < 2; kol++) for (let j = 0; j < ny; j++) for (let i = (j + kol) & 1; i < nx; i += 2) {
      const k = j * nx + i, d = diag[k]; if (st[k] || d < 1e-5) continue; const a = j * U + i;
      const s = (i > 0 ? bu[a] * p[k - 1] : 0) + (i < nx - 1 ? bu[a + 1] * p[k + 1] : 0) + (j > 0 ? bv[k] * p[k - nx] : 0) + (j < ny - 1 ? bv[k + nx] * p[k + nx] : 0);
      p[k] += w * ((s - b[k]) / d - p[k]);
    }
    const e = dt / h;
    for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { const a = j * U + i; if (bu[a] === 0) { u[a] = 0; continue; } u[a] -= e * ((i < nx ? p[j * nx + i] : 0) - (i > 0 ? p[j * nx + i - 1] : 0)); }
    for (let j = 0; j <= ny; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i; if (bv[a] === 0) { v[a] = 0; continue; } v[a] -= e * ((j < ny ? p[a] : 0) - (j > 0 ? p[a - nx] : 0)); }
  }
  ruch(dt, iter = 36) {
    const { nx, ny, u, v, T, bu, bv, h } = this, U = nx + 1;
    for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (bv[k]) v[k] += dt * G * ((T[k] + T[k - nx]) / (2 * T0) - 1) * .8; }
    // wzmocnienie małych wirów, które gruba siatka tłumi
    const om = this.tmp; for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i, a = j * U + i; om[k] = ((v[k + 1] + v[k + 1 + nx] - v[k - 1] - v[k - 1 + nx]) - (u[a + U] + u[a + U + 1] - u[a - U] - u[a - U + 1])) * .25; }
    for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) { const k = j * nx + i; if (this.st[k]) continue; const gx = Math.abs(om[k + 1]) - Math.abs(om[k - 1]), gy = Math.abs(om[k + nx]) - Math.abs(om[k - nx]), m = Math.sqrt(gx * gx + gy * gy) + 1e-5, e = dt * 1.1 * om[k] / h * h * 4; u[j * U + i] += e * gy / m; v[k] -= e * gx / m; }
    const tl = 1 - dt * .12; for (let a = 0; a < u.length; a++) u[a] = kl(u[a] * tl, -9, 9); for (let a = 0; a < v.length; a++) v[a] = kl(v[a] * tl, -9, 9);
    this.cisnienie(dt, iter);
    this.adw(u, U, ny, 1, 0, dt, false); this.adw(v, nx, ny + 1, 0, 1, dt, false);
    for (let a = 0; a < u.length; a++) if (!bu[a]) u[a] = 0; for (let a = 0; a < v.length; a++) if (!bv[a]) v[a] = 0;
    for (const s of [T, this.O, this.F, this.S, this.P]) this.adw(s, nx, ny, 0, 0, dt, true);
    this.brzeg();
  }
  brzeg() { const { nx, ny, u, v, st } = this, U = nx + 1, cz = (k) => { if (st[k]) return; this.T[k] = T0; this.O[k] = O0; this.F[k] = this.S[k] = this.P[k] = 0; };
    for (let j = 0; j < ny; j++) { if (u[j * U] > 0) cz(j * nx); if (u[j * U + nx] < 0) cz(j * nx + nx - 1); } for (let i = 0; i < nx; i++) if (v[ny * nx + i] < 0) cz((ny - 1) * nx + i); }
  spalanie(dt, zapal) {
    const { T, O, F, S, P, q, div, Tw, sciana, st, h, W } = this, mix = Math.min(1, dt / .18); let Q = 0;
    for (let k = 0; k < T.length; k++) {
      if (st[k]) { div[k] = 0; continue; } const t = T[k], ro = RO0 * T0 / t; let d = 0; const lim = .13 * kl(1 - (t - T0) / 1400, .25, 1);
      if (F[k] > 1e-5 && O[k] > lim && (t > 780 || zapal?.[k])) { const r = Math.min(F[k], (O[k] - lim * .6) / S_O2) * mix; F[k] -= r; O[k] -= r * S_O2; S[k] += r * .09; const e = r * HC; d = e * .68 / CP; Q += e * ro * h * h * W; q[k] += (e / dt * ro - q[k]) * .35; } else q[k] *= .75;
      // straty: promieniowanie zadymionego gazu i ściany boczne
      const kap = .12 + Math.min(1, S[k] * 60) * .55; d -= dt * (4 * SB * kap * .22 * (t * t * t * t - 7.37e9) / (ro * CP) + (t - T0) * .006);
      if (sciana[k]) { d += (Tw[k] - t) * dt * .32 * sciana[k]; Tw[k] += (t - Tw[k]) * dt * .012; }
      const n = kl(t + d, T0, 1520); div[k] = (n - t) / (t * dt); T[k] = n; P[k] *= 1 - dt * .02;
    }
    this.moc = Q / dt; return this.moc;
  }
  probka(a, x, y) { const i = kl(x / this.h - .5, 0, this.nx - 1.01), j = kl(y / this.h - .5, 0, this.ny - 1.01), i0 = i | 0, j0 = j | 0, k = j0 * this.nx + i0, fx = i - i0, fy = j - j0; return (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + this.nx] * (1 - fx) + a[k + this.nx + 1] * fx) * fy; }
  predkosc(x, y) { const i = kl(x / this.h | 0, 0, this.nx - 1), j = kl(y / this.h | 0, 0, this.ny - 1), k = j * this.nx + i, a = j * (this.nx + 1) + i; return [(this.u[a] + this.u[a + 1]) * .5, (this.v[k] + this.v[k + this.nx]) * .5]; }
}

// ---- Mieszkanie: klatka schodowa | przedpokój | pokój | na zewnątrz ----
export const M = { L: 11.2, H: 3.6, podloga: .32, sufit: 2.92, x1: 2.24, x2: 5.12, x3: 9.12, mur: .16, kanapa: [7.7, 8.95, .78], stol: [5.9, 6.75, .72], glebia: 3.6 };
export class Mieszkanie {
  constructor(h = .08) {
    this.h = h; const p = M.podloga, s = M.sufit;
    this.g = new Pole({ L: M.L, H: M.H, h, glebia: M.glebia, buduj: (g) => {
      g.mur(0, M.L, 0, p); g.mur(M.x1, M.x3 + M.mur, s, M.H); g.mur(M.x1, M.x1 + M.mur, p, s); g.mur(M.x2, M.x2 + M.mur, p, s); g.mur(M.x3, M.x3 + M.mur, p, s);
      g.mur(...M.kanapa.slice(0, 2), p, M.kanapa[2]); g.mur(M.kanapa[1] - .24, M.kanapa[1], p, 1.14); g.mur(M.stol[0], M.stol[1], M.stol[2] - .08, M.stol[2]);
      g.otwor('srodek', M.x2, M.x2 + M.mur, p, p + 2.08); g.otwor('drzwi', M.x1, M.x1 + M.mur, p, p + 2.08); g.otwor('okno', M.x3, M.x3 + M.mur, p + .88, p + 2.16);
    } });
    const g = this.g; this.zr = []; this.zap = new Uint8Array(g.T.length); this.wtor = [];
    g.prost(M.kanapa[0], M.kanapa[1] - .24, M.kanapa[2], M.kanapa[2] + h, (k) => this.zr.push(k)); g.prost(M.stol[0], M.stol[1], M.stol[2], M.stol[2] + h, (k) => this.wtor.push(k)); g.prost(5.5, 7.1, p, p + h, (k) => this.wtor.push(k));
    g.prost(M.kanapa[0], M.kanapa[1], M.kanapa[2], M.kanapa[2] + .4, (k) => { this.zap[k] = 1; });
    this.pokoj = []; g.prost(M.x1 + M.mur, M.x3, p, s, (k) => { if (!g.st[k]) this.pokoj.push(k); });
    this.woda = 0; this.mokre = 0; this.wiek = 0; this.plom = 0; this.wt = 0; this.zuz = 0; this.moc = 0; g.ustaw('srodek', .34); this.otworz(0, 0);
    this.kr = [['drzwi', M.x1, 1], ['okno', M.x3 + M.mur, -1]].map(([n, x, z]) => { const i = Math.round(x / h), a = []; for (let j = 0; j < g.ny; j++) { const f = j * (g.nx + 1) + i; if (g.bu[f] > 0) a.push([f, j * g.nx + i - 1, j * g.nx + i]); } return { n, z, a }; });
  }
  get t() { return this.g.t; }
  otworz(d, o) { this.g.ustaw('drzwi', d * .26); this.g.ustaw('okno', o * .39); }
  // Przenoszenie półlagranżowskie nie zachowuje masy, więc średni skład w mieszkaniu poprawiamy z bilansu przepływów w otworach.
  bilans(f) {
    const g = this.g, pola = [g.O, g.F, g.S, g.P]; let m = 0; const s = [0, 0, 0, 0]; for (const k of this.pokoj) { const r = 1 / g.T[k]; m += r; for (let i = 0; i < 4; i++) s[i] += r * pola[i][k]; }
    f(); let dm = 0; const ds = [0, 0, 0, 0], c = this._dt / this.h; for (const { z, a } of this.kr) for (const [fc, l, p] of a) { const q = g.bu[fc] * g.u[fc] * c, k = q > 0 ? l : p, r = q * z / g.T[k]; dm += r; for (let i = 0; i < 4; i++) ds[i] += r * pola[i][k]; }
    let m2 = 0; const n = [0, 0, 0, 0]; for (const k of this.pokoj) { const r = 1 / g.T[k]; m2 += r; for (let i = 0; i < 4; i++) n[i] += r * pola[i][k]; }
    for (let i = 0; i < 4; i++) { const cel = Math.max(0, (s[i] + ds[i]) / (m + dm)), ma = n[i] / m2, w = ma > 1e-7 ? kl(cel / ma, .85, 1.15) : 1; for (const k of this.pokoj) pola[i][k] = Math.min(i ? .6 : O0, pola[i][k] * w); }
  }
  krok(dt = .05, iter) {
    const g = this.g, { h } = this, m2 = h * h * M.glebia;
    this.wiek += dt * (1 - this.mokre) * (.25 + .75 * Math.min(1, this.plom * 1.5));
    const wys = this.warstwaT(), qp = .75 * SB * ((wys + 273) ** 4) * .7;            // promieniowanie warstwy na dół, W/m2
    const pot = Math.min(2.6e6, 260 * this.wiek ** 2) * (1 - this.mokre), cel = this.plom * .8 + Math.min(.6, qp / 30000); // J/s
    let mf = pot * Math.min(1.15, .1 + cel) / HC; mf *= kl((1.5e9 - this.zuz) / 3e8, 0, 1);
    for (const k of this.zr) { const r = RO0 * T0 / g.T[k]; g.F[k] = Math.min(.6, g.F[k] + mf * dt / (this.zr.length * r * m2)); }
    this.wt = kl(this.wt + dt * (qp > 18000 ? (qp - 18000) / 25000 / 14 : -.02), 0, 1) * (1 - this.mokre * .02);
    if (this.wt > 0) for (const k of this.wtor) { const r = RO0 * T0 / g.T[k]; g.F[k] = Math.min(.5, g.F[k] + 1.9e6 * this.wt * (1 - this.mokre) / HC * dt / (this.wtor.length * r * m2)); if (this.wt > .15) this.zap[k] = 1; }
    const Q = g.spalanie(dt, this.zap); this.moc += (Q - this.moc) * Math.min(1, dt / 1.5); this.zuz += Q * dt;
    this.plom += (Math.min(1, Q / Math.max(3e4, pot)) - this.plom) * dt / 3;
    if (this.woda > 0) this.podaj(dt, m2);
    this._dt = dt; this.bilans(() => g.ruch(dt, iter)); g.t += dt;
  }
  podaj(dt, m2) {
    const g = this.g, mw = this.woda / 60 * dt, cel = []; g.prost(M.kanapa[0] - .5, M.kanapa[1], M.kanapa[2], M.sufit, (k) => { if (!g.st[k] && g.T[k] > 380) cel.push(k); });
    this.mokre = Math.min(1, this.mokre + mw * .022); if (!cel.length) return; const e = mw * .55 * 2.6e6 / cel.length; // J na komórkę, 55% wody odparowuje (założenie)
    for (const k of cel) { const r = RO0 * T0 / g.T[k], d = Math.min(e / (r * CP * m2), (g.T[k] - 373) * .5), kg = d * r * CP / 2.6e6; g.T[k] -= d; g.P[k] = Math.min(.6, g.P[k] + kg / r); g.div[k] += (-d / g.T[k] + kg / .6) / dt * .6; g.O[k] *= 1 - Math.min(.3, kg / r); }
  }
  srednia(x0, x1, y0, y1, a) { let s = 0, n = 0; this.g.prost(x0, x1, y0, y1, (k) => { if (!this.g.st[k]) { s += a[k]; n++; } }); return s / n; }
  warstwaT() { return this.srednia(M.x2 + .3, M.x3, M.sufit - .5, M.sufit, this.g.T) - 273; }
  pomiar() { const g = this.g, p = M.podloga; const przyp = (nazwa) => { let we = 0, wy = 0; const s = nazwa === 'okno' ? 1 : -1; const xf = Math.round((nazwa === 'okno' ? M.x3 : M.x1) / this.h) + 1; for (let j = 0; j < g.ny; j++) { const a = j * (g.nx + 1) + xf; if (g.st[j * g.nx + xf]) continue; const f = g.bu[a] * g.u[a] * s * this.h * M.glebia; if (f > 0) wy += f; else we -= f; } return [we, wy]; };
    const sl = (y, a) => this.srednia(7.0, 7.4, y - .1, y + .1, a); return { t: g.t, moc: this.moc / 1000, sufit: sl(p + 2.4, g.T) - 273, glowa: sl(p + 1.5, g.T) - 273, podloga: sl(p + .3, g.T) - 273, tlen: sl(p + 1.5, g.O) / O0 * 20.9, klatka: this.srednia(.3, 2, 2, 3.4, g.T) - 273, gazy: this.pokoj.reduce((s, k) => s + g.F[k], 0) / this.pokoj.length, drzwi: przyp('drzwi'), okno: przyp('okno') }; }
}

// ---- Elewacja: wypływ dymu z otworu w ścianie, widok z przodu ----
export const E = { L: 9, H: 6.4, glebia: 1.4, zr: { okno: [5.2, 6.6, 1.5, 2.6], drzwi: [2.2, 3.2, .1, 2.2], okap: [.9, 8.1, 3.5, 3.7] } };
export class Elewacja {
  constructor(h = .1) { this.g = new Pole({ L: E.L, H: E.H, h, glebia: 1, buduj: (g) => { g.mur(0, E.L, 0, .1); } }); this.w = { v: 25, g: 40, m: 'okno', r: 'staly' }; this.kom = {}; for (const [n, z] of Object.entries(E.zr)) { const a = this.kom[n] = []; this.g.prost(...z, (k, i, j) => { const kr = Math.min(i * h - z[0], z[1] - i * h) < h * 1.6 || z[3] - j * h < h * 2.2; if (n !== 'drzwi' || kr) a.push(k); }); } }
  get t() { return this.g.t; }
  krok(dt = .04, iter = 26) {
    const g = this.g, { v, g: gs, m, r } = this.w, s = v / 100, ak = r !== 'pulsuje' || Math.sin(g.t * 2.4) > -.1 ? 1 : 0, wd = r === 'wciaga'; g.div.fill(0);
    for (const k of this.kom[m]) { if (wd) { g.div[k] = -(1.2 + 3 * s) * (.6 + .4 * Math.sin(g.t * .7)); g.S[k] = Math.max(g.S[k], gs / 100 * .9); continue; } if (!ak) continue; g.T[k] = T0 + 25 + 420 * s * s + 60 * Math.sin(k * 7.1 + g.t * 3) * s; g.S[k] = gs / 100 * (.75 + .5 * Math.sin(k * 3.7 + g.t * 2.1)); g.div[k] = .25 + 2.6 * s; }
    for (let k = 0; k < g.T.length; k++) { g.T[k] += (T0 - g.T[k]) * dt * .22; g.S[k] *= 1 - dt * .1; }
    for (let a = 0; a < g.u.length; a++) if (g.bu[a]) g.u[a] += dt * .18; // lekki wiatr
    g.ruch(dt, iter); g.t += dt;
  }
}
// ---- Zapis do tekstur: 8 bitów wystarcza do obrazu i odczytu ----
export function koduj(g, a, b) {
  const { nx, ny, T, S, q, O, u, v, P, F, st } = g, U = nx + 1, sm = g.W === 1 ? 1 : .03;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, z = k * 4, f = j * U + i; if (st[k]) continue;
    a[z] = (T[k] - 273) / 1250 * 255; a[z + 1] = Math.min(255, Math.sqrt(S[k] / sm) * 255); a[z + 2] = Math.min(255, Math.sqrt(Math.max(0, q[k]) / 2.4e6) * 255); a[z + 3] = O[k] / O0 * 255;
    b[z] = 128 + kl((u[f] + u[f + 1]) * .5, -7.9, 7.9) * 16; b[z + 1] = 128 + kl((v[k] + v[k + nx]) * .5, -7.9, 7.9) * 16; b[z + 2] = Math.min(255, P[k] * 1400); b[z + 3] = Math.min(255, F[k] * 1000); }
  // przy ścianie przedłużamy wartość gazu, żeby interpolacja nie rysowała fałszywie chłodnej obwódki
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (!st[k]) continue; let n = 0; const s = [0, 0, 0, 0]; for (const [d, ok] of [[-1, i > 0], [1, i < nx - 1], [-nx, j > 0], [nx, j < ny - 1]]) if (ok && !st[k + d]) { n++; for (let c = 0; c < 4; c++) s[c] += a[(k + d) * 4 + c]; } const z = k * 4; for (let c = 0; c < 4; c++) a[z + c] = n ? s[c] / n : c === 3 ? 255 : 4; b[z] = b[z + 1] = 128; }
}
const POLA = ['T', 'O', 'F', 'S', 'P', 'Tw', 'u', 'v'], SK = [20, 1e5, 3e4, 3e5, 3e4, 20, 3000, 3000];
export function zapisz(m) { const g = m.g, n = POLA.reduce((s, p) => s + g[p].length, 0), o = new Int16Array(n + 8); let i = 0; POLA.forEach((p, j) => { for (const x of g[p]) o[i++] = kl(Math.round(x * SK[j]), -32768, 32767); }); [m.t * 10, m.wiek * 10, m.plom * 1e4, m.wt * 1e4, m.zuz / 1e5, m.moc / 1e3, 0, 0].forEach((x) => { o[i++] = x; }); return o; }
export function wczytaj(m, o) { const g = m.g; let i = 0; POLA.forEach((p, j) => { const a = g[p]; for (let k = 0; k < a.length; k++) a[k] = o[i++] / SK[j]; }); g.t = o[i++] / 10; m.wiek = o[i++] / 10; m.plom = o[i++] / 1e4; m.wt = o[i++] / 1e4; m.zuz = o[i++] * 1e5; m.moc = o[i++] * 1e3; m.mokre = 0; }
