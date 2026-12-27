import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry, model } from './widok3d.js';
import { uklad, suwak, el, spokoj, petla } from './ui.js';
const NIGDY = 'Nigdy nie tnij, nie zgniataj i nie otwieraj', KARTA = 'Tylko po sprawdzeniu w karcie ratowniczej tego modelu';
const EL = {
  aku: ['Akumulator wysokiego napięcia', NIGDY, 'Najczęściej płaski, pod podłogą. Napięcie około 200–950 V. Uszkodzony może zapalić się także z opóźnieniem.', 200],
  prz: ['Pomarańczowe przewody', NIGDY, 'Łączą akumulator z podzespołami napędu i gniazdem ładowania. Przebieg zależy od modelu.', 145],
  sil: ['Silnik i falownik', NIGDY, 'Falownik zamienia prąd stały na przemienny dla silnika. Napięcie może utrzymywać się tu także po odłączeniu.', 150],
  lad: ['Gniazdo ładowania', NIGDY, 'Bywa z przodu, z tyłu albo z boku. Prowadzą do niego przewody wysokiego napięcia.', 120],
  b12: ['Akumulator 12 V', KARTA, 'Zasila sterowanie. Zasady KG PSP każą zacząć odłączanie od bieguna ujemnego. Miejsce i kolejność podaje karta.', 25],
  slu: ['Słupki, dach i progi', KARTA, 'Mogą kryć generatory gazu poduszek, wzmocnienia i przewody. Dlatego nie oznaczamy tu miejsc wolnych do cięcia.', 215],
};
export default async function (root) {
  const [ob, st] = uklad(root), pole = el('div', 'scena3d'); ob.append(pole);
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.25; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', 'Model auta z półprzezroczystym nadwoziem, akumulatorem pod podłogą, pomarańczowymi przewodami i napędem. Opis elementów znajduje się obok.'); pole.append(r.domElement);
  const s = new T.Scene(), k = new T.PerspectiveCamera(24, 1.6, .1, 60); s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture; s.environmentIntensity = .75; const d = new T.DirectionalLight(0xffeadc, 2.4); d.position.set(3, 7, 4); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 8; Object.assign(d.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); d.shadow.normalBias = .02; s.add(d); const kr = new T.DirectionalLight(0xff8a70, 1.6); kr.position.set(-5, 2.5, -5); s.add(kr);
  const pod = new T.Mesh(new T.CircleGeometry(9, 64), new T.ShadowMaterial({ opacity: .5 })); pod.rotation.x = -Math.PI / 2; pod.receiveShadow = true; s.add(pod);
  const auto = new T.Group(); s.add(auto); const cz = {}, karo = []; let brudne = true, wyb = 'aku', kat = 38, cel = 38;
  const ram = () => { const w = pole.clientWidth, h = pole.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(w, h, false); k.aspect = w / h; const dl = 9.3 * Math.max(1, 1.45 / k.aspect); k.position.set(0, dl * .34, dl * .94); k.lookAt(0, .5, 0); k.updateProjectionMatrix(); brudne = true; }; new ResizeObserver(ram).observe(pole);
  const m = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .45, metalness: .35, transparent: true, ...o }), daj = (id, ...x) => { for (const q of x) { q.castShadow = true; q.renderOrder = 1; (cz[id] ??= []).push(q); auto.add(q); } }, b = (w, h, l, c, x, y, z, o) => { const q = new T.Mesh(new RoundedBoxGeometry(w, h, l, 3, Math.min(w, h, l) * .16), m(c, o)); q.position.set(x, y, z); return q; }, wal = (R, l, c, x, y, z, os = 'z') => { const q = new T.Mesh(new T.CylinderGeometry(R, R, l, 40), m(c, { metalness: .75, roughness: .32 })); q.rotation[os] = Math.PI / 2; q.position.set(x, y, z); return q; };
  // oś długa: z. Akumulator między osiami, napęd z tyłu, 12 V z przodu
  const PRZOD = 1;
  daj('aku', b(1.34, .13, 1.78, 0x6f7f88, 0, .235, .08)); for (let i = 0; i < 6; i++) for (const x of [-.32, .32]) daj('aku', b(.6, .05, .25, 0x9fb0b8, x, .32, -.66 + i * .295));
  daj('sil', wal(.17, .46, 0xaab4b9, 0, .34, -1.22 * PRZOD), wal(.12, .7, 0x7c878d, 0, .34, -1.22 * PRZOD), b(.44, .15, .32, 0xc3ccd0, 0, .6, -1.16 * PRZOD)); for (let i = 0; i < 6; i++) daj('sil', b(.4, .02, .018, 0x98a3a8, 0, .685, -1.28 + i * .05));
  const rura = (...p) => { const q = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => new T.Vector3(...a)), false, 'catmullrom', .35), 80, .021, 12), m(0xff6a00, { metalness: 0, roughness: .38 })); return q; };
  daj('prz', rura([.12, .3, -.78], [.13, .36, -.95], [.12, .5, -1.02], [.12, .58, -1.06]), rura([-.12, .3, -.78], [-.13, .36, -.95], [-.12, .5, -1.02], [-.12, .58, -1.06]), rura([.5, .3, -.78], [.62, .34, -.95], [.86, .52, -1.3], [.98, .62, -1.45]), rura([.4, .3, .95], [.42, .3, 1.15], [.3, .36, 1.4], [.1, .4, 1.55])); daj('prz', b(.16, .1, .12, 0xff6a00, 0, .4, 1.6, { metalness: 0 }));
  daj('lad', wal(.075, .07, 0xff6a00, 1.0, .64, -1.48), wal(.04, .09, 0x26090f, 1.01, .64, -1.48)); daj('b12', b(.24, .17, .17, 0x2f3438, -.42, .5, 1.55), wal(.017, .03, 0xc7ced1, -.49, .6, 1.55, 'y'), wal(.017, .03, 0xe2684e, -.35, .6, 1.55, 'y'));
  const stan = () => { for (const [i, ms] of Object.entries(cz)) for (const q of ms) { const a = i === wyb; q.material.opacity = a ? 1 : i === 'slu' ? .5 : .85; q.material.emissive?.setHex(a ? 0xff5a2a : 0); q.material.emissiveIntensity = a ? (i === 'prz' || i === 'lad' ? .55 : .2) : 0; q.material.depthWrite = true; } brudne = true; };
  const opis = el('div', 'opis-elementu'); opis.setAttribute('role', 'status'); const lista = el('div', 'elementy'), pr = {}; lista.setAttribute('role', 'group'); lista.setAttribute('aria-label', 'Elementy pojazdu');
  const wybierz = (id, obr = true) => { wyb = id; for (const i in pr) pr[i].setAttribute('aria-pressed', i === id); const [t, z, o, a] = EL[id]; opis.replaceChildren(el('h4', '', t), el('p', z === NIGDY ? 'zakaz' : 'karta', z), el('p', '', o)); if (obr) { cel = a > 180 ? a - 360 : a; O.v = cel; if (spokoj()) kat = cel; } stan(); };
  for (const id in EL) { const q = el('button', '', EL[id][0]); q.type = 'button'; q.addEventListener('click', () => wybierz(id)); pr[id] = q; lista.append(q); } st.append(lista, opis);
  const O = suwak(st, { t: 'Obrót auta', min: -180, max: 180, krok: 5, v: 38, j: '°' }, (v) => { cel = v; if (spokoj()) kat = v; brudne = true; }), N = suwak(st, { t: 'Widoczność nadwozia', min: 0, max: 100, krok: 5, v: 35, j: '%' }, () => nadw());
  const nadw = () => { const v = N.v / 100; for (const q of karo) { q.visible = v > 0; q.material.opacity = v >= 1 ? 1 : q.szklo ? v * .3 : v * .5; q.material.transparent = v < 1 || q.szklo; q.material.depthWrite = v > .85; } brudne = true; };
  wybierz('aku', false); ram();
  let cx = null; pole.addEventListener('pointerdown', (e) => { cx = e.clientX; pole.setPointerCapture(e.pointerId); }); pole.addEventListener('pointermove', (e) => { if (cx == null) return; let v = cel + (e.clientX - cx) * .45; cx = e.clientX; if (v > 180) { v -= 360; kat -= 360; } if (v < -180) { v += 360; kat += 360; } cel = v; if (spokoj()) kat = v; O.v = v; brudne = true; }); for (const z of ['pointerup', 'pointercancel']) pole.addEventListener(z, () => { cx = null; });
  petla(pole, (dt) => { if (Math.abs(cel - kat) > .05) { kat += (cel - kat) * Math.min(1, dt * 6); brudne = true; } if (!brudne) return; brudne = false; auto.rotation.y = kat * Math.PI / 180; r.render(s, k); });
  const a = await model('auto'); const wn = []; a.traverse((q) => { if (!q.isMesh) return; const n = q.material.name || '', nn = (q.name + ' ' + (q.parent?.name || '')); if (/License|Emblem/i.test(nn) || n === 'License') { q.visible = false; return; } q.castShadow = !/Glass/.test(n);
    if (/Pillar|Cage/i.test(nn)) { q.material = q.material.clone(); q.material.transparent = true; q.material.color?.set(0xb99aa2); (cz.slu ??= []).push(q); return; }
    if (/Tire|Rim|Disc|Brake$|Hardware/.test(n)) { q.material = q.material.clone(); return; }
    q.material = q.material.clone(); q.material.transmission = 0; q.szklo = /Glass|light/i.test(n); if (/Paint|Panel/.test(n) && q.material.color) { q.material.color.set(0xe6d9d6); q.material.metalness = .15; } if (/Interior|Floormat|Dashboard/.test(n) && q.material.color) q.material.color.lerp(new T.Color(0xb9a6a6), .5); q.renderOrder = 2; karo.push(q); });
  auto.add(a); auto.position.z = -.24; nadw(); stan();
}
