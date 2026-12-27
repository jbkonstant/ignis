let n = 0;
export const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
export const pl = (x, m = 0) => x.toLocaleString('pl-PL', { maximumFractionDigits: m, minimumFractionDigits: m });
export function suwak(rodzic, { t, min, max, krok = 1, v, j = '', f = (x) => pl(x) + (j ? (/^[%°]/.test(j) ? '' : ' ') + j : '') }, zmiana) {
  const w = el('div', 'suwak'), l = el('label'), o = el('output'), i = el('input');
  i.type = 'range'; Object.assign(i, { min, max, step: krok, id: 's' + ++n }); i.value = v;
  l.htmlFor = o.htmlFor = i.id; l.textContent = t;
  const pokaz = () => { i.style.setProperty('--w', (i.value - min) / (max - min) * 100 + '%'); o.textContent = f(+i.value); i.setAttribute('aria-valuetext', f(+i.value)); };
  i.addEventListener('input', () => { pokaz(); zmiana?.(+i.value); });
  w.append(l, o, i); rodzic.append(w); pokaz();
  return { get v() { return +i.value; }, set v(x) { i.value = x; pokaz(); } };
}
export function wybor(rodzic, t, opcje, v, zmiana) {
  const f = el('fieldset', 'wybor'); f.append(el('legend', '', t)); const nazwa = 'w' + ++n; let akt = v;
  for (const [id, op] of Object.entries(opcje)) {
    const l = el('label'), i = el('input'); i.type = 'radio'; i.name = nazwa; i.value = id; i.checked = id === v;
    i.addEventListener('change', () => { akt = id; zmiana?.(id); }); l.append(i, el('span', '', op)); f.append(l);
  }
  rodzic.append(f); return { get v() { return akt; } };
}
export function przycisk(rodzic, t, klik, cls = '') { const b = el('button', cls, t); b.type = 'button'; b.addEventListener('click', klik); rodzic.append(b); return b; }
export function wynik(rodzic, t) { const d = el('div', 'odczyt'), a = el('span', '', t), b = el('strong', '', '–'); d.append(a, b); rodzic.append(d); return (x) => { b.textContent = x; }; }
export function wniosek(rodzic) { const p = el('p', 'wniosek'); p.setAttribute('role', 'status'); rodzic.append(p); let o = ''; return (x) => { if (x !== o) p.textContent = o = x; }; }
export function uklad(rodzic) { const o = el('div', 'obraz'), s = el('div', 'ster'); rodzic.append(o, s); return [o, s]; }
export function plotno(rodzic, opis, prop, rysuj) {
  const c = el('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', opis); rodzic.append(c); const g = c.getContext('2d');
  const odsw = () => { const w = c.clientWidth, h = Math.round(w * (typeof prop === 'function' ? prop(w) : prop)); if (!w) return; const d = Math.min(2, devicePixelRatio || 1);
    c.style.height = h + 'px'; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); rysuj(g, w, h); };
  new ResizeObserver(odsw).observe(c); return odsw;
}
export const spokoj = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// pętla działa tylko, gdy element jest widoczny
export function petla(e, f) {
  let id = 0, prev = 0, wid = false; const t = (x) => { id = 0; const dt = Math.min(0.1, (x - prev) / 1000 || 0.016); prev = x; f(dt); if (wid) id = requestAnimationFrame(t); };
  new IntersectionObserver(([x]) => { wid = x.isIntersecting; if (wid && !id) { prev = performance.now(); id = requestAnimationFrame(t); } }).observe(e);
}
export function strzalka(g, x, y, dx, gr, kol) {
  if (Math.abs(dx) < 6) return; const s = Math.sign(dx), a = gr * 2.2; g.strokeStyle = g.fillStyle = kol; g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx - s * a, y); g.stroke();
  g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx - s * a * 1.2, y - a * .8); g.lineTo(x + dx - s * a * 1.2, y + a * .8); g.fill();
}
export const FONT = '"Archivo Variable", system-ui, sans-serif';
