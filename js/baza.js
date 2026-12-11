// Zapis biblioteki w localStorage, zgodnie z modelem danych z E2:
//   filmownik.filmy – dane filmów z TMDB
//   filmownik.wpisy – status, ocena i notatka użytkownika
const KLUCZ_FILMY = 'filmownik.filmy';
const KLUCZ_WPISY = 'filmownik.wpisy';
const KLUCZ_SZUKANE = 'filmownik.szukane';

export const CHCE = 'chce';
export const OBEJRZANE = 'obejrzane';

function wczytaj(klucz) {
  try {
    const dane = JSON.parse(localStorage.getItem(klucz));
    return Array.isArray(dane) ? dane : [];
  } catch {
    return [];
  }
}

// Zwraca false, gdy przeglądarka nie pozwala zapisać (np. brak miejsca).
function zapisz(klucz, dane) {
  try {
    localStorage.setItem(klucz, JSON.stringify(dane));
    return true;
  } catch {
    return false;
  }
}

// Biblioteka jako lista par { film, wpis }.
export function pobierzBiblioteke() {
  const filmy = new Map(wczytaj(KLUCZ_FILMY).map((film) => [film.id, film]));
  return wczytaj(KLUCZ_WPISY)
    .filter((wpis) => filmy.has(wpis.filmId))
    .map((wpis) => ({ film: filmy.get(wpis.filmId), wpis }));
}

export function znajdzWBibliotece(id) {
  return pobierzBiblioteke().find(({ film }) => film.id === id) ?? null;
}

// Dodaje film z podanym statusem albo zmienia status filmu, który już jest.
export function ustawStatus(film, status) {
  const teraz = new Date().toISOString();
  const wpisy = wczytaj(KLUCZ_WPISY);
  let wpis = wpisy.find((w) => w.filmId === film.id);

  if (!wpis) {
    const { id, tytul, rokPremiery, opis, plakat } = film;
    const filmy = wczytaj(KLUCZ_FILMY).filter((f) => f.id !== id);
    filmy.push({ id, tytul, rokPremiery, opis, plakat, zapisano: teraz });
    if (!zapisz(KLUCZ_FILMY, filmy)) return false;
    wpis = { filmId: id, status, ocena: null, notatka: '', dodano: teraz, obejrzano: null };
    wpisy.push(wpis);
  }

  wpis.status = status;
  wpis.obejrzano = status === OBEJRZANE ? (wpis.obejrzano ?? teraz) : null;
  if (status === CHCE) wpis.ocena = null; // ocenę mają tylko filmy obejrzane
  return zapisz(KLUCZ_WPISY, wpisy);
}

function zmienWpis(id, zmiany) {
  const wpisy = wczytaj(KLUCZ_WPISY);
  const wpis = wpisy.find((w) => w.filmId === id);
  if (!wpis) return false;
  Object.assign(wpis, zmiany);
  return zapisz(KLUCZ_WPISY, wpisy);
}

export const zapiszOcene = (id, ocena) => zmienWpis(id, { ocena });
export const zapiszNotatke = (id, notatka) => zmienWpis(id, { notatka: notatka.slice(0, 500) });

// Usuwa film razem z jego wpisem.
export function usunZBiblioteki(id) {
  return zapisz(KLUCZ_WPISY, wczytaj(KLUCZ_WPISY).filter((w) => w.filmId !== id))
    && zapisz(KLUCZ_FILMY, wczytaj(KLUCZ_FILMY).filter((f) => f.id !== id));
}

// Ostatnio wyszukiwane frazy: najnowsza pierwsza, najwyżej 8, bez powtórzeń.
export const pobierzSzukane = () => wczytaj(KLUCZ_SZUKANE).filter((fraza) => typeof fraza === 'string');

export function zapamietajSzukane(fraza) {
  const inne = pobierzSzukane().filter((f) => f.toLowerCase() !== fraza.toLowerCase());
  zapisz(KLUCZ_SZUKANE, [fraza, ...inne].slice(0, 8));
}

export const wyczyscSzukane = () => zapisz(KLUCZ_SZUKANE, []);
