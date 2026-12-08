import { processors } from './models.js';

export function initCatalog() {
  const query = document.querySelector('#query');
  const category = document.querySelector('#category');
  const cards = [...document.querySelectorAll('[data-component]')];
  const content = document.querySelector('#component-content');
  const profileLabel = document.querySelector('#component-cpu');
  const profiles = document.querySelector('#component-profile');
  const action = document.querySelector('#component-action');
  const search = new URLSearchParams(location.search);
  let current = cards.find(card => card.dataset.component === search.get('part')) || cards[0];

  for (const [index, processor] of processors.entries()) {
    profiles.add(new Option(processor.name, index));
  }

  function updateLink() {
    const target = new URL('build.html', location.href);
    target.searchParams.set('cpu', profiles.value);
    const theme = document.documentElement.dataset.theme;
    if (location.protocol === 'file:' && theme) target.searchParams.set('theme', theme);
    action.href = target.href;
  }

  function display(card) {
    current = card;
    for (const item of cards) item.querySelector('button').setAttribute('aria-pressed', String(item === card));
    content.replaceChildren();
    const title = document.createElement('h2');
    if (!card) {
      title.textContent = 'Детали не найдены';
      content.append(title);
    } else {
      const image = card.querySelector('img').cloneNode();
      image.loading = 'eager';
      title.textContent = card.querySelector('button').textContent;
      content.append(image, title, card.querySelector('.card__body p').cloneNode(true));
    }
    const showProfile = card?.dataset.component === 'cpu';
    profileLabel.hidden = action.hidden = !showProfile;
    if (showProfile) updateLink();
  }

  function filterCards() {
    const term = query.value.trim().toLocaleLowerCase('ru');
    for (const card of cards) {
      card.hidden = !card.textContent.toLocaleLowerCase('ru').includes(term) ||
        (category.value !== 'Все' && card.dataset.category !== category.value);
    }
    const visible = cards.filter(card => !card.hidden);
    document.querySelector('#count').textContent = visible.length
      ? 'Найдено карточек: ' + visible.length : 'Совпадений нет. Измените запрос или подсистему.';
    display(visible.includes(current) ? current : visible[0]);
  }

  for (const card of cards) {
    card.querySelector('button').addEventListener('click', () => display(card));
  }
  profiles.addEventListener('change', updateLink);
  query.addEventListener('input', filterCards);
  category.addEventListener('change', filterCards);
  const form = document.querySelector('form');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => requestAnimationFrame(filterCards));
  filterCards();
}
