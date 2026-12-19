const playfield = document.querySelector('#playfield');
const startButton = document.querySelector('#startButton');
const scoreNode = document.querySelector('#score');
const timeNode = document.querySelector('#time');
const bestNode = document.querySelector('#best');
const recordBestNode = document.querySelector('#recordBest');
const messageNode = document.querySelector('#gameMessage');
const tabButtons = [...document.querySelectorAll('.game-tab')];
const panels = [...document.querySelectorAll('.tab-panel')];

let score = 0;
let timeLeft = 30;
let spawnTimer;
let clockTimer;
let playing = false;
let paused = false;
let best = Number(localStorage.getItem('snowflake-best') || 0);
bestNode.textContent = String(best);
recordBestNode.textContent = String(best);

function spawnFlake() {
  if (!playing) return;
  const flake = document.createElement('button');
  flake.className = 'flake';
  flake.type = 'button';
  flake.textContent = Math.random() > 0.35 ? '❄' : '✦';
  flake.setAttribute('aria-label', 'Поймать снежинку');
  flake.style.left = `${Math.random() * 86 + 4}%`;
  flake.style.animationDuration = `${2.4 + Math.random() * 1.2}s`;
  flake.addEventListener('click', () => {
    if (!playing) return;
    score += 1;
    scoreNode.textContent = String(score);
    flake.remove();
  }, { once: true });
  flake.addEventListener('animationend', () => flake.remove(), { once: true });
  playfield.append(flake);
}

function runTimers() {
  clearInterval(spawnTimer);
  clearInterval(clockTimer);
  spawnFlake();
  spawnTimer = setInterval(spawnFlake, 620);
  clockTimer = setInterval(() => {
    timeLeft -= 1;
    timeNode.textContent = String(timeLeft);
    if (timeLeft <= 0) finishGame();
  }, 1000);
}

function pauseGame() {
  if (!playing) return;
  playing = false;
  paused = true;
  clearInterval(spawnTimer);
  clearInterval(clockTimer);
  playfield.querySelectorAll('.flake').forEach(flake => flake.remove());
  messageNode.textContent = 'Игра на паузе. Нажми «Продолжить», когда будешь готов.';
  startButton.textContent = 'Продолжить игру';
}

function finishGame() {
  playing = false;
  paused = false;
  clearInterval(spawnTimer);
  clearInterval(clockTimer);
  playfield.querySelectorAll('.flake').forEach(flake => flake.remove());
  if (score > best) {
    best = score;
    localStorage.setItem('snowflake-best', String(best));
    bestNode.textContent = String(best);
    recordBestNode.textContent = String(best);
  }
  localStorage.setItem('snowflake-last', String(score));
  messageNode.textContent = `Время вышло! Ты поймал(а) снежинок: ${score}.`;
  startButton.textContent = 'Играть ещё раз';
}

function startGame() {
  if (paused) {
    paused = false;
    playing = true;
    messageNode.textContent = '';
    startButton.textContent = 'Игра идёт…';
    runTimers();
    return;
  }
  clearInterval(spawnTimer);
  clearInterval(clockTimer);
  playfield.querySelectorAll('.flake').forEach(flake => flake.remove());
  score = 0;
  timeLeft = 30;
  playing = true;
  scoreNode.textContent = '0';
  timeNode.textContent = '30';
  messageNode.textContent = '';
  startButton.textContent = 'Игра идёт…';
  runTimers();
}

function selectTab(name) {
  if (name !== 'play') pauseGame();
  tabButtons.forEach(button => {
    const active = button.dataset.tab === name;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  panels.forEach(panel => { panel.hidden = panel.id !== `panel-${name}`; });
  if (name === 'record') {
    best = Number(localStorage.getItem('snowflake-best') || 0);
    recordBestNode.textContent = String(best);
    bestNode.textContent = String(best);
  }
}

tabButtons.forEach(button => button.addEventListener('click', () => selectTab(button.dataset.tab)));
document.querySelectorAll('[data-open-game]').forEach(button => button.addEventListener('click', () => {
  selectTab('play');
  if (paused) startGame();
  startButton.focus();
}));
startButton.addEventListener('click', startGame);

document.querySelector('.game-tabs').addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const current = tabButtons.findIndex(button => button.getAttribute('aria-selected') === 'true');
  const step = event.key === 'ArrowRight' ? 1 : -1;
  const next = (current + step + tabButtons.length) % tabButtons.length;
  tabButtons[next].focus();
  selectTab(tabButtons[next].dataset.tab);
});
