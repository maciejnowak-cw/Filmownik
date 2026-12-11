// Ekran 1: Biblioteka. Gdy nie ma żadnego filmu – ekran 6: pusta biblioteka.
import { CHCE, OBEJRZANE, pobierzBiblioteke } from '../baza.js';
import { ikona } from '../ikony.js';
import { komunikat, odmiana, plakat, powiadom, tekst } from '../pomocnicze.js';

const FILTRY = [
  ['wszystkie', 'Wszystkie'],
  [CHCE, 'Chcę obejrzeć'],
  [OBEJRZANE, 'Obejrzane'],
];

const poTytule = (a, b) => a.film.tytul.localeCompare(b.film.tytul, 'pl');
const SORTOWANIE = {
  dodano: { nazwa: 'ostatnio dodane', porownaj: (a, b) => b.wpis.dodano.localeCompare(a.wpis.dodano) },
  tytul: { nazwa: 'tytuł', porownaj: poTytule },
  ocena: {
    nazwa: 'ocena',
    porownaj: (a, b) => (b.wpis.ocena ?? 0) - (a.wpis.ocena ?? 0) || poTytule(a, b),
  },
};

// Wybór zostaje zapamiętany przy przechodzeniu między ekranami.
let filtr = 'wszystkie';
let sortowanie = 'dodano';

export function pokaz(ekran) {
  const filmy = pobierzBiblioteke();

  if (!filmy.length) {
    ekran.innerHTML = `<h1>Biblioteka</h1>${komunikat({
      ikona: 'popcorn',
      tytul: 'Biblioteka jest pusta',
      opis: 'Wyszukaj film i dodaj go do listy „Chcę obejrzeć”.',
      akcje: '<a class="przycisk-glowny" href="#/szukaj">Szukaj filmów</a>',
      wysoko: true,
    })}`;
    return;
  }

  ekran.innerHTML = `
    <header class="naglowek">
      <h1>Biblioteka</h1>
      <button class="przycisk-maly" data-losuj aria-label="Wylosuj film z listy „Chcę obejrzeć”">${ikona('shuffle', 18)}Wylosuj</button>
    </header>
    <div class="filtr" role="group" aria-label="Filtr statusu">
      ${FILTRY.map(([wartosc, nazwa]) => `<button data-filtr="${wartosc}">${nazwa}</button>`).join('')}
    </div>
    <div class="sortowanie">
      <label>
        <span>Sortuj:</span>
        <select>
          ${Object.entries(SORTOWANIE).map(([klucz, { nazwa }]) =>
            `<option value="${klucz}"${klucz === sortowanie ? ' selected' : ''}>${nazwa}</option>`).join('')}
        </select>
        ${ikona('caret-down', 16)}
      </label>
      <span class="licznik" role="status"></span>
    </div>
    <ul class="siatka"></ul>
    <p class="pusta-lista" hidden></p>`;

  const siatka = ekran.querySelector('.siatka');
  const pusta = ekran.querySelector('.pusta-lista');

  const odswiez = () => {
    const widoczne = filmy
      .filter(({ wpis }) => filtr === 'wszystkie' || wpis.status === filtr)
      .sort(SORTOWANIE[sortowanie].porownaj);

    for (const przycisk of ekran.querySelectorAll('[data-filtr]')) {
      przycisk.setAttribute('aria-pressed', przycisk.dataset.filtr === filtr);
    }
    ekran.querySelector('.licznik').textContent =
      `${widoczne.length} ${odmiana(widoczne.length, 'film', 'filmy', 'filmów')}`;
    siatka.innerHTML = widoczne.map(kafelek).join('');
    pusta.hidden = widoczne.length > 0;
    pusta.textContent = filtr === CHCE
      ? 'Nie masz teraz filmów do obejrzenia.'
      : 'Nie masz jeszcze obejrzanych filmów.';
  };

  for (const przycisk of ekran.querySelectorAll('[data-filtr]')) {
    przycisk.addEventListener('click', () => {
      filtr = przycisk.dataset.filtr;
      odswiez();
    });
  }
  ekran.querySelector('select').addEventListener('change', (zdarzenie) => {
    sortowanie = zdarzenie.target.value;
    odswiez();
  });
  ekran.querySelector('[data-losuj]').addEventListener('click', () => {
    const doObejrzenia = filmy.filter(({ wpis }) => wpis.status === CHCE);
    if (!doObejrzenia.length) {
      powiadom('Najpierw dodaj film do listy „Chcę obejrzeć”.');
      return;
    }
    const { film } = doObejrzenia[Math.floor(Math.random() * doObejrzenia.length)];
    location.hash = `#/film/${film.id}`;
  });

  odswiez();
}

function kafelek({ film, wpis }) {
  let znaczek = ikona('bookmark-simple-fill', 12);
  let opis = 'chcę obejrzeć';
  if (wpis.ocena) {
    znaczek = `<span class="gwiazdka">${ikona('star-fill', 12)}</span>${wpis.ocena}`;
    opis = `ocena ${wpis.ocena} na 10`;
  } else if (wpis.status === OBEJRZANE) {
    znaczek = ikona('check', 12);
    opis = 'obejrzane, bez oceny';
  }
  return `<li>
    <a class="kafelek" href="#/film/${film.id}" aria-label="${tekst(`${film.tytul}, ${opis}`)}">
      ${plakat(film)}
      <span class="plakietka">${znaczek}</span>
      <span class="kafelek-tytul">${tekst(film.tytul)}</span>
    </a>
  </li>`;
}
