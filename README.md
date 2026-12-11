# Filmownik

Osobisty katalog filmów do obejrzenia i obejrzanych. Aplikacja PWA w czystym HTML, CSS i JavaScripcie, bez frameworków i bez etapu budowania. Filmy pochodzą z [TMDB](https://www.themoviedb.org), a biblioteka, oceny i notatki są zapisywane w przeglądarce (localStorage).

## Uruchomienie

1. Załóż konto na themoviedb.org i skopiuj klucz ze strony <https://www.themoviedb.org/settings/api>.
2. Wklej klucz do pliku `js/config.js`.
3. W folderze projektu uruchom serwer (potrzebny jest Python 3):

   ```bash
   python3 -m http.server 8080
   ```

4. Otwórz <http://localhost:8080>.

Otwarcie pliku `index.html` dwuklikiem nie zadziała, bo przeglądarki nie wczytują modułów JavaScript spoza serwera.

## Struktura

```
index.html              szkielet strony
manifest.webmanifest    nazwa, ikony i kolory aplikacji PWA
css/style.css           wygląd wszystkich ekranów
czcionki/, ikony/       Roboto, ikona aplikacji, logo TMDB
js/app.js               start aplikacji i nawigacja między ekranami
js/menu.js              dolne menu
js/config.js            klucz do TMDB
js/tmdb.js              wyszukiwanie i szczegóły filmów
js/baza.js              zapis biblioteki w localStorage
js/ikony.js             ikony Phosphor w SVG
js/pomocnicze.js        plakaty, komunikaty, okienko potwierdzenia
js/widoki/              po jednym pliku na ekran
```

## Adresy ekranów

| Ekran | Adres |
| --- | --- |
| Biblioteka | `#/biblioteka` |
| Szczegóły filmu | `#/film/{id z TMDB}` |
| Statystyki | `#/statystyki` |
| O aplikacji | `#/o-aplikacji` |
| Szukaj i wyniki | `#/szukaj`, `#/szukaj?q=tytuł` |

Ten produkt korzysta z API TMDB, ale nie jest wspierany ani certyfikowany przez TMDB.
