export function initAtlas() {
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
