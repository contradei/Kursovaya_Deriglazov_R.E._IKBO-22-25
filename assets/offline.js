// Автономная сборка для запуска с диска. Исходные модули находятся рядом.
(() => {
function initTheme() {
  const button = document.querySelector('.theme-toggle');
  const fileMode = location.protocol === 'file:';
  let saved;
  try { saved = localStorage.getItem('atlas-theme'); } catch {}
  const requested = fileMode && new URLSearchParams(location.search).get('theme');
  function apply(dark) {
    const mode = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = mode;
    button.setAttribute('aria-pressed', String(dark));
    if (fileMode) {
      for (const link of document.querySelectorAll('a[href$=".html"], a[href*=".html?"]')) {
        const url = new URL(link.href);
        url.searchParams.set('theme', mode);
        link.href = url.href;
      }
    }
  }
  apply((requested || saved) === 'dark');
  button.addEventListener('click', () => {
    apply(document.documentElement.dataset.theme !== 'dark');
    try { localStorage.setItem('atlas-theme', document.documentElement.dataset.theme); } catch {}
  });
}

const processors = [
  {
    "name": "Альфа 4",
    "socket": "AM4",
    "memory": "DDR4",
    "cores": 4,
    "threads": 8
  },
  {
    "name": "Альфа 6",
    "socket": "AM4",
    "memory": "DDR4",
    "cores": 6,
    "threads": 12
  },
  {
    "name": "Бета 8",
    "socket": "AM5",
    "memory": "DDR5",
    "cores": 8,
    "threads": 16
  }
];

function initAtlas() {
  const parts = {
    cpu: ['Процессор', 'Выполняет инструкции программ и устанавливается в сокет материнской платы.'],
    board: ['Материнская плата', 'Соединяет процессор, память, накопители и устройства расширения.'],
    gpu: ['Видеокарта', 'Выполняет графические расчёты и выводит изображение на монитор.']
  };
  const points = [...document.querySelectorAll('.atlas-map__point')];
  const title = document.querySelector('#atlas-focus-title');
  const text = document.querySelector('#atlas-focus-text');
  const link = document.querySelector('#atlas-focus-link');
  for (const point of points) {
    point.addEventListener('click', () => {
      const part = point.dataset.part;
      for (const item of points) item.setAttribute('aria-pressed', String(item === point));
      [title.textContent, text.textContent] = parts[part];
      const url = new URL(link.href);
      url.searchParams.set('part', part);
      link.href = url.href;
    });
  }
}

function initCatalog() {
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

function initCompare() {
  const first = document.querySelector('#first');
  const second = document.querySelector('#second');
  function compare() {
    const a = processors[first.value], b = processors[second.value];
    document.querySelector('#left').textContent = a.name;
    document.querySelector('#right').textContent = b.name;
    const body = document.querySelector('tbody');
    body.replaceChildren();
    for (const [key, title] of Object.entries({socket:'Сокет',memory:'Память',cores:'Ядра',threads:'Потоки'})) {
      const row = body.insertRow();
      row.classList.toggle('is-different', a[key] !== b[key]);
      const parameter = document.createElement('th');
      parameter.scope = 'row';
      parameter.textContent = title;
      row.append(parameter);
      for (const value of [a[key], b[key]]) row.insertCell().textContent = value;
    }
  }
  first.addEventListener('change', compare);
  second.addEventListener('change', compare);
  compare();
  const form = document.querySelector('form');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => requestAnimationFrame(compare));
}

function initBuild() {
  const cpu = document.querySelector('#cpu');
  const board = document.querySelector('#board');
  const ram = document.querySelector('#ram');
  const boards = [{socket:'AM4', memory:'DDR4'}, {socket:'AM5', memory:'DDR5'}];
  const result = document.querySelector('#result');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const socketCheck = document.querySelector('#socket-check');
  const memoryCheck = document.querySelector('#memory-check');
  const save = document.querySelector('#save-build');
  const restore = document.querySelector('#restore-build');
  const saveStatus = document.querySelector('#save-status');
  const fields = [cpu, board, ram];
  const requested = new URLSearchParams(location.search).get('cpu');
  if (processors[requested] && [...cpu.options].some(option => option.value === requested)) cpu.value = requested;
  let saved;
  try {
    const value = JSON.parse(localStorage.getItem('atlas-build'));
    if (Array.isArray(value) && value.length === fields.length &&
      fields.every((field, i) => [...field.options].some(option => option.value === value[i]))) saved = value;
  } catch {}
  restore.disabled = !saved;
  save.addEventListener('click', () => {
    saved = fields.map(field => field.value);
    restore.disabled = false;
    try {
      localStorage.setItem('atlas-build', JSON.stringify(saved));
      saveStatus.textContent = 'Сборка сохранена в браузере.';
    } catch {
      saveStatus.textContent = 'Сборка сохранена до закрытия страницы.';
    }
  });
  restore.addEventListener('click', () => {
    fields.forEach((field, i) => { field.value = saved[i]; });
    checkBuild();
    saveStatus.textContent = 'Сохранённая сборка открыта.';
  });
  let feedback;
  function showCheck(element, selected, required) {
    const pass = selected === required;
    element.dataset.pass = String(pass);
    element.querySelector('dd').textContent = pass ? 'Совпадает · ' + selected
      : 'Конфликт · ' + selected + ' / требуется ' + required;
  }
  function checkBuild() {
    const platform = boards[board.value];
    showCheck(socketCheck, processors[cpu.value].socket, platform.socket);
    showCheck(memoryCheck, ram.value, platform.memory);
    const issues = [];
    if (processors[cpu.value].socket !== platform.socket) issues.push('Сокеты процессора и платы различаются.');
    if (ram.value !== platform.memory) issues.push('Плата рассчитана на ' + platform.memory + '.');
    result.classList.toggle('result--invalid', Boolean(issues.length));
    result.textContent = issues.length ? issues.join(' ') : 'Совместимо по двум проверенным параметрам: сокет и поколение памяти совпадают.';
    feedback?.cancel();
    if (!motion.matches && typeof result.animate === 'function') {
      feedback = result.animate(
        [{ opacity: .45, transform: 'translateX(7px)' }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: 300, easing: 'ease-out' }
      );
    }
  }
  document.querySelector('.try-conflict').addEventListener('click', () => {
    cpu.value = '2';
    board.value = '0';
    ram.value = 'DDR5';
    checkBuild();
  });
  for (const field of [cpu, board, ram]) field.addEventListener('change', checkBuild);
  checkBuild();
  const form = document.querySelector('form');
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', () => requestAnimationFrame(checkBuild));
}

initTheme();
const page = document.body.className;
if (page === 'page-index') initAtlas();
if (page === 'page-catalog') initCatalog();
if (page === 'page-build') initBuild();
if (page === 'page-compare') initCompare();
})();
