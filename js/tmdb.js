// Komunikacja z TMDB: wyszukiwanie filmów, szczegóły i adresy obrazów.
import { KLUCZ_TMDB } from './config.js';

const ADRES = 'https://api.themoviedb.org/3';
const OBRAZY = 'https://image.tmdb.org/t/p';

// Błąd z rodzajem, po którym ekran wybiera właściwy komunikat:
// 'siec' | 'klucz' | 'brak' | 'serwer'
export class BladTmdb extends Error {
  constructor(rodzaj) {
    super(`TMDB: ${rodzaj}`);
    this.rodzaj = rodzaj;
  }
}

// Odpowiedzi z tej sesji, żeby powrót do wyników był natychmiastowy.
const pamiec = new Map();

async function pobierz(sciezka, parametry = {}) {
  if (!KLUCZ_TMDB) throw new BladTmdb('klucz');

  const url = new URL(ADRES + sciezka);
  url.search = new URLSearchParams({ language: 'pl-PL', ...parametry });
  if (pamiec.has(url.href)) return pamiec.get(url.href);

  const zadanie = new URL(url);
  const opcje = { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) };
  if (KLUCZ_TMDB.startsWith('eyJ')) opcje.headers.Authorization = `Bearer ${KLUCZ_TMDB}`;
  else zadanie.searchParams.set('api_key', KLUCZ_TMDB);

  let odpowiedz;
  try {
    odpowiedz = await fetch(zadanie, opcje);
  } catch {
    throw new BladTmdb('siec');
  }
  if (odpowiedz.status === 401) throw new BladTmdb('klucz');
  if (odpowiedz.status === 404) throw new BladTmdb('brak');
  if (!odpowiedz.ok) throw new BladTmdb('serwer');

  let dane;
  try {
    dane = await odpowiedz.json();
  } catch {
    throw new BladTmdb('serwer');
  }
  pamiec.set(url.href, dane);
  return dane;
}

// Zamienia film z TMDB na encję „Film” opisaną w specyfikacji E2.
function naFilm(dane) {
  return {
    id: dane.id,
    tytul: dane.title || dane.original_title || 'Bez tytułu',
    rokPremiery: Number(dane.release_date?.slice(0, 4)) || null,
    opis: dane.overview || '',
    plakat: dane.poster_path || '',
  };
}

export async function szukajFilmow(fraza, strona = 1) {
  const dane = await pobierz('/search/movie', { query: fraza, page: strona, include_adult: 'false' });
  return {
    filmy: dane.results.map(naFilm),
    razem: dane.total_results,
    strona: dane.page,
    stron: dane.total_pages,
  };
}

export async function pobierzFilm(id) {
  const dane = await pobierz(`/movie/${id}`);
  return { film: naFilm(dane), kadr: dane.backdrop_path || '' };
}

// Ścieżka obrazu z TMDB wygląda jak „/abc123.jpg”. Wszystko inne pomijamy.
export function adresObrazu(sciezka, szerokosc = 'w342') {
  return /^\/[\w-]+\.(jpg|png|svg)$/.test(sciezka ?? '') ? `${OBRAZY}/${szerokosc}${sciezka}` : '';
}
