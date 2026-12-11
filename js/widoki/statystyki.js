// Ekran 3: Statystyki liczone na bieżąco z wpisów biblioteki.
import { OBEJRZANE, pobierzBiblioteke } from '../baza.js';
import { ikona } from '../ikony.js';
import { komunikat, odmiana, plakat, tekst } from '../pomocnicze.js';

export function pokaz(ekran) {
  const filmy = pobierzBiblioteke();

  if (!filmy.length) {
    ekran.innerHTML = `<h1>Statystyki</h1>${komunikat({
      ikona: 'chart-bar',
      tytul: 'Nie ma czego liczyć',
      opis: 'Dodaj i oceń pierwsze filmy, a zobaczysz tu wykres swoich ocen.',
      akcje: '<a class="przycisk-glowny" href="#/szukaj">Szukaj filmów</a>',
      wysoko: true,
    })}`;
    return;
  }

  const razem = filmy.length;
  const obejrzane = filmy.filter(({ wpis }) => wpis.status === OBEJRZANE).length;
  const ocenione = filmy.filter(({ wpis }) => wpis.ocena);
  const srednia = ocenione.reduce((suma, { wpis }) => suma + wpis.ocena, 0) / ocenione.length;
  const rozklad = Array.from({ length: 10 }, (_, i) =>
    ocenione.filter(({ wpis }) => wpis.ocena === i + 1).length);
  const najwyzej = ocenione
    .toSorted((a, b) => b.wpis.ocena - a.wpis.ocena || a.film.tytul.localeCompare(b.film.tytul, 'pl'))
    .slice(0, 4);

  ekran.innerHTML = `
    <h1>Statystyki</h1>
    <section class="liczby" aria-label="Biblioteka w liczbach">
      <p class="razem"><strong>${razem}</strong> ${odmiana(razem, 'film', 'filmy', 'filmów')} w bibliotece</p>
      <div class="proporcja" aria-hidden="true"><div style="width:${(obejrzane / razem) * 100}%"></div></div>
      <ul class="legenda">
        <li>${ikona('check', 18)}<strong>${obejrzane}</strong> ${odmiana(obejrzane, 'obejrzany', 'obejrzane', 'obejrzanych')}</li>
        <li>${ikona('bookmark-simple', 18)}<strong>${razem - obejrzane}</strong> do obejrzenia</li>
      </ul>
    </section>
    <section class="oceny">
      <header>
        <h2>Twoje oceny</h2>
        ${ocenione.length ? `<p><span class="gwiazdka">${ikona('star-fill', 16)}</span><strong>${
          srednia.toLocaleString('pl', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong> średnio</p>` : ''}
      </header>
      ${wykres(rozklad)}
      <p class="podpis">${ocenione.length
        ? 'Liczba obejrzanych filmów dla każdej oceny od 1 do 10.'
        : 'Oceń obejrzany film, a pojawi się na wykresie.'}</p>
    </section>
    ${najwyzej.length ? `
    <section class="najwyzej">
      <h2>Najwyżej ocenione</h2>
      <ul>${najwyzej.map(({ film, wpis }) => `
        <li><a href="#/film/${film.id}" aria-label="${tekst(`${film.tytul}, ocena ${wpis.ocena} na 10`)}">
          ${plakat(film)}
          <span class="plakietka-ocena"><span class="gwiazdka">${ikona('star-fill', 12)}</span>${wpis.ocena}</span>
        </a></li>`).join('')}
      </ul>
    </section>` : ''}`;
}

// Wykres słupkowy z elementów HTML. Najwyższy słupek ma 96 px.
function wykres(rozklad) {
  const najwiecej = Math.max(...rozklad, 1);
  return `<ol class="wykres" aria-label="Rozkład ocen">${rozklad.map((ile, i) => `
    <li aria-label="Ocena ${i + 1}: ${ile} ${odmiana(ile, 'film', 'filmy', 'filmów')}">
      <span aria-hidden="true">${ile || ''}</span>
      <div class="${ile ? 'slupek' : 'slupek pusty'}" style="height:${ile ? Math.max(6, (ile / najwiecej) * 96) : 3}px"></div>
      <span aria-hidden="true">${i + 1}</span>
    </li>`).join('')}</ol>`;
}
