const lad = { mieszkanie: () => import('../sym/mieszkanie.js'), dym: () => import('../sym/dym.js'), pojazd: () => import('../sym/pojazd.js') };
for (const e of document.querySelectorAll('[data-sym]')) {
  const id = e.dataset.sym;
  const start = async () => { try { const m = lad[id] ? (await lad[id]()).default : (await import('../sym/male.js'))[id]; e.replaceChildren(); await m(e, JSON.parse(e.dataset.start || '{}')); } catch (b) { console.error(b); const p = document.createElement('p'); p.className = 'brak3d'; p.textContent = 'Ten symulator nie uruchomił się w Twojej przeglądarce. Treść rozdziału jest kompletna bez niego.'; e.replaceChildren(p); } };
  const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '400px' }); io.observe(e);
}
