(function () {
  'use strict';

  const grid = document.getElementById('tourGrid');
  const count = document.getElementById('tourCount');
  const error = document.getElementById('tourError');
  const search = document.getElementById('tourSearch');
  const monthFilter = document.getElementById('monthFilter');
  const stayFilter = document.getElementById('stayFilter');
  const whatsappNumber = '905434014917';
  const monthFormatter = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' });
  const tourImageIds = [1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
  const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const currencyFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

  function formatDate(value) {
    const parts = value.split('-').map(Number);
    return dateFormatter.format(new Date(parts[0], parts[1] - 1, parts[2]));
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function addItineraryRow(parent, label, date, route) {
    const row = makeElement('div', 'catalog-itinerary-row');
    row.append(makeElement('strong', '', label));
    row.append(makeElement('span', '', `${formatDate(date)} · ${route}`));
    parent.append(row);
  }

  function createPrice(roomCount, price) {
    const item = makeElement('div', 'catalog-price');
    const people = makeElement('span', 'catalog-price-people');
    people.setAttribute('aria-label', `${roomCount} kişilik oda`);
    for (let index = 0; index < roomCount; index += 1) {
      const person = document.createElement('i');
      person.className = 'fa-solid fa-person';
      person.setAttribute('aria-hidden', 'true');
      people.append(person);
    }
    item.append(people, makeElement('span', '', `${roomCount} kişilik`));
    item.append(makeElement('strong', '', `${currencyFormatter.format(price)} $`));
    return item;
  }

  function createCard(tour) {
    const card = makeElement('article', 'catalog-card');
    const imageWrap = makeElement('div', 'catalog-card-image');
    const image = document.createElement('img');
    image.src = `assets/images/${tourImageIds[(tour.id - 1) % tourImageIds.length]}.jpg`;
    image.alt = `${tour.baslik} umre programı`;
    image.loading = 'lazy';
    imageWrap.append(image);

    imageWrap.append(makeElement('span', 'catalog-badge', `${tour.sure_gun} Gün`));
    if (tour.etiket) imageWrap.append(makeElement('span', 'catalog-badge catalog-badge-label', tour.etiket));

    const body = makeElement('div', 'catalog-card-body');
    const kicker = makeElement('div', 'catalog-card-kicker');
    kicker.append(document.createElement('i'));
    kicker.firstElementChild.className = 'fa-solid fa-calendar-day';
    kicker.append(document.createTextNode(` ${formatDate(tour.gidis.tarih)}`));
    body.append(kicker);
    body.append(makeElement('h3', '', tour.baslik));

    const stay = makeElement('div', 'catalog-stay');
    const stayIcon = document.createElement('i');
    stayIcon.className = 'fa-solid fa-hotel';
    stay.append(stayIcon, document.createTextNode(tour.konaklama));
    body.append(stay);

    const itinerary = makeElement('div', 'catalog-itinerary');
    addItineraryRow(itinerary, 'Gidiş', tour.gidis.tarih, tour.gidis.rota);
    addItineraryRow(itinerary, 'Geçiş', tour.gecis.tarih, tour.gecis.rota);
    addItineraryRow(itinerary, 'Dönüş', tour.donus.tarih, tour.donus.rota);
    const nights = makeElement('div', 'catalog-itinerary-row');
    nights.append(makeElement('strong', '', 'Konaklama'));
    nights.append(makeElement('span', '', `${tour.gece.mekke} gece Mekke · ${tour.gece.medine} gece Medine`));
    itinerary.append(nights);
    body.append(itinerary);

    const prices = makeElement('div', 'catalog-prices');
    prices.append(
      createPrice(2, tour.fiyat_usd.iki_kisilik),
      createPrice(3, tour.fiyat_usd.uc_kisilik),
      createPrice(4, tour.fiyat_usd.dort_kisilik)
    );
    body.append(prices);

    const actions = makeElement('div', 'catalog-actions');
    const details = makeElement('a', 'catalog-action catalog-action-detail', 'Program detayı');
    details.href = `program-detaylari/tur-${tour.id}.html`;
    details.dataset.tourId = String(tour.id);
    const inquiry = makeElement('a', 'catalog-action catalog-action-primary');
    inquiry.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Merhaba, ${tour.baslik} umre programı hakkında bilgi almak istiyorum.`)}`;
    inquiry.target = '_blank';
    inquiry.rel = 'noopener';
    const inquiryIcon = document.createElement('i');
    inquiryIcon.className = 'fa-brands fa-whatsapp';
    inquiry.append(inquiryIcon, document.createTextNode('Bilgi alın'));
    actions.append(details, inquiry);
    body.append(actions);

    card.append(imageWrap, body);
    return card;
  }

  function updateTours(tours) {
    const query = search.value.trim().toLocaleLowerCase('tr-TR');
    const selectedMonth = monthFilter.value;
    const selectedStay = stayFilter.value;
    const filtered = tours.filter(tour => {
      const month = tour.gidis.tarih.slice(0, 7);
      const matchesQuery = !query ||
        `${tour.baslik} ${tour.konaklama} ${tour.etiket || ''} ${tour.gidis.rota}`.toLocaleLowerCase('tr-TR').includes(query);
      return matchesQuery &&
        (!selectedMonth || month === selectedMonth) &&
        (!selectedStay || tour.konaklama === selectedStay);
    });

    grid.replaceChildren(...filtered.map(createCard));
    count.textContent = `${filtered.length} program listeleniyor`;
    if (filtered.length === 0) {
      const empty = makeElement('p', 'catalog-empty', 'Aramanıza uygun program bulunamadı. Filtrelerinizi değiştirebilirsiniz.');
      grid.append(empty);
    }
  }

  function populateFilters(tours) {
    const months = [...new Set(tours.map(tour => tour.gidis.tarih.slice(0, 7)))].sort();
    months.forEach(month => {
      const [year, monthNumber] = month.split('-').map(Number);
      const option = document.createElement('option');
      option.value = month;
      option.textContent = monthFormatter.format(new Date(year, monthNumber - 1, 1));
      monthFilter.append(option);
    });

    [...new Set(tours.map(tour => tour.konaklama))].forEach(stay => {
      const option = document.createElement('option');
      option.value = stay;
      option.textContent = stay;
      stayFilter.append(option);
    });
  }

  function isTourList(value) {
    return Array.isArray(value) && value.every(tour =>
      tour && typeof tour.id === 'number' &&
      typeof tour.baslik === 'string' &&
      typeof tour.sure_gun === 'number' &&
      typeof tour.konaklama === 'string' &&
      tour.gidis && typeof tour.gidis.tarih === 'string' && typeof tour.gidis.rota === 'string' &&
      tour.gecis && typeof tour.gecis.tarih === 'string' && typeof tour.gecis.rota === 'string' &&
      tour.donus && typeof tour.donus.tarih === 'string' && typeof tour.donus.rota === 'string' &&
      tour.gece && typeof tour.gece.mekke === 'number' && typeof tour.gece.medine === 'number' &&
      tour.fiyat_usd && typeof tour.fiyat_usd.iki_kisilik === 'number' &&
      typeof tour.fiyat_usd.uc_kisilik === 'number' && typeof tour.fiyat_usd.dort_kisilik === 'number' &&
      typeof tour.url === 'string'
    );
  }

  window.loadUmreTours()
    .then(tours => {
      if (!isTourList(tours)) throw new Error('Tur verilerinin biçimi beklenen şemaya uygun değil.');
      tours.sort((first, second) => first.gidis.tarih.localeCompare(second.gidis.tarih) || first.id - second.id);
      populateFilters(tours);
      updateTours(tours);
      search.addEventListener('input', () => updateTours(tours));
      monthFilter.addEventListener('change', () => updateTours(tours));
      stayFilter.addEventListener('change', () => updateTours(tours));
    })
    .catch(loadError => {
      console.error('Umre tur programları yüklenemedi:', loadError);
      count.textContent = 'Programlar yüklenemedi.';
      error.hidden = false;
    });
})();
