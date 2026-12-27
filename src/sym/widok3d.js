import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OBJ, KON, VS } from './shadery.js';
export { T, RoundedBoxGeometry };
export const BAZA = import.meta.env.BASE_URL.replace(/\/$/, '');
const lad = new GLTFLoader(); lad.setMeshoptDecoder(MeshoptDecoder);
export const model = (n) => lad.loadAsync(`${BAZA}/modele/${n}.glb`).then((g) => { g.scene.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g.scene; });
export const slaby = () => matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
export function tekstura(w, h, rys, px = 1, py = 1, kolor = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(px, py); t.anisotropy = 8; if (kolor) t.colorSpace = T.SRGBColorSpace; return t; }
export const losowe = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export function deski(w, h, baza, r = losowe(7)) { return (g) => { const n = 8, H = h / n; for (let i = 0; i < n; i++) for (let x = -r() * w * .4; x < w;) { const l = w * (.35 + r() * .3), j = .86 + r() * .24; g.fillStyle = `rgb(${baza.map((b) => b * j | 0).join()})`; g.fillRect(x, i * H, l, H); for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(40,20,8,${.03 + r() * .07})`; g.lineWidth = .5 + r() * 1.4; const y = i * H + r() * H; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + r() * 5 - 2.5, x + l * .6, y + r() * 5 - 2.5, x + l, y); g.stroke(); } g.fillStyle = 'rgba(25,10,5,.5)'; g.fillRect(x + l - 1, i * H, 1.5, H); g.fillRect(x, i * H, l, 1.2); x += l; } }; }
function szum3d(n = 48) { // okresowy szum fraktalny
  const d = new Uint8Array(n ** 3), r = losowe(1234), okt = [[4, .5], [8, .29], [16, .21]].map(([k, w]) => ({ k, w, s: Float32Array.from({ length: k ** 3 }, r) })), g = (t) => t * t * (3 - 2 * t);
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (const { k, w, s } of okt) { const X = x / n * k, Y = y / n * k, Z = z / n * k, a = X | 0, b = Y | 0, c = Z | 0, fx = g(X - a), fy = g(Y - b), fz = g(Z - c), S = (i, j, l) => s[((l % k) * k + j % k) * k + i % k], li = (p, q, t) => p + (q - p) * t; v += w * li(li(li(S(a, b, c), S(a + 1, b, c), fx), li(S(a, b + 1, c), S(a + 1, b + 1, c), fx), fy), li(li(S(a, b, c + 1), S(a + 1, b, c + 1), fx), li(S(a, b + 1, c + 1), S(a + 1, b + 1, c + 1), fx), fy), fz); } d[(z * n + y) * n + x] = Math.max(0, Math.min(255, (v - .5) * 1.75 * 255 + 128)); }
  const t = new T.Data3DTexture(d, n, n, n); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// Scena z wnętrzem, objętość dymu i ognia, przekrój wartości.
export class Widok {
  constructor(pole, { opis, L, H, z0, z1, ogien = [0, 0, 0], maska, zs = 0, zz = 0, kadr, fak = .23 }) {
    Object.assign(this, { pole, L, H, kadr }); const sl = this.sl = slaby();
    const r = this.r = new T.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace;
    r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', opis); pole.prepend(r.domElement);
    this.s = new T.Scene(); this.k = new T.PerspectiveCamera(20, 2, 1, 80); const pm = new T.PMREMGenerator(r); this.s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; this.s.environmentIntensity = .34;
    const ds = this.swiatlo = new T.DirectionalLight(0xffe9d6, .72); ds.position.set(L * .25, 6.5, 9); ds.target.position.set(L * .55, 0, -2); ds.castShadow = true; ds.shadow.mapSize.set(2048, 2048); Object.assign(ds.shadow.camera, { left: -L * .75, right: L * .75, top: 8, bottom: -6, near: 1, far: 26 }); ds.shadow.bias = -.002; ds.shadow.normalBias = .05; ds.shadow.radius = 5; this.s.add(ds, ds.target);
    this.zar = new T.PointLight(0xff6a1c, 0, 11, 1.5); this.zar.position.set(...ogien); this.zar.position.y += .5; this.s.add(this.zar);
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType }; this.rs = new T.WebGLRenderTarget(4, 4, { ...o, samples: sl ? 2 : 4, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) }); this.rv = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false });
    this.jakosc = 1; this.ta = this.tb = null; const mk = (fs, u) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([a, b]) => [a, { value: b }])), depthTest: false, depthWrite: false, blending: T.NoBlending }), ivp = this.ivp = new T.Matrix4(), LH = new T.Vector2(L, H);
    this.mo = mk(OBJ, { tGl: this.rs.depthTexture, tA: null, tB: null, tSz: szum3d(), ivp, kam: this.k.position, bmin: new T.Vector3(0, 0, z0), bmax: new T.Vector3(L, H, z1), ogien: new T.Vector3(...ogien), czas: 0, moc: 0, kroki: sl ? 22 : 44, gest: 1, kolor: 1, zz, zs, proz: 1, fak, LH });
    this.mk = mk(KON, { tS: this.rs.texture, tV: this.rv.texture, tGl: this.rs.depthTexture, tA: null, tM: maska, ivp, kam: this.k.position, LH, px: new T.Vector2(), tryb: 0, eks: 1 });
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sq = new T.Scene().add(this.q); this.kq = new T.Camera(); this.przes = 0;
    new ResizeObserver(() => this.rozmiar()).observe(pole);
  }
  rozmiar() { const w = this.pole.clientWidth, h = this.pole.clientHeight; if (!w || !h) return; this.w = w; this.h = h; const d = Math.min(devicePixelRatio || 1, this.sl ? 1 : 2) * this.jakosc; this.r.setPixelRatio(d); this.r.setSize(w, h, false); const W = w * d | 0, Hh = h * d | 0; this.rs.setSize(W, Hh); const f = Math.min(1, (this.sl ? 440 : 1150) * this.jakosc / W); this.rv.setSize(W * f | 0, Hh * f | 0); this.mk.uniforms.px.value.set(1 / this.rv.width, 1 / this.rv.height); this.k.aspect = w / h; this.ustawKam(); this.poRozmiarze?.(); this.rysuj(); }
  ustawKam() { this.kadr(this.k, this.k.aspect, this.przes); this.k.updateProjectionMatrix(); this.k.updateMatrixWorld(); this.ivp.multiplyMatrices(this.k.matrixWorld, this.k.projectionMatrixInverse); }
  dane({ a, b, nx, ny }) { const t = (o, d) => { if (!o) { o = new T.DataTexture(d, nx, ny, T.RGBAFormat); o.minFilter = o.magFilter = T.LinearFilter; } o.image.data = d; o.needsUpdate = true; return o; }; this.ta = t(this.ta, a); this.tb = t(this.tb, b); this.mo.uniforms.tA.value = this.mk.uniforms.tA.value = this.ta; this.mo.uniforms.tB.value = this.tb; }
  rzut(x, y, z = 0) { const v = new T.Vector3(x, y, z).project(this.k); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  odrzut(px, py) { const v = new T.Vector3(px / this.w * 2 - 1, 1 - py / this.h * 2, .5).unproject(this.k), d = v.sub(this.k.position), t = -this.k.position.z / d.z; return [this.k.position.x + d.x * t, this.k.position.y + d.y * t]; }
  // wnętrze stoi w miejscu: rysujemy je ponownie tylko po zmianie, a co klatkę sam dym i ogień
  rysuj(wnetrze = true, cienie = wnetrze) { if (!this.ta || !this.w) return; const { r } = this; if (wnetrze) { r.shadowMap.needsUpdate = cienie; r.setRenderTarget(this.rs); r.clear(); r.render(this.s, this.k); } this.q.material = this.mo; r.setRenderTarget(this.rv); r.render(this.sq, this.kq); this.q.material = this.mk; r.setRenderTarget(null); r.render(this.sq, this.kq); }
}
export const maskaTekstury = (g) => { const d = new Uint8Array(g.nx * g.ny * 4); g.st.forEach((x, k) => { d[k * 4] = x * 255; }); const t = new T.DataTexture(d, g.nx, g.ny, T.RGBAFormat); t.needsUpdate = true; return t; };
