// Dolne menu: pigułka z trzema kartami i osobny okrągły przycisk wyszukiwania.
import { ikona } from './ikony.js';

const KARTY = [
  ['biblioteka', 'Biblioteka', 'film-strip'],
  ['statystyki', 'Statystyki', 'chart-bar'],
  ['o-aplikacji', 'O aplikacji', 'info'],
];

// Obie wersje ikony są w kodzie, a CSS pokazuje wypełnioną na aktywnej karcie.
const dwieIkony = (nazwa) =>
  `<span class="ikona-zwykla">${ikona(nazwa)}</span><span class="ikona-pelna">${ikona(`${nazwa}-fill`)}</span>`;

const menu = document.getElementById('menu');
menu.innerHTML = `
  <div class="menu-karty">
    ${KARTY.map(([adres, nazwa, znak]) =>
      `<a href="#/${adres}" data-karta="${adres}">${dwieIkony(znak)}<span>${nazwa}</span></a>`).join('')}
  </div>
  <a class="menu-szukaj" href="#/szukaj" data-karta="szukaj" aria-label="Szukaj">${dwieIkony('magnifying-glass')}</a>`;

export function zaznaczKarte(nazwa) {
  for (const karta of menu.querySelectorAll('a')) {
    if (karta.dataset.karta === nazwa) karta.setAttribute('aria-current', 'page');
    else karta.removeAttribute('aria-current');
  }
}
