import { processors } from './models.js';

export function initBuild() {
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
