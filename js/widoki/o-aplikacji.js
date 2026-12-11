// Ekran 4: O aplikacji.
import { ikona } from '../ikony.js';

const WERSJA = '0.1';

export function pokaz(ekran) {
  ekran.innerHTML = `
    <h1>O aplikacji</h1>
    <section class="bilet o-aplikacji">
      <div class="aplikacja">
        <img src="ikony/icon-192.png" alt="" width="72" height="72">
        <div>
          <h2>Filmownik</h2>
          <p>Wersja ${WERSJA}</p>
        </div>
        <p>Twój osobisty katalog filmów. Znajdź tytuł polecony przez znajomych i zapisz go, zanim o nim zapomnisz.</p>
      </div>
      <div class="perforacja" aria-hidden="true"></div>
      <ul class="informacje">
        <li>
          <span class="informacja-ikona">${ikona('bookmark-simple-fill')}</span>
          <div>
            <h3>Własna biblioteka</h3>
            <p>Dodawaj filmy do listy „Chcę obejrzeć” i oznaczaj te, które już znasz.</p>
          </div>
        </li>
        <li>
          <span class="informacja-ikona">${ikona('star')}</span>
          <div>
            <h3>Oceny i statystyki</h3>
            <p>Oceniaj filmy od 1 do 10 i sprawdzaj na wykresie, jak je oceniasz.</p>
          </div>
        </li>
        <li>
          <img src="ikony/tmdb.png" alt="Logo TMDB" width="48" height="48">
          <div>
            <h3>Filmy i plakaty z TMDB</h3>
            <p>Ten produkt korzysta z API TMDB, ale nie jest wspierany ani certyfikowany przez TMDB.</p>
          </div>
        </li>
      </ul>
    </section>`;
}
