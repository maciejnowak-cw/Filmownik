// Start aplikacji i nawigacja między ekranami.
// Każdy ekran ma własny adres po znaku #, np. #/film/693134. Dzięki temu
// działa przycisk „wstecz” przeglądarki i gest przesunięcia od krawędzi ekranu.
import { zaznaczKarte } from './menu.js';
import * as biblioteka from './widoki/biblioteka.js';
import * as szczegoly from './widoki/szczegoly.js';
import * as statystyki from './widoki/statystyki.js';
import * as oAplikacji from './widoki/o-aplikacji.js';
import * as szukaj from './widoki/szukaj.js';

// Adres → ekran, tytuł karty przeglądarki i podświetlona pozycja menu.
const EKRANY = {
  biblioteka: { widok: biblioteka, tytul: 'Biblioteka', karta: 'biblioteka' },
  film: { widok: szczegoly, tytul: 'Szczegóły filmu', karta: 'biblioteka' },
  statystyki: { widok: statystyki, tytul: 'Statystyki', karta: 'statystyki' },
  'o-aplikacji': { widok: oAplikacji, tytul: 'O aplikacji', karta: 'o-aplikacji' },
  szukaj: { widok: szukaj, tytul: 'Szukaj', karta: 'szukaj' },
};

const ekran = document.getElementById('ekran');
const przewiniecia = new Map(); // numer wpisu w historii → pozycja przewinięcia
let numer = 0;
let sprzatanie = null; // przerywa nasłuchy i pobieranie poprzedniego ekranu

history.scrollRestoration = 'manual';

function odczytajAdres() {
  const [sciezka, zapytanie = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [nazwa, parametr] = sciezka.split('/');
  return { nazwa, parametr, zapytanie: new URLSearchParams(zapytanie) };
}

function pokazEkran() {
  const adres = odczytajAdres();
  if (!EKRANY[adres.nazwa]) {
    location.replace('#/biblioteka');
    return;
  }

  if (sprzatanie) {
    przewiniecia.set(numer, scrollY);
    sprzatanie.abort();
  }
  const pierwszy = !sprzatanie;
  sprzatanie = new AbortController();

  // Nowy wpis w historii nie ma jeszcze numeru. Wpis z numerem to powrót.
  const powrot = history.state?.numer;
  if (powrot) {
    numer = powrot;
  } else {
    numer += 1;
    history.replaceState({ numer }, '');
  }

  const { widok, tytul, karta } = EKRANY[adres.nazwa];
  document.title = `${tytul} – Filmownik`;
  zaznaczKarte(karta);
  ekran.className = `ekran-${adres.nazwa}`;
  const { signal: sygnal } = sprzatanie;
  const gotowy = widok.pokaz(ekran, { ...adres, sygnal, wstecz });

  // Przy powrocie wracamy do miejsca, w którym użytkownik skończył. Wyniki
  // wyszukiwania pojawiają się chwilę później, dlatego ustawiamy je drugi raz.
  const pozycja = powrot ? (przewiniecia.get(numer) ?? 0) : 0;
  scrollTo(0, pozycja);
  if (pozycja) gotowy?.then(() => sygnal.aborted || scrollTo(0, pozycja));
  if (!pierwszy) ekran.focus({ preventScroll: true });
}

// Cofa do poprzedniego ekranu, a gdy go nie ma (np. wejście z linku) – do biblioteki.
function wstecz() {
  if (numer > 1) {
    history.back();
  } else {
    numer = 0; // biblioteka zastępuje pierwszy wpis w historii
    location.replace('#/biblioteka');
  }
}

// Plakat, którego nie da się pobrać, znika i odsłania grafikę zastępczą.
document.addEventListener('error', (zdarzenie) => {
  if (zdarzenie.target.matches?.('img[data-plakat]')) zdarzenie.target.remove();
}, true);

addEventListener('hashchange', pokazEkran);
pokazEkran();
