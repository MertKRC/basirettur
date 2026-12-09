(function () {
  'use strict';

  const container = document.getElementById('homeFeaturedTours');
  if (!container) return;

  const featuredGroups = [
    { title: 'Ocak Ayı Turları', ids: [5, 6, 7] },
    { title: 'Ramazan Ayı Turları', ids: [17, 18, 19] },
    { title: 'Şevval Ayı Turları', ids: [21, 22, 23] }
  ];
  const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const tourImageIds = [1, 2, 3, 4, 17, 22, 26, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
  const currencyFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });

  function formatDate(value) {
    const [year, month, day] = value.split('-').map(Number);
    return dateFormatter.format(new Date(year, month - 1, day));
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function createPrice(roomCount, price) {
    const item = element('div', 'home-tour-price');
    const people = element('span', 'home-tour-people');
    people.setAttribute('aria-label', `${roomCount} kişilik oda`);
    for (let index = 0; index < roomCount; index += 1) {
      const person = document.createElement('i');
      person.className = 'fa-solid fa-person';
      person.setAttribute('aria-hidden', 'true');
      people.append(person);
    }
    item.append(people, element('span', 'home-tour-room-label', `${roomCount} kişilik`));
    item.append(element('strong', '', `${currencyFormatter.format(price)} $`));
    return item;
  }

  function createCard(tour) {
    const card = element('article', 'home-tour-card');
    const imageWrap = element('div', 'tour-thumb');
    const image = document.createElement('img');
    image.src = `assets/images/${tourImageIds[(tour.id - 1) % tourImageIds.length]}.jpg`;
    image.alt = `${tour.baslik} umre programı`;
    image.loading = 'lazy';
    imageWrap.append(image, element('span', 'tour-badge-dur', `${tour.sure_gun} Günlük`));
    if (tour.etiket) imageWrap.append(element('span', 'tour-badge-status', tour.etiket));

    const body = element('div', 'tour-body');
    const date = element('div', 'home-tour-date');
    const dateIcon = document.createElement('i');
    dateIcon.className = 'fa-solid fa-calendar-day';
    date.append(dateIcon, document.createTextNode(` ${formatDate(tour.gidis.tarih)}`));
    body.append(date, element('h4', '', tour.baslik));

    const stay = element('div', 'home-tour-stay');
    const hotelIcon = document.createElement('i');
    hotelIcon.className = 'fa-solid fa-hotel';
    stay.append(hotelIcon, document.createTextNode(` ${tour.konaklama}`));
    body.append(stay);

    const route = element('p', 'home-tour-route');
    const planeIcon = document.createElement('i');
    planeIcon.className = 'fa-solid fa-plane-departure';
    route.append(planeIcon, document.createTextNode(` ${tour.gidis.rota} · ${tour.donus.rota}`));
    body.append(route);

    const prices = element('div', 'home-tour-prices');
    prices.append(
      createPrice(2, tour.fiyat_usd.iki_kisilik),
      createPrice(3, tour.fiyat_usd.uc_kisilik),
      createPrice(4, tour.fiyat_usd.dort_kisilik)
    );
    body.append(prices);

    const actions = element('div', 'home-tour-actions');
    const details = element('a', 'home-tour-details', 'Program detayı');
    details.href = `program-detaylari/tur-${tour.id}.html`;
    details.dataset.tourId = String(tour.id);
    const contact = element('a', 'btn-gold home-tour-contact');
    contact.href = `https://wa.me/905434014917?text=${encodeURIComponent(`Merhaba, ${tour.baslik} umre programı hakkında bilgi almak istiyorum.`)}`;
    contact.target = '_blank';
    contact.rel = 'noopener';
    const whatsappIcon = document.createElement('i');
    whatsappIcon.className = 'fa-brands fa-whatsapp';
    contact.append(whatsappIcon, document.createTextNode('Bilgi alın'));
    actions.append(details, contact);
    body.append(actions);
    card.append(imageWrap, body);
    return card;
  }

  window.loadUmreTours()
    .then(tours => {
      const groups = featuredGroups.map(group => ({
        title: group.title,
        tours: group.ids.map(id => tours.find(tour => tour.id === id)).filter(Boolean)
      }));
      if (groups.some(group => group.tours.length !== 3)) {
        throw new Error('Ana sayfa tur vitrini için beklenen programlar bulunamadı.');
      }

      container.replaceChildren(...groups.map(group => {
        const section = element('section', 'home-tour-group');
        const heading = element('h3', 'home-tour-heading');
        heading.append(document.createTextNode(group.title.replace(' Turları', ' ')));
        const emphasis = document.createElement('em');
        emphasis.textContent = 'Turları';
        heading.append(emphasis);
        const cards = element('div', 'tours-grid home-tours-grid');
        cards.append(...group.tours.map(createCard));
        section.append(heading, cards);
        return section;
      }));
    })
    .catch(error => {
      console.error('Ana sayfa tur programları yüklenemedi:', error);
      container.replaceChildren(element('p', 'home-tour-loading', 'Tur programları şu anda yüklenemiyor.'));
    });
})();
