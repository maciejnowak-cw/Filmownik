// Ekran 2: Szczegóły filmu – opis z TMDB oraz status, ocena i notatka.
import {
  CHCE, OBEJRZANE, ustawStatus, usunZBiblioteki, zapiszNotatke, zapiszOcene, znajdzWBibliotece,
} from '../baza.js';
import { ikona } from '../ikony.js';
import {
  komunikatBledu, plakat, powiadom, powiadomOBledzieZapisu, tekst, zapytaj,
} from '../pomocnicze.js';
import { adresObrazu, pobierzFilm } from '../tmdb.js';

export async function pokaz(ekran, { parametr, sygnal, wstecz }) {
  const id = Number(parametr);
  const zapisany = znajdzWBibliotece(id);

  ekran.innerHTML = `
    <div class="kadr"></div>
    <button class="wstecz" data-wstecz>${ikona('caret-left', 22)}Wstecz</button>
    <div class="szczegoly"></div>`;
  ekran.querySelector('[data-wstecz]').addEventListener('click', wstecz);
  const miejsce = ekran.querySelector('.szczegoly');

  // Film z biblioteki pokazujemy od razu z pamięci telefonu, także bez sieci.
  if (zapisany) pokazBilet(miejsce, zapisany.film);
  else miejsce.innerHTML = '<p class="wczytywanie" role="status">Wczytywanie filmu…</p>';

  try {
    if (!Number.isInteger(id) || id <= 0) throw Object.assign(new Error(), { rodzaj: 'brak' });
    const { film, kadr } = await pobierzFilm(id);
    if (sygnal.aborted) return;
    const adres = adresObrazu(kadr, 'w780');
    if (adres) ekran.querySelector('.kadr').innerHTML = `<img src="${adres}" alt="">`;
    if (!zapisany) pokazBilet(miejsce, film);
  } catch (blad) {
    if (sygnal.aborted || zapisany) return;
    miejsce.innerHTML = komunikatBledu(blad);
    miejsce.querySelector('[data-ponow]')?.addEventListener('click', () =>
      pokaz(ekran, { parametr, sygnal, wstecz }));
  }
}

function pokazBilet(miejsce, film) {
  miejsce.innerHTML = `
    <article class="bilet">
      <div class="film">
        ${plakat(film, { ozdobny: false })}
        <div class="film-dane">
          <h1>${tekst(film.tytul)}</h1>
          ${film.rokPremiery ? `<p class="rok">${film.rokPremiery}</p>` : ''}
          <div class="etykiety"></div>
          <p class="opis">${tekst(film.opis || 'TMDB nie ma polskiego opisu tego filmu.')}</p>
          <button class="wiecej" aria-expanded="false" hidden>Więcej</button>
        </div>
      </div>
      <div class="perforacja" aria-hidden="true"></div>
      <div class="seans">
        <div class="statusy" role="group" aria-label="Status filmu">
          <button data-status="${CHCE}">${ikona('bookmark-simple', 18)}Chcę obejrzeć</button>
          <button data-status="${OBEJRZANE}">${ikona('check', 18)}Obejrzane</button>
        </div>
        <div class="wpis"></div>
      </div>
    </article>`;

  // „Więcej” pojawia się tylko wtedy, gdy opis nie mieści się w czterech liniach.
  const opis = miejsce.querySelector('.opis');
  const wiecej = miejsce.querySelector('.wiecej');
  wiecej.hidden = opis.scrollHeight <= opis.clientHeight + 1;
  wiecej.addEventListener('click', () => {
    const rozwiniety = opis.classList.toggle('rozwiniety');
    wiecej.textContent = rozwiniety ? 'Mniej' : 'Więcej';
    wiecej.setAttribute('aria-expanded', rozwiniety);
  });

  for (const przycisk of miejsce.querySelectorAll('[data-status]')) {
    przycisk.addEventListener('click', async () => {
      const status = przycisk.dataset.status;
      const wpis = znajdzWBibliotece(film.id)?.wpis;
      if (wpis?.status === status) return;
      if (wpis?.ocena && status === CHCE && !await zapytaj(
        'Zmienić na „Chcę obejrzeć”?',
        `Twoja ocena ${wpis.ocena}/10 zostanie usunięta. Notatka zostaje.`,
        'Zmień i usuń ocenę',
      )) return;
      if (!ustawStatus(film, status)) powiadomOBledzieZapisu();
      else if (!wpis) powiadom('Dodano do biblioteki');
      pokazWpis(miejsce, film);
    });
  }
  pokazWpis(miejsce, film);
}

// Część biletu zależna od tego, co użytkownik zapisał o filmie.
function pokazWpis(miejsce, film) {
  const wpis = znajdzWBibliotece(film.id)?.wpis;

  for (const przycisk of miejsce.querySelectorAll('[data-status]')) {
    przycisk.setAttribute('aria-pressed', przycisk.dataset.status === wpis?.status);
  }
  pokazEtykiety(miejsce, wpis);

  const pole = miejsce.querySelector('.wpis');
  if (!wpis) {
    pole.innerHTML = '<p class="podpowiedz">Wybierz status, aby dodać film do biblioteki.</p>';
    return;
  }

  pole.innerHTML = `
    ${wpis.status === OBEJRZANE ? poleOceny(wpis.ocena) : ''}
    <label class="notatka">
      <span>Notatka</span>
      <textarea maxlength="500" rows="2" placeholder="Kto polecił film? Co o nim myślisz?">${tekst(wpis.notatka)}</textarea>
    </label>
    <button class="usun" data-usun>${ikona('trash', 18)}Usuń z biblioteki</button>`;

  if (wpis.status === OBEJRZANE) {
    podlaczOcene(pole.querySelector('.ocena'), wpis.ocena, (ocena) => {
      if (!zapiszOcene(film.id, ocena)) powiadomOBledzieZapisu();
      pokazEtykiety(miejsce, znajdzWBibliotece(film.id)?.wpis);
    });
  }

  const notatka = pole.querySelector('textarea');
  const dopasujWysokosc = () => {
    notatka.style.height = 'auto';
    notatka.style.height = `${notatka.scrollHeight}px`;
  };
  dopasujWysokosc();
  notatka.addEventListener('input', () => {
    dopasujWysokosc();
    if (!zapiszNotatke(film.id, notatka.value)) powiadomOBledzieZapisu();
  });

  pole.querySelector('[data-usun]').addEventListener('click', async () => {
    const zgoda = await zapytaj(
      'Usunąć film z biblioteki?',
      `„${film.tytul}” zniknie razem z oceną i notatką. Nie da się tego cofnąć.`,
      'Usuń film',
    );
    if (!zgoda) return;
    if (usunZBiblioteki(film.id)) powiadom('Usunięto z biblioteki');
    else powiadomOBledzieZapisu();
    pokazWpis(miejsce, film);
  });
}

function pokazEtykiety(miejsce, wpis) {
  const etykiety = [];
  if (wpis?.status === OBEJRZANE) etykiety.push(`${ikona('check', 16)}Obejrzane`);
  if (wpis?.status === CHCE) etykiety.push(`${ikona('bookmark-simple', 16)}Chcę obejrzeć`);
  if (wpis?.ocena) etykiety.push(`<span class="gwiazdka">${ikona('star-fill', 16)}</span>${wpis.ocena}/10`);
  miejsce.querySelector('.etykiety').innerHTML = etykiety.map((e) => `<span>${e}</span>`).join('');
}

// Ocena to jeden suwak 0–10 (0 = brak oceny) narysowany jako 10 gwiazdek.
// Klawiatura i czytnik ekranu używają suwaka, a palec całego paska 48 px.
function poleOceny(ocena) {
  const gwiazdki = Array.from({ length: 10 }, () =>
    `<span>${ikona('star', 26)}${ikona('star-fill', 26)}</span>`).join('');
  return `<div class="ocena">
    <div class="ocena-naglowek"><span id="ocena-nazwa">Twoja ocena</span><output></output></div>
    <div class="gwiazdki">
      <input type="range" min="0" max="10" step="1" value="${ocena ?? 0}" aria-labelledby="ocena-nazwa">
      <div aria-hidden="true">${gwiazdki}</div>
    </div>
  </div>`;
}

function podlaczOcene(pole, zapisana, zapisz) {
  const suwak = pole.querySelector('input');
  const pasek = pole.querySelector('.gwiazdki');
  const gwiazdki = pasek.querySelectorAll('span');
  let ocena = zapisana ?? 0;

  const narysuj = (wartosc) => {
    suwak.value = wartosc;
    suwak.setAttribute('aria-valuetext', wartosc ? `${wartosc} na 10` : 'brak oceny');
    pole.querySelector('output').textContent = wartosc ? `${wartosc}/10` : 'Dotknij gwiazdki';
    pole.classList.toggle('bez-oceny', !wartosc);
    gwiazdki.forEach((gwiazdka, i) => gwiazdka.classList.toggle('pelna', i < wartosc));
  };
  const ustaw = (wartosc) => {
    ocena = wartosc;
    narysuj(wartosc);
    zapisz(wartosc || null);
  };
  const zMiejsca = (zdarzenie) => {
    const { left, width } = pasek.getBoundingClientRect();
    return Math.min(10, Math.max(1, Math.ceil(((zdarzenie.clientX - left) / width) * 10)));
  };

  suwak.addEventListener('input', () => ustaw(Number(suwak.value)));

  // Przeciąganie pokazuje podgląd, a zapis następuje po podniesieniu palca.
  // Gdy palec zaczyna przewijać ekran, przeglądarka zgłasza pointercancel.
  let wTrakcie = false;
  pasek.addEventListener('pointerdown', (zdarzenie) => {
    if (zdarzenie.button) return;
    wTrakcie = true;
    pasek.setPointerCapture(zdarzenie.pointerId);
    narysuj(zMiejsca(zdarzenie));
  });
  pasek.addEventListener('pointermove', (zdarzenie) => {
    if (wTrakcie) narysuj(zMiejsca(zdarzenie));
  });
  pasek.addEventListener('pointerup', (zdarzenie) => {
    if (wTrakcie) ustaw(zMiejsca(zdarzenie));
    wTrakcie = false;
  });
  pasek.addEventListener('pointercancel', () => {
    wTrakcie = false;
    narysuj(ocena);
  });

  narysuj(ocena);
}
