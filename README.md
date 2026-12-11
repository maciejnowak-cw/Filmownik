# Filmownik

Osobisty katalog filmów do obejrzenia i obejrzanych. Aplikacja PWA w czystym HTML, CSS i JavaScripcie, bez frameworków i bez etapu budowania. Filmy pochodzą z [TMDB](https://www.themoviedb.org), a biblioteka, oceny i notatki są zapisywane w przeglądarce (localStorage).

## Uruchomienie

Aplikacja jest opublikowana na GitHub Pages. Niczego nie trzeba instalować ani konfigurować, potrzebny jest tylko internet:

**<https://maciejnowak-cw.github.io/Filmownik/>**

### Na iPhonie

1. Otwórz powyższy adres w Safari.
2. Wybierz **Udostępnij**. W nowszych wersjach iOS ta opcja jest w menu po lewej stronie paska adresu.
3. Wybierz **Do ekranu głównego** (w razie potrzeby najpierw **Pokaż więcej**), a potem **Dodaj**.
4. Uruchom Filmownik z ikony na ekranie głównym. Otworzy się na pełnym ekranie, bez paska Safari.

### Na komputerze

Otwórz powyższy adres w przeglądarce. Aby zobaczyć układ telefonu, włącz tryb urządzeń w narzędziach deweloperskich (w Chrome: F12, potem Ctrl+Shift+M, a na Macu Cmd+Option+I, potem Cmd+Shift+M).

### Co sprawdzić

Biblioteka jest na początku pusta, bo dane są zapisywane osobno na każdym urządzeniu.

1. Dotknij lupy i wpisz tytuł, np. „Diuna”.
2. Otwórz film i wybierz **Obejrzane** albo **Chcę obejrzeć**.
3. Obejrzany film oceń gwiazdkami i dodaj notatkę.
4. Wróć do **Biblioteki** i **Statystyk**, żeby zobaczyć zapisany film i wykres ocen.

### Uruchomienie z kodu źródłowego (opcjonalnie)

Potrzebne są Git i Python 3.

```bash
git clone https://github.com/maciejnowak-cw/Filmownik.git
cd Filmownik
python3 -m http.server 8080
```

Następnie otwórz <http://localhost:8080>. W systemie Windows zamiast `python3` wpisz `py`. Otwarcie pliku `index.html` dwuklikiem nie zadziała, bo przeglądarki nie wczytują modułów JavaScript spoza serwera.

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

Ten produkt korzysta z API TMDB, ale nie jest wspierany ani certyfikowany przez TMDB.
