// Postęp zostaje w tej przeglądarce. Błąd zapisu nie może zepsuć nauki.
const K = 'teoria-pozaru';
export function czytaj() { try { const x = JSON.parse(localStorage.getItem(K)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } }
export function zapisz(id, dobrze) { const p = czytaj(); p[id] = dobrze ? 1 : 0; try { localStorage.setItem(K, JSON.stringify(p)); return true; } catch { return false; } }
export function usun() { try { localStorage.removeItem(K); } catch { /* nic do usunięcia */ } }
