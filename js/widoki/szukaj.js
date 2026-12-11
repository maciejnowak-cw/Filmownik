// Ekran 5: Szukaj, 5a: wyniki, 7: brak internetu i 8: brak wyników.
import {
  CHCE, pobierzSzukane, ustawStatus, wyczyscSzukane, zapamietajSzukane, znajdzWBibliotece,
} from '../baza.js';
import { ikona } from '../ikony.js';
import {
  komunikat, komunikatBledu, odmiana, plakat, powiadom, powiadomOBledzieZapisu, tekst,
} from '../pomocnicze.js';
import { szukajFilmow } from '../tmdb.js';

const PRZERWA = 450; // ms bez pisania, po których startuje wyszukiwanie
const wczytaneStrony = new Map(); // fraza → liczba pokazanych stron wyników

export function pokaz(ekran, { zapytanie, sygnal }) {
  const poczatkowa = (zapytanie.get('q') ?? '').trim();

  ekran.innerHTML = `
    <h1>Szukaj</h1>
    <form class="pole-szukania" role="search">
      ${ikona('magnifying-glass', 20)}
      <input type="search" name="q" value="${tekst(poczatkowa)}" placeholder="Tytuł filmu" aria-label="Tytuł filmu"
        enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="100">
    </form>
    <div class="tresc"></div>`;

  const formularz = ekran.querySelector('form');
  const pole = ekran.querySelector('input');
  const tresc = ekran.querySelector('.tresc');
  let zegar;
  let biezaca = null;

  sygnal.addEventListener('abort', () => clearTimeout(zegar));

  // Pokazuje wyniki dla frazy. Adres zmienia się razem z nią, więc powrót
  // ze szczegółów filmu i odświeżenie strony wracają do tych samych wyników.
  async function szukaj(fraza, ponownie = false) {
    clearTimeout(zegar);
    if (fraza === biezaca && !ponownie) return;
    biezaca = fraza;
    history.replaceState(history.state, '', fraza ? `#/szukaj?${new URLSearchParams({ q: fraza })}` : '#/szukaj');

    if (!fraza) {
      pokazOstatnie(tresc);
      return;
    }
    if (!tresc.querySelector('.wyniki')) {
      tresc.innerHTML = '<p class="wczytywanie" role="status">Szukam…</p>';
    }

    const nieaktualne = () => sygnal.aborted || biezaca !== fraza;
    try {
      const ile = wczytaneStrony.get(fraza) ?? 1;
      const strony = await Promise.all(Array.from({ length: ile }, (_, i) => szukajFilmow(fraza, i + 1)));
      if (!nieaktualne()) pokazWyniki(tresc, fraza, strony, nieaktualne);
    } catch (blad) {
      if (nieaktualne()) return;
      tresc.innerHTML = komunikatBledu(blad);
      tresc.querySelector('[data-ponow]')?.addEventListener('click', () => szukaj(fraza, true));
    }
  }

  pole.addEventListener('input', () => {
    clearTimeout(zegar);
    const fraza = pole.value.trim();
    if (fraza) zegar = setTimeout(szukaj, PRZERWA, fraza);
    else szukaj('');
  });
  formularz.addEventListener('submit', (zdarzenie) => {
    zdarzenie.preventDefault();
    const fraza = pole.value.trim();
    if (fraza) zapamietajSzukane(fraza);
    pole.blur(); // chowa klawiaturę
    szukaj(fraza);
  });

  return szukaj(poczatkowa);
}

function pokazOstatnie(tresc) {
  const frazy = pobierzSzukane();
  if (!frazy.length) {
    tresc.innerHTML = '<p class="podpowiedz">Wpisz tytuł, a pokażę pasujące filmy z TMDB.</p>';
    return;
  }
  tresc.innerHTML = `
    <header class="naglowek-sekcji">
      <h2>Ostatnio wyszukiwane</h2>
      <button data-wyczysc aria-label="Wyczyść ostatnio wyszukiwane">Wyczyść</button>
    </header>
    <ul class="ostatnie">${frazy.map((fraza) => `
      <li><a href="#/szukaj?${new URLSearchParams({ q: fraza })}">
        ${ikona('magnifying-glass', 18)}<span>${tekst(fraza)}</span>${ikona('caret-left', 16)}
      </a></li>`).join('')}
    </ul>`;
  tresc.querySelector('[data-wyczysc]').addEventListener('click', () => {
    wyczyscSzukane();
    pokazOstatnie(tresc);
  });
}

function pokazWyniki(tresc, fraza, strony, nieaktualne) {
  const { razem, stron } = strony[0];
  if (!razem) {
    tresc.innerHTML = komunikat({
      ikona: 'magnifying-glass',
      tytul: `Brak wyników dla „${fraza}”`,
      opis: 'Sprawdź pisownię albo wpisz inny tytuł.',
    });
    return;
  }

  // TMDB bywa, że powtarza film na kolejnej stronie – zostawiamy pierwszy.
  const filmy = new Map();
  for (const { filmy: lista } of strony) {
    for (const film of lista) if (!filmy.has(film.id)) filmy.set(film.id, film);
  }

  tresc.innerHTML = `
    <p class="liczba-wynikow" role="status">${razem.toLocaleString('pl')} ${
      odmiana(razem, 'wynik', 'wyniki', 'wyników')} dla „${tekst(fraza)}”</p>
    <ul class="wyniki">${[...filmy.values()].map(wynik).join('')}</ul>
    ${strony.length < stron ? '<button class="przycisk-maly dalej" data-dalej>Pokaż więcej</button>' : ''}`;

  // Fraza trafia do historii dopiero, gdy użytkownik skorzysta z wyników.
  tresc.querySelector('.wyniki').addEventListener('click', (zdarzenie) => {
    const dodaj = zdarzenie.target.closest('[data-dodaj]');
    if (dodaj || zdarzenie.target.closest('a')) zapamietajSzukane(fraza);
    if (!dodaj) return;
    if (!ustawStatus(filmy.get(Number(dodaj.dataset.dodaj)), CHCE)) {
      powiadomOBledzieZapisu();
      return;
    }
    dodaj.outerHTML = wBibliotece();
    powiadom('Dodano do listy „Chcę obejrzeć”');
  });

  tresc.querySelector('[data-dalej]')?.addEventListener('click', async (zdarzenie) => {
    const przycisk = zdarzenie.currentTarget;
    przycisk.disabled = true;
    try {
      const nastepna = await szukajFilmow(fraza, strony.length + 1);
      if (nieaktualne()) return;
      wczytaneStrony.set(fraza, strony.length + 1);
      const pozycja = scrollY;
      pokazWyniki(tresc, fraza, [...strony, nastepna], nieaktualne);
      scrollTo(0, pozycja);
    } catch {
      if (nieaktualne()) return;
      przycisk.disabled = false;
      powiadom('Nie udało się pobrać kolejnych filmów. Spróbuj ponownie.');
    }
  });
}

const wBibliotece = () => `<span class="w-bibliotece">${ikona('check', 15)}W bibliotece</span>`;

function wynik(film) {
  return `<li>
    ${plakat(film)}
    <div>
      <h2><a href="#/film/${film.id}">${tekst(film.tytul)}</a></h2>
      <p class="rok">${film.rokPremiery ?? 'Rok nieznany'}</p>
      <p class="opis">${tekst(film.opis || 'Brak polskiego opisu')}</p>
      ${znajdzWBibliotece(film.id)
        ? wBibliotece()
        : `<button class="dodaj" data-dodaj="${film.id}" aria-label="${tekst(`Chcę obejrzeć: ${film.tytul}`)}">${ikona('plus', 15)}Chcę obejrzeć</button>`}
    </div>
  </li>`;
}
