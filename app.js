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
const SITE_DATA_KEY = 'winter-shared-site-data-v2';
const SCHEDULE_DATA_KEY = 'winter-shared-schedule-v2';
const ADMIN_SESSION_KEY = 'winter-shared-admin-v2';
const ADMIN_USERNAME = 'snowadmin';
const ADMIN_PASSWORD = 'Zima2026!';
const CLASS_OPTIONS = [
  { value: '5А', label: '5 «А»' }, { value: '6А', label: '6 «А»' },
  { value: '7А', label: '7 «А»' }, { value: '8А', label: '8 «А»' },
  { value: '9А', label: '9 «А»' }
];
let selectedClass = '8А';
let selectedJournalClass = '8А';
const defaultSiteData = {
  reviews: [
    { id: 'review-1', name: 'Родитель 8 «А»', rating: 5, text: 'Спасибо за понятное расписание и зимнее оформление сайта!', approved: true, date: '2026-12-18' },
    { id: 'review-2', name: 'Мария', rating: 5, text: 'Удобно быстро посмотреть уроки, кабинет и учителя.', approved: true, date: '2026-12-17' }
  ],
  staff: [
    { id: 'staff-1', name: 'Александра Сергеевна Белова', role: 'Учитель русского языка и литературы', phone: '+7 (4812) 00-12-01' },
    { id: 'staff-2', name: 'Дмитрий Павлович Орлов', role: 'Учитель математики', phone: '+7 (4812) 00-12-02' },
    { id: 'staff-3', name: 'Ольга Михайловна Лебедева', role: 'Учитель естественных наук', phone: '+7 (4812) 00-12-03' },
    { id: 'staff-4', name: 'Наталья Олеговна Крылова', role: 'Педагог-организатор', phone: '+7 (4812) 00-12-04' }
  ],
  journal: [
    { id: 'grade-5-1', class: '5А', student: 'Артём Кузнецов', subject: 'Русский язык', grade: 5, date: '2026-12-18', comment: 'Сочинение' },
    { id: 'grade-5-2', class: '5А', student: 'Артём Кузнецов', subject: 'Математика', grade: 4, date: '2026-12-17', comment: 'Самостоятельная работа' },
    { id: 'grade-5-3', class: '5А', student: 'София Орлова', subject: 'Русский язык', grade: 5, date: '2026-12-18', comment: 'Чтение' },
    { id: 'grade-5-4', class: '5А', student: 'София Орлова', subject: 'Окружающий мир', grade: 5, date: '2026-12-16', comment: 'Проект' },
    { id: 'grade-6-1', class: '6А', student: 'Иван Петров', subject: 'Русский язык', grade: 4, date: '2026-12-18', comment: 'Диктант' },
    { id: 'grade-6-2', class: '6А', student: 'Иван Петров', subject: 'Математика', grade: 5, date: '2026-12-17', comment: 'Задачи' },
    { id: 'grade-6-3', class: '6А', student: 'Анна Морозова', subject: 'История', grade: 5, date: '2026-12-16', comment: 'Ответ на уроке' },
    { id: 'grade-6-4', class: '6А', student: 'Анна Морозова', subject: 'Биология', grade: 4, date: '2026-12-15', comment: 'Практическая работа' },
    { id: 'grade-7-1', class: '7А', student: 'Максим Соколов', subject: 'Алгебра', grade: 4, date: '2026-12-18', comment: 'Контрольная работа' },
    { id: 'grade-7-2', class: '7А', student: 'Максим Соколов', subject: 'Русский язык', grade: 5, date: '2026-12-17', comment: 'Изложение' },
    { id: 'grade-7-3', class: '7А', student: 'Елена Волкова', subject: 'География', grade: 5, date: '2026-12-18', comment: 'Карта' },
    { id: 'grade-7-4', class: '7А', student: 'Елена Волкова', subject: 'Физика', grade: 4, date: '2026-12-16', comment: 'Лабораторная работа' },
    { id: 'grade-8-1', class: '8А', student: 'Алексей Смирнов', subject: 'Русский язык', grade: 5, date: '2026-12-18', comment: 'Сочинение' },
    { id: 'grade-8-2', class: '8А', student: 'Алексей Смирнов', subject: 'Алгебра', grade: 4, date: '2026-12-17', comment: 'Самостоятельная работа' },
    { id: 'grade-8-3', class: '8А', student: 'Мария Иванова', subject: 'История', grade: 5, date: '2026-12-16', comment: 'Ответ на уроке' },
    { id: 'grade-8-4', class: '8А', student: 'Мария Иванова', subject: 'Литература', grade: 5, date: '2026-12-15', comment: 'Читательский дневник' },
    { id: 'grade-9-1', class: '9А', student: 'Даниил Егоров', subject: 'Геометрия', grade: 4, date: '2026-12-18', comment: 'Задачи' },
    { id: 'grade-9-2', class: '9А', student: 'Даниил Егоров', subject: 'Информатика', grade: 5, date: '2026-12-17', comment: 'Практика' },
    { id: 'grade-9-3', class: '9А', student: 'Полина Лебедева', subject: 'Химия', grade: 5, date: '2026-12-18', comment: 'Лабораторная работа' },
    { id: 'grade-9-4', class: '9А', student: 'Полина Лебедева', subject: 'Английский язык', grade: 4, date: '2026-12-16', comment: 'Диалог' }
  ]
};
const extraSiteData = {
  students: [
    { id: 'student-5-1', class: '5А', name: 'Артём Кузнецов' }, { id: 'student-5-2', class: '5А', name: 'София Орлова' },
    { id: 'student-6-1', class: '6А', name: 'Иван Петров' }, { id: 'student-6-2', class: '6А', name: 'Анна Морозова' },
    { id: 'student-7-1', class: '7А', name: 'Максим Соколов' }, { id: 'student-7-2', class: '7А', name: 'Елена Волкова' },
    { id: 'student-8-1', class: '8А', name: 'Алексей Смирнов' }, { id: 'student-8-2', class: '8А', name: 'Мария Иванова' },
    { id: 'student-9-1', class: '9А', name: 'Даниил Егоров' }, { id: 'student-9-2', class: '9А', name: 'Полина Лебедева' }
  ],
  attendance: [
    { id: 'att-1', class: '5А', student: 'Артём Кузнецов', date: '2026-12-18', status: 'present' }, { id: 'att-2', class: '5А', student: 'София Орлова', date: '2026-12-18', status: 'excused' },
    { id: 'att-3', class: '8А', student: 'Алексей Смирнов', date: '2026-12-18', status: 'present' }, { id: 'att-4', class: '8А', student: 'Мария Иванова', date: '2026-12-18', status: 'absent' },
    { id: 'att-5', class: '9А', student: 'Даниил Егоров', date: '2026-12-18', status: 'present' }
  ],
  homework: [
    { id: 'hw-1', class: '5А', subject: 'Русский язык', text: 'Упражнение 126, подготовить пересказ.', due: '2026-12-22' },
    { id: 'hw-2', class: '8А', subject: 'Алгебра', text: 'Решить номера 412–415.', due: '2026-12-23' },
    { id: 'hw-3', class: '9А', subject: 'Химия', text: 'Повторить таблицу растворимости.', due: '2026-12-24' }
  ],
  news: [
    { id: 'news-1', title: 'Зимняя неделя в центре', text: 'Следите за афишей и объявлениями о праздничных мероприятиях.', date: '2026-12-20', type: 'news', place: '' },
    { id: 'news-2', title: 'Изменение расписания', text: 'В пятницу классный час пройдет последним уроком.', date: '2026-12-19', type: 'notification', place: 'Кабинет 15' }
  ],
  events: [
    { id: 'event-1', title: 'Новогодняя встреча', text: 'Праздничная программа для школьного сообщества.', date: '2026-12-26', place: 'Актовый зал, 12:00' },
    { id: 'event-2', title: 'Зимние каникулы', text: 'Каникулы и праздничные дни.', date: '2026-12-29', place: '29 декабря — 11 января' }
  ]
};
function normalizeSiteData(data) { const result = { ...clone(extraSiteData), ...data }; for (const key of Object.keys(extraSiteData)) if (!Array.isArray(result[key])) result[key] = clone(extraSiteData[key]); result.journal = result.journal.map(entry => ({ ...entry, class: entry.class || '8А' })); return result; }
let siteData = normalizeSiteData(loadSiteData());

function mondayOf(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}
function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function loadSiteData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SITE_DATA_KEY) || 'null');
    if (parsed && parsed.reviews && parsed.staff && parsed.journal) {
      parsed.journal = parsed.journal.map(entry => ({ ...entry, class: entry.class || '8А' }));
      return parsed;
    };
  } catch {}
  return clone(defaultSiteData);
}
function persistSiteData() {
  localStorage.setItem(SITE_DATA_KEY, JSON.stringify(siteData));
  fetch('/api/site-data', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(siteData) }).catch(() => {});
}
function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(new Date(`${value}T12:00:00`));
}
function renderCommunity() {
  const visibleReviews = siteData.reviews.filter(review => review.approved);
  const reviewsList = document.querySelector('#reviewsList');
  reviewsList.innerHTML = visibleReviews.length ? visibleReviews.map(review => `<article class="review-item"><div class="review-meta"><strong>${escapeText(review.name)}</strong><span class="review-stars">${'★'.repeat(Number(review.rating) || 5)}${'☆'.repeat(5 - (Number(review.rating) || 5))}</span></div><p>${escapeText(review.text)}</p></article>`).join('') : '<p class="community-note">Пока нет опубликованных отзывов.</p>';
  document.querySelector('#reviewsCount').textContent = String(visibleReviews.length);
  const staffList = document.querySelector('#staffList');
  staffList.innerHTML = siteData.staff.length ? siteData.staff.map(person => `<article class="staff-item"><strong>${escapeText(person.name)}</strong><span>${escapeText(person.role)}</span><a href="tel:${escapeText(person.phone.replace(/[^+\d]/g, ''))}">${escapeText(person.phone)}</a></article>`).join('') : '<p class="community-note">Список сотрудников пока пуст.</p>';
  document.querySelector('#staffCount').textContent = String(siteData.staff.length);
  const classJournal = siteData.journal.filter(entry => (entry.class || '8А') === selectedJournalClass);
  const journalPublic = document.querySelector('#journalPublic');
  journalPublic.innerHTML = classJournal.length ? classJournal.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).map(entry => `<div class="journal-row"><span><strong>${escapeText(entry.student)}</strong><br>${escapeText(entry.subject)} · ${escapeText(formatDate(entry.date))}${entry.comment ? ` · ${escapeText(entry.comment)}` : ''}</span><span class="journal-grade">${escapeText(entry.grade)}</span></div>`).join('') : '<p class="community-note">Оценок пока нет.</p>';
  document.querySelector('#journalCount').textContent = String(classJournal.length);
  renderJournalTable();
  renderAdminLists();
  renderTools();
}
function statusLabel(status) {
  return status === 'present' ? 'Был' : status === 'absent' ? 'Отсутствовал' : 'Уважительная причина';
}
function renderTools() {
  const search = (document.querySelector('#studentSearch')?.value || '').trim().toLowerCase();
  const classFilter = document.querySelector('#studentClassFilter')?.value || 'all';
  const students = siteData.students.filter(student => (classFilter === 'all' || student.class === classFilter) && student.name.toLowerCase().includes(search));
  const journalFor = student => siteData.journal.filter(entry => entry.student === student.name);
  const studentList = document.querySelector('#studentList');
  if (studentList) studentList.innerHTML = students.length ? students.map(student => `<article class="student-item"><div><strong>${escapeText(student.name)}</strong><span>${escapeText(student.class)} класс</span></div><div class="student-metrics"><b>Средний балл: ${journalFor(student).length ? (journalFor(student).reduce((sum, item) => sum + Number(item.grade), 0) / journalFor(student).length).toFixed(1) : '—'}</b><small>Пропусков: ${siteData.attendance.filter(item => item.student === student.name && item.status === 'absent').length}</small></div></article>`).join('') : '<p class="community-note">Ученики не найдены.</p>';
  const allMarks = siteData.journal.filter(item => classFilter === 'all' || (item.class || '8А') === classFilter); const average = allMarks.length ? (allMarks.reduce((sum, item) => sum + Number(item.grade), 0) / allMarks.length).toFixed(1) : '—'; const best = allMarks.length ? Math.max(...allMarks.map(item => Number(item.grade))) : '—'; const missed = siteData.attendance.filter(item => (classFilter === 'all' || item.class === classFilter) && item.status === 'absent').length;
  const stats = document.querySelector('#studentStats'); if (stats) stats.innerHTML = `<span><b>${students.length}</b> учеников</span><span><b>${average}</b> средний балл</span><span><b>${best}</b> лучшая оценка</span><span><b>${missed}</b> пропусков</span>`;
  const selectedAttendance = siteData.attendance.filter(item => (item.class || '8А') === selectedJournalClass).slice().sort((a,b) => String(b.date).localeCompare(String(a.date)));
  const attendanceList = document.querySelector('#attendanceList'); if (attendanceList) attendanceList.innerHTML = selectedAttendance.length ? selectedAttendance.map(item => `<div class="attendance-row"><span><strong>${escapeText(item.student)}</strong><small>${escapeText(formatDate(item.date))}</small></span><b class="attendance-${escapeText(item.status)}">${statusLabel(item.status)}</b></div>`).join('') : '<p class="community-note">Посещаемость пока не добавлена.</p>';
  const attendanceSummary = document.querySelector('#attendanceSummary'); if (attendanceSummary) { const total=selectedAttendance.length; const present=selectedAttendance.filter(x=>x.status==='present').length; const absent=selectedAttendance.filter(x=>x.status==='absent').length; attendanceSummary.textContent = total ? `${CLASS_OPTIONS.find(x=>x.value===selectedJournalClass)?.label || selectedJournalClass}: были ${present}, отсутствовали ${absent}` : 'Нет записей'; }
  const homework = siteData.homework.filter(item => (item.class || '8А') === selectedJournalClass).sort((a,b)=>String(a.due).localeCompare(String(b.due))); const homeworkList=document.querySelector('#homeworkList'); if(homeworkList) homeworkList.innerHTML=homework.length?homework.map(item=>`<article class="homework-item"><strong>${escapeText(item.subject)}</strong><span>Сдать до ${escapeText(formatDate(item.due))}</span><p>${escapeText(item.text)}</p></article>`).join(''):'<p class="community-note">Домашних заданий пока нет.</p>';
  const newsList=document.querySelector('#newsList'); if(newsList) newsList.innerHTML=siteData.news.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(item=>`<article class="news-item"><small>${escapeText(formatDate(item.date))} · ${item.type==='notification'?'Уведомление':'Новость'}</small><strong>${escapeText(item.title)}</strong><p>${escapeText(item.text)}</p>${item.place?`<span>${escapeText(item.place)}</span>`:''}</article>`).join('');
  const calendarList=document.querySelector('#calendarList'); if(calendarList) calendarList.innerHTML=siteData.events.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).map(item=>`<article class="calendar-item"><b>${escapeText(formatDate(item.date))}</b><div><strong>${escapeText(item.title)}</strong><span>${escapeText(item.place || '')}</span><p>${escapeText(item.text)}</p></div></article>`).join('');
  const teacherRooms = new Map(); schedule.flatMap(day => day.items || []).forEach(item => { if (item?.teacher) { const key=item.teacher; if (!teacherRooms.has(key)) teacherRooms.set(key, new Set()); if (item.place) teacherRooms.get(key).add(item.place); } });
  const teacherRoomsList=document.querySelector('#teacherRoomsList'); if(teacherRoomsList) teacherRoomsList.innerHTML=[...teacherRooms.entries()].map(([teacher,rooms])=>`<div class="teacher-room-row"><strong>${escapeText(teacher)}</strong><span>${escapeText([...rooms].join(', ') || 'Кабинет уточняется')}</span></div>`).join('') || '<p class="community-note">Расписание учителей пока не загружено.</p>';
  renderExtendedAdminLists();
}
function renderExtendedAdminLists() {
  const attendance = document.querySelector('#attendanceAdminList'); if (attendance) attendance.innerHTML = siteData.attendance.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(item=>`<div class="admin-list-item"><span><strong>${escapeText(item.class)} · ${escapeText(item.student)}</strong><br>${escapeText(formatDate(item.date))} · ${escapeText(statusLabel(item.status))}</span><button class="danger" type="button" data-delete-attendance="${escapeText(item.id)}">Удалить</button></div>`).join('');
  const homework = document.querySelector('#homeworkAdminList'); if (homework) homework.innerHTML = siteData.homework.map(item=>`<div class="admin-list-item"><span><strong>${escapeText(item.class)} · ${escapeText(item.subject)}</strong><br>до ${escapeText(formatDate(item.due))} · ${escapeText(item.text)}</span><button class="danger" type="button" data-delete-homework="${escapeText(item.id)}">Удалить</button></div>`).join('');
  const news = document.querySelector('#newsAdminList'); if (news) news.innerHTML = [...siteData.news.map(item=>({...item, group:'news'})), ...siteData.events.map(item=>({...item, group:'event'}))].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(item=>`<div class="admin-list-item"><span><strong>${escapeText(item.title)}</strong><br>${escapeText(formatDate(item.date))} · ${escapeText(item.text)}</span><button class="danger" type="button" data-delete-${item.group}="${escapeText(item.id)}">Удалить</button></div>`).join('');
}
function exportJournalCsv() {
  const entries = siteData.journal.filter(item => (item.class || '8А') === selectedJournalClass); const rows=[['Класс','Ученик','Предмет','Оценка','Дата','Комментарий'],...entries.map(item=>[item.class||'8А',item.student,item.subject,item.grade,item.date,item.comment||''])]; const csv='\uFEFF'+rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(';')).join('\n'); const link=document.createElement('a'); link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); link.download=`журнал-${selectedJournalClass}.csv`; link.click(); URL.revokeObjectURL(link.href);
}
function renderJournalTable() {
  const table = document.querySelector('#journalTable');
  if (!table) return;
  const subjectFilter = document.querySelector('#journalSubjectFilter')?.value || 'all';
  const dateFilter = document.querySelector('#journalDateFilter')?.value || '';
  const allEntries = siteData.journal.filter(entry => (entry.class || '8А') === selectedJournalClass);
  const subjectSelect = document.querySelector('#journalSubjectFilter');
  if (subjectSelect) { const current = subjectSelect.value; subjectSelect.innerHTML = '<option value="all">Все предметы</option>' + [...new Set(allEntries.map(entry => entry.subject))].sort().map(subject => `<option value="${escapeText(subject)}">${escapeText(subject)}</option>`).join(''); subjectSelect.value = [...subjectSelect.options].some(option => option.value === current) ? current : 'all'; }
  const entries = allEntries.filter(entry => (subjectFilter === 'all' || entry.subject === subjectFilter) && (!dateFilter || entry.date === dateFilter));
  const subjects = [...new Set(entries.map(entry => entry.subject))];
  const students = [...new Set(entries.map(entry => entry.student))];
  const head = table.querySelector('thead');
  const body = table.querySelector('tbody');
  if (!entries.length) {
    head.innerHTML = '<tr><th>Ученик</th></tr>';
    body.innerHTML = '<tr><td class="journal-empty">Для этого класса пока нет оценок.</td></tr>';
    return;
  }
  head.innerHTML = `<tr><th>Ученик</th>${subjects.map(subject => `<th>${escapeText(subject)}</th>`).join('')}</tr>`;
  body.innerHTML = students.map(student => `<tr><th>${escapeText(student)}</th>${subjects.map(subject => {
    const marks = entries.filter(entry => entry.student === student && entry.subject === subject).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return `<td>${marks.length ? `<span class="journal-mark">${escapeText(marks[0].grade)}</span><small>${escapeText(formatDate(marks[0].date))}</small>` : '<span class="journal-dash">—</span>'}</td>`;
  }).join('')}</tr>`).join('');
}
function renderAdminLists() {
  const journalList = document.querySelector('#journalAdminList');
  if (!journalList) return;
  journalList.innerHTML = siteData.journal.length ? siteData.journal.map(entry => `<div class="admin-list-item"><span><strong>${escapeText(entry.class || '8А')} · ${escapeText(entry.student)}</strong> · ${escapeText(entry.subject)} — <b>${escapeText(entry.grade)}</b><br>${escapeText(formatDate(entry.date))}${entry.comment ? ` · ${escapeText(entry.comment)}` : ''}</span><span class="admin-list-actions"><button type="button" data-edit-journal="${escapeText(entry.id)}">Изменить</button><button type="button" class="danger" data-delete-journal="${escapeText(entry.id)}">Удалить</button></span></div>`).join('') : '<p class="community-note">Журнал пока пуст.</p>';
  const staffList = document.querySelector('#staffAdminList');
  staffList.innerHTML = siteData.staff.length ? siteData.staff.map(person => `<div class="admin-list-item"><span><strong>${escapeText(person.name)}</strong><br>${escapeText(person.role)} · ${escapeText(person.phone)}</span><span class="admin-list-actions"><button type="button" data-edit-staff="${escapeText(person.id)}">Изменить</button><button type="button" class="danger" data-delete-staff="${escapeText(person.id)}">Удалить</button></span></div>`).join('') : '<p class="community-note">Список сотрудников пока пуст.</p>';
  const reviewsList = document.querySelector('#reviewsAdminList');
  reviewsList.innerHTML = siteData.reviews.length ? siteData.reviews.map(review => `<div class="admin-list-item"><span><strong>${escapeText(review.name)}</strong> · ${'★'.repeat(Number(review.rating) || 5)}<br>${escapeText(review.text)}<br><small>${review.approved ? 'Опубликован' : 'Ожидает проверки'}</small></span><span class="admin-list-actions">${review.approved ? '' : `<button type="button" data-approve-review="${escapeText(review.id)}">Одобрить</button>`}<button type="button" class="danger" data-delete-review="${escapeText(review.id)}">Удалить</button></span></div>`).join('') : '<p class="community-note">Отзывы пока не добавлены.</p>';
}
function openAdminPanel() { renderCommunity(); document.querySelector('#adminPanelDialog').showModal(); }
function resetForm(form) { form.reset(); if (form.elements.id) form.elements.id.value = ''; if (form.elements.date) form.elements.date.value = new Date().toISOString().slice(0, 10); }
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
  const title = document.querySelector('#scheduleTitle');
  if (title) title.textContent = `Расписание уроков для ${CLASS_OPTIONS.find(option => option.value === selectedClass)?.label || selectedClass} класса`;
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
  if (value) localStorage.setItem(ADMIN_SESSION_KEY, '1'); else localStorage.removeItem(ADMIN_SESSION_KEY);
  adminButtonText.textContent = value ? 'Выйти из админки' : 'Вход для администратора';
  adminButton.classList.toggle('is-admin', value);
  renderSchedule();
  renderCommunity();
}
async function loadSchedule() {
  try {
    const storedSchedule = localStorage.getItem(SCHEDULE_DATA_KEY);
    if (storedSchedule) schedule = JSON.parse(storedSchedule);
    else {
      const scheduleResponse = await fetch('/api/schedule');
      if (scheduleResponse.ok) schedule = await scheduleResponse.json();
      else {
        const fallbackResponse = await fetch('./schedule.json');
        if (!fallbackResponse.ok) throw new Error('Не удалось загрузить расписание');
        schedule = await fallbackResponse.json();
      }
    }
    const siteResponse = await fetch('/api/site-data').catch(() => null);
    if (siteResponse?.ok) { const remoteData = await siteResponse.json().catch(() => null); if (remoteData?.journal && remoteData?.staff) { siteData = normalizeSiteData(remoteData); localStorage.setItem(SITE_DATA_KEY, JSON.stringify(siteData)); } }
    const sessionResponse = await fetch('/api/session').catch(() => null);
    const session = sessionResponse?.ok ? await sessionResponse.json() : { admin: false };
    isAdmin = Boolean(session.admin) || localStorage.getItem(ADMIN_SESSION_KEY) === '1';
    adminButtonText.textContent = isAdmin ? 'Выйти из админки' : 'Вход для администратора';
    renderSchedule();
    renderCommunity();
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
  localStorage.setItem(SCHEDULE_DATA_KEY, JSON.stringify(schedule));
  try {
    const response = await fetch('/api/schedule', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(schedule) });
    if (response.ok) showToast('Изменения сохранены на сервере');
  } catch {}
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
  const view = button.dataset.view;
  document.querySelector('#tabContent').hidden = view !== 'lessons';
  document.querySelector('#updatesView').hidden = view !== 'bells' && view !== 'changes';
  document.querySelector('#journalView').hidden = view !== 'journal';
  document.querySelector('#tools').hidden = view !== 'tools';
  if (view === 'bells') document.querySelector('#updatesView').innerHTML = `<div class="bells-card"><h2>Расписание звонков</h2>${bellTimes.map((time, index) => `<div class="bell-row"><span>${index + 1} урок</span><strong>${time}</strong></div>`).join('')}</div>`;
  if (view === 'changes') document.querySelector('#updatesView').innerHTML = '<div class="changes-card"><span class="changes-icon">⟳</span><div><h2>Изменения в расписании</h2><p>На этой неделе замен пока нет. Здесь будут опубликованы объявления об изменениях.</p></div></div>';
  if (view === 'journal') renderJournalTable();
  if (view === 'tools') renderTools();
}));

document.querySelector('#classSelect').addEventListener('change', event => {
  selectedClass = event.target.value;
  renderSchedule();
});
document.querySelector('#journalClassSelect').addEventListener('change', event => {
  selectedJournalClass = event.target.value;
  renderCommunity();
});
document.querySelector('#journalSubjectFilter')?.addEventListener('change', renderJournalTable);
document.querySelector('#journalDateFilter')?.addEventListener('change', renderJournalTable);

adminButton.addEventListener('click', async () => {
  if (!isAdmin) return loginDialog.showModal();
  openAdminPanel();
});
document.querySelector('#loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const errorNode = document.querySelector('#loginError');
  errorNode.textContent = '';
  try {
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    if (username.toLowerCase() === ADMIN_USERNAME.toLowerCase() && password.trim() === ADMIN_PASSWORD) {
      await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: ADMIN_USERNAME, password: ADMIN_PASSWORD }) }).catch(() => null);
      form.reset();
      loginDialog.close();
      setAdmin(true);
      openAdminPanel();
      showToast('Админка открыта');
      return;
    }
    const response = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) }).catch(() => null);
    const result = response ? await response.json() : {};
    if (!response?.ok) throw new Error('Неверный логин или пароль');
    form.reset();
    loginDialog.close();
    setAdmin(true);
    openAdminPanel();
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
document.querySelectorAll('.admin-tab').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.toggle('active', tab === button));
  document.querySelectorAll('.admin-view').forEach(view => { view.hidden = view.id !== `admin${button.dataset.adminView[0].toUpperCase()}${button.dataset.adminView.slice(1)}View`; });
}));
document.querySelector('#reviewForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  siteData.reviews.unshift({ id: makeId('review'), name: form.elements.name.value.trim(), rating: Number(form.elements.rating.value), text: form.elements.text.value.trim(), approved: false, date: new Date().toISOString().slice(0, 10) });
  persistSiteData(); renderCommunity(); form.reset(); showToast('Спасибо! Отзыв отправлен на проверку.');
});
document.querySelector('#journalForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { id: form.elements.id.value || makeId('grade'), class: form.elements.class.value, student: form.elements.student.value.trim(), subject: form.elements.subject.value.trim(), grade: Number(form.elements.grade.value), date: form.elements.date.value, comment: form.elements.comment.value.trim() };
  const index = siteData.journal.findIndex(entry => entry.id === item.id);
  if (index >= 0) siteData.journal[index] = item; else siteData.journal.unshift(item);
  persistSiteData(); renderCommunity(); resetForm(form); showToast('Запись в журнале сохранена.');
});
document.querySelector('#staffForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const item = { id: form.elements.id.value || makeId('staff'), name: form.elements.name.value.trim(), role: form.elements.role.value.trim(), phone: form.elements.phone.value.trim() };
  const index = siteData.staff.findIndex(person => person.id === item.id);
  if (index >= 0) siteData.staff[index] = item; else siteData.staff.push(item);
  persistSiteData(); renderCommunity(); resetForm(form); showToast('Сотрудник сохранён.');
});
document.querySelector('#adminPanelDialog').addEventListener('click', event => {
  const action = event.target.closest('button');
  if (!action) return;
  const journalId = action.dataset.editJournal || action.dataset.deleteJournal;
  const staffId = action.dataset.editStaff || action.dataset.deleteStaff;
  const reviewId = action.dataset.approveReview || action.dataset.deleteReview;
  if (action.dataset.editJournal) {
    const item = siteData.journal.find(entry => entry.id === journalId); const form = document.querySelector('#journalForm');
    Object.entries(item || {}).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; });
    document.querySelector('#adminJournalView').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action.dataset.deleteJournal) { siteData.journal = siteData.journal.filter(entry => entry.id !== journalId); persistSiteData(); renderCommunity(); }
  else if (action.dataset.editStaff) { const item = siteData.staff.find(person => person.id === staffId); const form = document.querySelector('#staffForm'); Object.entries(item || {}).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; }); }
  else if (action.dataset.deleteStaff) { siteData.staff = siteData.staff.filter(person => person.id !== staffId); persistSiteData(); renderCommunity(); }
  else if (action.dataset.approveReview) { const item = siteData.reviews.find(review => review.id === reviewId); if (item) item.approved = true; persistSiteData(); renderCommunity(); showToast('Отзыв опубликован.'); }
  else if (action.dataset.deleteReview) { siteData.reviews = siteData.reviews.filter(review => review.id !== reviewId); persistSiteData(); renderCommunity(); }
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

document.querySelector('#studentSearch')?.addEventListener('input', renderTools);
document.querySelector('#studentClassFilter')?.addEventListener('change', renderTools);
document.querySelector('#exportJournalButton')?.addEventListener('click', exportJournalCsv);
document.querySelector('#printJournalButton')?.addEventListener('click', () => window.print());
document.querySelector('#attendanceForm')?.addEventListener('submit', event => {
  event.preventDefault(); const form=event.currentTarget;
  siteData.attendance.unshift({ id: makeId('att'), class: form.elements.class.value, student: form.elements.student.value.trim(), date: form.elements.date.value, status: form.elements.status.value });
  persistSiteData(); renderCommunity(); resetForm(form); showToast('Посещаемость сохранена.');
});
document.querySelector('#homeworkForm')?.addEventListener('submit', event => {
  event.preventDefault(); const form=event.currentTarget;
  siteData.homework.unshift({ id: makeId('hw'), class: form.elements.class.value, subject: form.elements.subject.value.trim(), text: form.elements.text.value.trim(), due: form.elements.due.value });
  persistSiteData(); renderCommunity(); form.reset(); showToast('Домашнее задание добавлено.');
});
document.querySelector('#newsForm')?.addEventListener('submit', event => {
  event.preventDefault(); const form=event.currentTarget; const type=form.elements.type.value;
  const item={ id: makeId(type), title: form.elements.title.value.trim(), text: form.elements.text.value.trim(), date: form.elements.date.value, place: form.elements.place.value.trim() };
  if (type === 'event') siteData.events.unshift(item); else siteData.news.unshift({ ...item, type });
  persistSiteData(); renderCommunity(); form.reset(); showToast(type === 'event' ? 'Событие добавлено в календарь.' : 'Публикация добавлена.');
});
document.querySelector('#adminPanelDialog')?.addEventListener('click', event => {
  const action=event.target.closest('button'); if (!action) return;
  if (action.dataset.deleteAttendance) siteData.attendance=siteData.attendance.filter(item=>item.id!==action.dataset.deleteAttendance);
  if (action.dataset.deleteHomework) siteData.homework=siteData.homework.filter(item=>item.id!==action.dataset.deleteHomework);
  if (action.dataset.deleteNews) siteData.news=siteData.news.filter(item=>item.id!==action.dataset.deleteNews);
  if (action.dataset.deleteEvent) siteData.events=siteData.events.filter(item=>item.id!==action.dataset.deleteEvent);
  if (action.dataset.deleteAttendance || action.dataset.deleteHomework || action.dataset.deleteNews || action.dataset.deleteEvent) { persistSiteData(); renderCommunity(); showToast('Запись удалена.'); }
});
function renderFamilyDashboard(studentName) {
  const dashboard=document.querySelector('#familyDashboard'); if(!dashboard) return;
  const marks=siteData.journal.filter(item=>item.student===studentName).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const attendance=siteData.attendance.filter(item=>item.student===studentName).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const student=siteData.students.find(item=>item.name===studentName); const className=student?.class || marks[0]?.class || '8А';
  const homework=siteData.homework.filter(item=>item.class===className);
  dashboard.hidden=false; dashboard.innerHTML=`<div class="family-dashboard-heading"><strong>${escapeText(studentName)}</strong><span>${escapeText(className)} класс</span></div><h3>Оценки</h3><div class="family-grade-list">${marks.length?marks.map(item=>`<span>${escapeText(item.subject)} <b>${escapeText(item.grade)}</b></span>`).join(''):'<small>Оценок пока нет.</small>'}</div><h3>Посещаемость</h3><div class="family-attendance-list">${attendance.length?attendance.map(item=>`<span>${escapeText(formatDate(item.date))}: ${escapeText(statusLabel(item.status))}</span>`).join(''):'<small>Записей пока нет.</small>'}</div><h3>Домашние задания</h3><div class="family-homework-list">${homework.length?homework.map(item=>`<span><b>${escapeText(item.subject)}</b> · ${escapeText(item.text)}</span>`).join(''):'<small>Заданий пока нет.</small>'}</div>`;
}
document.querySelector('#familyButton')?.addEventListener('click', () => document.querySelector('#familyDialog').showModal());
document.querySelector('#familyForm')?.addEventListener('submit', event => {
  event.preventDefault(); const form=event.currentTarget; const error=document.querySelector('#familyError');
  if (form.elements.code.value.trim() !== 'school2026') { error.textContent='Неверный код семьи'; return; }
  error.textContent=''; renderFamilyDashboard(form.elements.student.value); showToast('Кабинет открыт.');
});
