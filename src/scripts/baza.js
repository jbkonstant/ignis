// Pytania własne (z wyjaśnieniami) i zestaw KG PSP w jednym formacie
export async function wczytaj(baza, wlasne) {
  const o = await fetch(baza + 'igo.json'); if (!o.ok) throw Error('igo.json ' + o.status);
  return [...wlasne.map((x) => ({ ...x, op: 'Pytanie własne' })), ...(await o.json()).map((x) => ({ id: 'igo-' + x.n, kg: true, s: x.s, d: x.d, m: x.m, u: x.u, op: `Zestaw KG PSP, pytanie ${x.n}${x.s ? ', dla grup specjalistycznych' : ''}`, img: x.i && { src: `${baza}igo/${x.n}.webp`, wh: x.i }, q: { t: x.t, o: x.o.map((t, i) => [t, i === x.k]) } }))];
}
