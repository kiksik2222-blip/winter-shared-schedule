const scheduleNode = document.querySelector('#scheduleGrid');
const adminButton = document.querySelector('#adminButton');
const adminButtonText = document.querySelector('#adminButtonText');
const loginDialog = document.querySelector('#loginDialog');
const lessonDialog = document.querySelector('#lessonDialog');
const lessonForm = document.querySelector('#lessonForm');
const periodTimes = ['8:30 – 9:15', '9:25 – 10:10', '10:30 – 11:15', '11:35 – 12:20', '12:40 – 13:25', '13:35 – 14:20', '14:30 – 15:15'];
const bellTimes = ['8:30 – 9:15', '9:25 – 10:10', '10:30 – 11:15', '11:35 – 12:20', '12:40 – 13:25', '13:35 – 14:20', '14:30 – 15:15'];
const subjectIcons = {
  'Русский язык': ['▤', 'blue'], 'Литература': ['▱', 'purple'], 'Алгебра': ['√x', 'blue'], 'Геометрия': ['△', 'cyan'],
  'История': ['▥', 'coral'], 'Английский язык': ['A', 'purple'], 'Физика': ['⚛', 'cyan'], 'География': ['◉', 'teal'],
  'Биология': ['♧', 'green'], 'Химия': ['⚗', 'cyan'], 'Обществознание': ['♧', 'teal'], 'Информатика': ['▣', 'blue'],
  'Физкультура': ['⌁', 'blue'], 'ОБЖ': ['⬡', 'coral'], 'Классный час': ['☆', 'gold']
};
let schedule = [];
let isAdmin = false;
let weekStart = mondayOf(new Date());
let toastTimer;

function mondayOf(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}
function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function dateLabel(date, options = { day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('ru-RU', options).format(date);
}
function updateWeekLabel() {
  const friday = new Date(weekStart);
  friday.setDate(friday.getDate() + 4);
  document.querySelector('#weekLabel').textContent = `${dateLabel(weekStart)} – ${dateLabel(friday)}`;
  document.querySelectorAll('.day-date').forEach((node, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    node.textContent = dateLabel(date, { day: 'numeric', month: 'long' });
  });
}
function renderSchedule() {
  scheduleNode.replaceChildren();
  scheduleNode.className = 'timetable';
  if (!schedule.length) {
    scheduleNode.innerHTML = '<div class="loading-card">Пока нет расписания.</div>';
    return;
  }
  if (window.matchMedia('(max-width: 760px)').matches) {
    renderMobileSchedule();
    updateWeekLabel();
    return;
  }
  const grid = document.createDocumentFragment();
  const corner = document.createElement('div');
  corner.className = 'timetable-corner';
  corner.textContent = 'Урок';
  grid.append(corner);

  schedule.forEach((day, dayIndex) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + dayIndex);
    const heading = document.createElement('div');
    heading.className = 'day-heading';
    const shortDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
    heading.innerHTML = `<strong>${shortDays[dayIndex] || escapeText(day.day.slice(0, 2))}</strong><span class="day-date">${escapeText(dateLabel(date, { day: 'numeric', month: 'long' }))}</span>`;
    grid.append(heading);
  });

  for (let period = 0; period < periodTimes.length; period++) {
    const timeCell = document.createElement('div');
    timeCell.className = 'time-cell';
    timeCell.innerHTML = `<span class="period-number">${period + 1}</span><span>${periodTimes[period]}</span>`;
    grid.append(timeCell);
    schedule.forEach((day, dayIndex) => {
      const item = day.items[period];
      const cell = document.createElement('div');
      cell.className = `lesson-cell${item ? ' occupied' : ' vacant'}`;
      if (item) {
        const [icon, color] = subjectIcons[item.title] || ['✳', 'blue'];
        const roomLabel = item.place ? `${/^\d/.test(item.place) ? 'Каб. ' : ''}${escapeText(item.place)}` : '';
        cell.innerHTML = `<div class="subject-icon ${color}" aria-hidden="true">${icon}</div><div class="lesson-copy"><strong>${escapeText(item.title)}</strong><span class="teacher-name">${escapeText(item.teacher || '')}</span>${roomLabel ? `<span class="classroom">${roomLabel}</span>` : ''}</div>`;
        if (isAdmin) {
          const actions = document.createElement('div');
          actions.className = 'lesson-actions';
          actions.innerHTML = '<button class="icon-button edit" type="button" aria-label="Изменить урок">✎</button><button class="icon-button delete" type="button" aria-label="Удалить урок">×</button>';
          actions.querySelector('.edit').addEventListener('click', () => openLesson(dayIndex, item));
          actions.querySelector('.delete').addEventListener('click', () => deleteLesson(dayIndex, item.id));
          cell.append(actions);
        }
      } else if (isAdmin) {
        const add = document.createElement('button');
        add.className = 'add-slot';
        add.type = 'button';
        add.textContent = '+';
        add.setAttribute('aria-label', `Добавить урок: ${day.day}, ${period + 1}-й урок`);
        add.addEventListener('click', () => openLesson(dayIndex, null, period));
        cell.append(add);
      } else {
        cell.innerHTML = '<span class="empty-mark">—</span>';
      }
      grid.append(cell);
    });
  }
  scheduleNode.append(grid);
  updateWeekLabel();
}
function renderMobileSchedule() {
  scheduleNode.className = 'timetable mobile-timetable';
  schedule.forEach((day, dayIndex) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + dayIndex);
    const card = document.createElement('section');
    card.className = 'mobile-day-card';
    card.innerHTML = `<header class="mobile-day-heading"><strong>${escapeText(day.day)}</strong><span>${escapeText(dateLabel(date, { day: 'numeric', month: 'long' }))}</span></header>`;
    const items = [...day.items].sort((a, b) => a.time.localeCompare(b.time));
    if (!items.length) card.insertAdjacentHTML('beforeend', '<p class="mobile-empty">На этот день уроков пока нет.</p>');
    items.forEach(item => {
      const [icon, color] = subjectIcons[item.title] || ['✳', 'blue'];
      const lesson = document.createElement('article');
      lesson.className = 'mobile-lesson';
      const roomLabel = item.place ? `${/^\d/.test(item.place) ? 'Каб. ' : ''}${escapeText(item.place)}` : '';
      lesson.innerHTML = `<span class="mobile-time">${escapeText(item.time)}</span><span class="subject-icon ${color}" aria-hidden="true">${icon}</span><span class="lesson-copy"><strong>${escapeText(item.title)}</strong><span class="teacher-name">${escapeText(item.teacher || '')}</span>${roomLabel ? `<span class="classroom">${roomLabel}</span>` : ''}</span>`;
      if (isAdmin) {
        const actions = document.createElement('span');
        actions.className = 'lesson-actions';
        actions.innerHTML = '<button class="icon-button edit" type="button" aria-label="Изменить урок">✎</button><button class="icon-button delete" type="button" aria-label="Удалить урок">×</button>';
        actions.querySelector('.edit').addEventListener('click', () => openLesson(dayIndex, item));
        actions.querySelector('.delete').addEventListener('click', () => deleteLesson(dayIndex, item.id));
        lesson.append(actions);
      }
      card.append(lesson);
    });
    if (isAdmin) {
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'mobile-add-lesson';
      add.textContent = '+ Добавить урок';
      add.addEventListener('click', () => openLesson(dayIndex, null, Math.min(day.items.length, periodTimes.length - 1)));
      card.append(add);
    }
    scheduleNode.append(card);
  });
}
function setAdmin(value) {
  isAdmin = value;
  adminButtonText.textContent = value ? 'Выйти из админки' : 'Вход для администратора';
  adminButton.classList.toggle('is-admin', value);
  renderSchedule();
}
async function loadSchedule() {
  try {
    const scheduleResponse = await fetch('/api/schedule');
    if (scheduleResponse.ok) {
      schedule = await scheduleResponse.json();
    } else {
      const fallbackResponse = await fetch('./schedule.json');
      if (!fallbackResponse.ok) throw new Error('Не удалось загрузить расписание');
      schedule = await fallbackResponse.json();
    }
    const sessionResponse = await fetch('/api/session').catch(() => null);
    const session = sessionResponse?.ok ? await sessionResponse.json() : { admin: false };
    isAdmin = Boolean(session.admin);
    adminButtonText.textContent = isAdmin ? 'Выйти из админки' : 'Вход для администратора';
    renderSchedule();
  } catch {
    scheduleNode.innerHTML = '<div class="loading-card">Не удалось загрузить расписание. Обновите страницу чуть позже.</div>';
  }
}
function openLesson(dayIndex, item, period = 0) {
  const select = document.querySelector('#daySelect');
  select.replaceChildren(...schedule.map((day, index) => new Option(day.day, String(index))));
  lessonForm.elements.id.value = item?.id || '';
  lessonForm.elements.dayIndex.value = String(dayIndex);
  lessonForm.elements.time.value = item?.time || periodTimes[period].split(' – ')[0];
  lessonForm.elements.title.value = item?.title || '';
  lessonForm.elements.teacher.value = item?.teacher || '';
  lessonForm.elements.place.value = item?.place || '';
  document.querySelector('#lessonDialogTitle').textContent = item ? 'Изменить урок' : 'Новый урок';
  document.querySelector('#lessonError').textContent = '';
  lessonDialog.showModal();
}
async function saveSchedule() {
  const response = await fetch('/api/schedule', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(schedule) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Не удалось сохранить расписание');
  renderSchedule();
}
async function deleteLesson(dayIndex, id) {
  schedule[dayIndex].items = schedule[dayIndex].items.filter(item => item.id !== id);
  try {
    await saveSchedule();
    showToast('Урок удалён');
  } catch (error) {
    showToast(error.message);
    await loadSchedule();
  }
}

document.querySelector('#previousWeek').addEventListener('click', () => { weekStart.setDate(weekStart.getDate() - 7); renderSchedule(); });
document.querySelector('#nextWeek').addEventListener('click', () => { weekStart.setDate(weekStart.getDate() + 7); renderSchedule(); });
document.querySelector('#todayButton').addEventListener('click', () => { weekStart = mondayOf(new Date()); renderSchedule(); });

document.querySelectorAll('.tab-button').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.tab-button').forEach(tab => { tab.classList.toggle('active', tab === button); tab.setAttribute('aria-selected', String(tab === button)); });
  const lessons = button.dataset.view === 'lessons';
  document.querySelector('#tabContent').hidden = !lessons;
  document.querySelector('#updatesView').hidden = button.dataset.view !== 'changes';
  if (button.dataset.view === 'bells') {
    document.querySelector('#updatesView').innerHTML = `<div class="bells-card"><h2>Расписание звонков</h2>${bellTimes.map((time, index) => `<div class="bell-row"><span>${index + 1} урок</span><strong>${time}</strong></div>`).join('')}</div>`;
    document.querySelector('#updatesView').hidden = false;
  }
  if (button.dataset.view === 'changes') document.querySelector('#updatesView').innerHTML = '<div class="changes-card"><span class="changes-icon">⟳</span><div><h2>Изменения в расписании</h2><p>На этой неделе замен пока нет. Здесь будут опубликованы объявления об изменениях.</p></div></div>';
}));

adminButton.addEventListener('click', async () => {
  if (!isAdmin) return loginDialog.showModal();
  await fetch('/api/logout', { method: 'POST' });
  setAdmin(false);
  showToast('Вы вышли из админки');
});
document.querySelector('#loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = document.querySelector('#loginError');
  errorNode.textContent = '';
  try {
    const response = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: form.elements.username.value, password: form.elements.password.value }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Не удалось войти');
    form.reset();
    loginDialog.close();
    setAdmin(true);
    showToast('Режим редактирования включён');
  } catch (error) { errorNode.textContent = error.message; }
});
lessonForm.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const dayIndex = Number(form.elements.dayIndex.value);
  const id = form.elements.id.value || crypto.randomUUID();
  const item = { id, time: form.elements.time.value, title: form.elements.title.value.trim(), teacher: form.elements.teacher.value.trim(), place: form.elements.place.value.trim() };
  const priorDay = schedule.findIndex(day => day.items.some(entry => entry.id === id));
  if (priorDay >= 0) schedule[priorDay].items = schedule[priorDay].items.filter(entry => entry.id !== id);
  schedule[dayIndex].items.push(item);
  schedule[dayIndex].items.sort((a, b) => a.time.localeCompare(b.time));
  try {
    await saveSchedule();
    lessonDialog.close();
    showToast(priorDay >= 0 ? 'Изменения сохранены' : 'Урок добавлен');
  } catch (error) {
    document.querySelector('#lessonError').textContent = error.message;
    await loadSchedule();
  }
});
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
document.querySelectorAll('.dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }));

const snow = document.querySelector('#snow');
for (let index = 0; index < 38; index++) {
  const flake = document.createElement('span');
  flake.className = 'flake';
  flake.textContent = index % 5 === 0 ? '✳' : '·';
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.animationDuration = `${12 + Math.random() * 15}s`;
  flake.style.animationDelay = `${-Math.random() * 24}s`;
  flake.style.fontSize = `${8 + Math.random() * 10}px`;
  snow.append(flake);
}

loadSchedule();
