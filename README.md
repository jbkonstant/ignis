# Teoria pożaru

Bezpłatna, interaktywna nauka teorii pożarnictwa po polsku. Astro i Three.js, bez kont i bez serwera.

**Wersja robocza, przed weryfikacją instruktora.** Strona uczy teorii. Nie zastępuje szkolenia, ćwiczeń, instrukcji sprzętu ani poleceń dowódcy.

## Uruchomienie

```
npm install
npm run dev
npm test       # kierunek i skala modelu pożaru, wzory, źródła w treści (ok. pół minuty)
npm run build
```

## Gdzie co zmienić

- `src/dane/strona.js`: nazwa i hasło (robocze).
- `src/dane/rozdzialy.js`: treść, pytania i kody źródeł. Nowe twierdzenie bez kodu źródła nie wchodzi.
- `src/dane/kursy.js`: rozdziały w przygotowaniu. `src/dane/niepewne.js`: lista dla instruktora.
- `src/dane/rady.js`: rady i ciekawostki, każda z kodem źródła.
- `src/sym/pole.js`: model polowy pożaru (przepływ, ciepło, tlen, spalanie). `silnik.js` liczy go w osobnym wątku, `widok3d.js` i `shadery.js` rysują.
- `public/modele/`: modele 3D z licencjami opisanymi na stronie Źródła. `public/migawki/`: zapisane stany początkowe symulacji.

## Przed ogłoszeniem strony

1. Instruktor sprawdza treść i listę „Do sprawdzenia”.
2. Uzupełnij dane prowadzącego w regulaminie i prywatności.
3. Usuń `noindex` w `src/layouts/Baza.astro` i napis „Wersja robocza”.

## Publikacja

Settings, Pages, Source: **GitHub Actions**. Każdy push do `main` uruchamia testy, budowanie i publikację.
