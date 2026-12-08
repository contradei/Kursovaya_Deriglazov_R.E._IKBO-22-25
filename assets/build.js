import { processors } from './models.js';

export function initBuild() {
  const cpu = document.querySelector('#cpu');
  const board = document.querySelector('#board');
  const ram = document.querySelector('#ram');
  const boards = [{socket:'AM4', memory:'DDR4'}, {socket:'AM5', memory:'DDR5'}];
  const result = document.querySelector('#result');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let feedback;
  function checkBuild() {
    const platform = boards[board.value];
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
