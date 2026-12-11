// Drobne funkcje wspólne dla wszystkich ekranów.
import { ikona } from './ikony.js';
import { adresObrazu } from './tmdb.js';

// Zabezpiecza tekst przed wstawieniem do HTML (tytuły z TMDB, notatki, frazy).
export function tekst(wartosc) {
  return String(wartosc ?? '').replace(/[&<>"']/g, (znak) => `&#${znak.charCodeAt(0)};`);
}

// Polska odmiana po liczbie: odmiana(5, 'film', 'filmy', 'filmów') → 'filmów'
export function odmiana(liczba, jeden, kilka, wiele) {
  if (liczba === 1) return jeden;
  const reszta = liczba % 10;
  const nascie = liczba % 100 >= 12 && liczba % 100 <= 14;
  return reszta >= 2 && reszta <= 4 && !nascie ? kilka : wiele;
}

// Plakat filmu. Bez plakatu zostaje grafika zastępcza z ikoną klapsa i tytułem.
export function plakat(film, { ozdobny = true } = {}) {
  const adres = adresObrazu(film.plakat);
  const obraz = adres
    ? `<img src="${adres}" alt="${ozdobny ? '' : tekst(`Plakat filmu ${film.tytul}`)}" loading="lazy" decoding="async" data-plakat>`
    : '';
  return `<div class="plakat">
    <div class="plakat-brak" aria-hidden="true">${ikona('film-slate')}<span>${tekst(film.tytul)}</span></div>
    ${obraz}
  </div>`;
}

// Komunikat na środku ekranu: pusta biblioteka, brak sieci, brak wyników.
export function komunikat({ ikona: nazwa, tytul, opis, akcje = '', wysoko = false }) {
  return `<section class="komunikat${wysoko ? ' komunikat-wysoko' : ''}">
    <div class="komunikat-ikona">${ikona(nazwa, 40)}</div>
    <h2>${tekst(tytul)}</h2>
    <p>${tekst(opis)}</p>
    ${akcje}
  </section>`;
}

// Komunikat dopasowany do rodzaju błędu z tmdb.js.
export function komunikatBledu(blad) {
  const ponow = '<button class="przycisk-glowny" data-ponow>Spróbuj ponownie</button>';
  const biblioteka = '<a class="przycisk-cichy" href="#/biblioteka">Przejdź do biblioteki</a>';
  const tresc = {
    siec: {
      ikona: 'wifi-slash',
      tytul: 'Brak połączenia z internetem',
      opis: 'Wyszukiwanie filmów wymaga internetu. Twoja biblioteka działa bez niego.',
      akcje: ponow + biblioteka,
    },
    klucz: {
      ikona: 'info',
      tytul: 'Potrzebny klucz TMDB',
      opis: 'Wpisz poprawny klucz API w pliku js/config.js i odśwież stronę.',
      akcje: biblioteka,
    },
    brak: {
      ikona: 'film-slate',
      tytul: 'Nie ma takiego filmu',
      opis: 'TMDB nie zna filmu o tym adresie. Znajdź go w wyszukiwarce.',
      akcje: '<a class="przycisk-glowny" href="#/szukaj">Szukaj filmów</a>',
    },
  }[blad.rodzaj] ?? {
    ikona: 'info',
    tytul: 'TMDB nie odpowiada',
    opis: 'Serwer z filmami ma chwilowy problem. Spróbuj za moment.',
    akcje: ponow + biblioteka,
  };
  return komunikat(tresc);
}

let znikanie;
export function powiadom(tresc) {
  const pole = document.getElementById('powiadomienie');
  pole.textContent = tresc;
  pole.classList.add('widoczne');
  clearTimeout(znikanie);
  znikanie = setTimeout(() => pole.classList.remove('widoczne'), 2600);
}

export const powiadomOBledzieZapisu = () =>
  powiadom('Nie udało się zapisać. Sprawdź wolne miejsce i tryb prywatny.');

// Pytanie w okienku. Zwraca Promise z true, gdy użytkownik potwierdzi.
export function zapytaj(tytul, opis, potwierdzenie) {
  const okno = document.getElementById('pytanie');
  okno.querySelector('h2').textContent = tytul;
  okno.querySelector('p').textContent = opis;
  okno.querySelector('[value=tak]').textContent = potwierdzenie;
  okno.showModal();

  // Czekamy na kliknięcie przycisku (submit) albo Esc (cancel). Zdarzenie close
  // bywa opóźnione i mogłoby trafić do następnego pytania.
  return new Promise((gotowe) => {
    const nasluch = new AbortController();
    const odpowiedz = (zgoda) => {
      nasluch.abort();
      gotowe(zgoda);
    };
    okno.addEventListener('submit', (zdarzenie) => odpowiedz(zdarzenie.submitter?.value === 'tak'), nasluch);
    okno.addEventListener('cancel', () => odpowiedz(false), nasluch);
    // Przejście na inny ekran, np. gestem wstecz, zamyka pytanie bez zgody.
    addEventListener('hashchange', () => {
      okno.close();
      odpowiedz(false);
    }, nasluch);
  });
}
