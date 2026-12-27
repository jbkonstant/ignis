import { el } from '../sym/ui.js';
import { zapisz } from './postep.js';
export const tasuj = (a) => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// egzamin: bez wyjaśnienia do końca; w nauce wybór odpowiedzi od razu ją sprawdza
export function pytanie(rodzic, r, { egzamin = false, naglowek, po } = {}) {
  const kg = r.kg, f = el('fieldset', 'pytanie'), lg = el('legend'); if (naglowek) lg.append(el('span', 'nr', naglowek)); lg.append(el('span', '', r.q.t)); f.append(lg); if (r.img) { const g = el('img', 'rys'); g.loading = 'lazy'; g.src = r.img.src; [g.width, g.height] = r.img.wh; g.alt = 'Ilustracja z arkusza do tego pytania'; f.append(g); }
  const op = kg ? r.q.o : tasuj(r.q.o), poz = []; let wyb = null, koniec = false;
  op.forEach(([t], i) => { const l = el('label', 'odp'), n = el('input'); n.type = 'radio'; n.name = 'q-' + r.id; n.addEventListener('change', () => { wyb = i; if (egzamin) po?.(op[i][1]); else { ujawnij(); w.focus({ preventScroll: true }); } });
    // strzałki tylko przechodzą między odpowiedziami, inaczej z klawiatury sprawdzałaby się pierwsza z brzegu
    if (!egzamin) n.addEventListener('keydown', (e) => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); poz[(i + k + poz.length) % poz.length].querySelector('input').focus(); } else if (e.key === 'Enter') n.click(); });
    l.append(n, el('span', '', (kg ? 'abcdefgh'[i] + ') ' : '') + t)); const d = el('div', 'poz'); d.append(l); poz.push(d); f.append(d); });
  const w = el('p', 'werdykt'); w.tabIndex = -1; w.setAttribute('role', 'status');
  const ujawnij = () => { if (koniec) return; koniec = true; const ok = wyb != null && op[wyb][1]; op.forEach(([, d, wy], i) => { poz[i].classList.add(d ? 'dobra' : 'zla'); if (i === wyb) poz[i].classList.add('wybrana'); poz[i].querySelector('input').disabled = true; if (kg && !d) return; const p = el('p', 'wyj'); p.append(el('strong', '', d ? 'Dobra odpowiedź' + (kg ? ' według klucza KG PSP.' : '. ') : 'Błędna. '), wy ?? ''); poz[i].append(p); }); if (r.u) { const n = el('p', 'dsp'); n.append(el('strong', '', 'Uwaga do klucza. '), r.u); f.append(n); } w.textContent = ok ? 'Dobrze.' : wyb == null ? 'Brak odpowiedzi.' : kg ? 'To nie ta odpowiedź. Dobra jest zaznaczona na zielono.' : 'To nie ta odpowiedź. Przeczytaj, co jest nie tak z każdą.'; zapisz(r.id, ok); if (!egzamin) po?.(ok); return ok; };
  f.append(w); rodzic.append(f); return { ujawnij, get ok() { return wyb != null && op[wyb][1]; }, get jest() { return wyb != null; } };
}
