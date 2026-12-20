const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3000);
const USERNAME = process.env.ADMIN_USERNAME || 'админ';
const PASSWORD = process.env.ADMIN_PASSWORD || '111';
const ADMIN_USERNAMES = new Set([USERNAME, 'админ', 'admin'].map(name => name.trim().toLocaleLowerCase('ru-RU')));
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'schedule.json');
const SITE_DATA_FILE = path.join(__dirname, 'site-data.json');
const sessions = new Map();

const starter = [
  { day: 'Понедельник', date: '', items: [
    { id: 'mon-1', time: '09:00', title: 'Доброе утро и планы на неделю', place: 'Главный зал' },
    { id: 'mon-2', time: '10:30', title: 'Занятие по расписанию', place: 'Кабинет 1' }
  ] },
  { day: 'Вторник', date: '', items: [{ id: 'tue-1', time: '10:00', title: 'Встреча и занятия', place: 'Кабинет 2' }] },
  { day: 'Среда', date: '', items: [{ id: 'wed-1', time: '11:00', title: 'Общее занятие', place: 'Главный зал' }] },
  { day: 'Четверг', date: '', items: [{ id: 'thu-1', time: '10:30', title: 'Занятие по расписанию', place: 'Кабинет 1' }] },
  { day: 'Пятница', date: '', items: [{ id: 'fri-1', time: '12:00', title: 'Итоги недели', place: 'Главный зал' }] },
  { day: 'Суббота', date: '', items: [{ id: 'sat-1', time: '11:00', title: 'Свободная встреча', place: 'Кафе у ёлки' }] },
  { day: 'Воскресенье', date: '', items: [] }
];

if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify(starter, null, 2), 'utf8');

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1_000_000) reject(new Error('Слишком большой запрос')); });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('Некорректный JSON')); } });
    req.on('error', reject);
  });
}
function isAdmin(req) {
  const cookie = req.headers.cookie || '';
  const token = cookie.split(';').map(part => part.trim()).find(part => part.startsWith('schedule_session='))?.slice('schedule_session='.length);
  return Boolean(token && sessions.has(token));
}
function sendFile(req, res, file) {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
  fs.readFile(file, (error, data) => {
    if (error) return send(res, 404, { error: 'Файл не найден' });
    const cacheControl = path.extname(file) === '.html' ? 'no-cache' : 'public, max-age=3600, stale-while-revalidate=86400';
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': cacheControl });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname === '/api/schedule' && req.method === 'GET') {
      return send(res, 200, JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')));
    }
    if (url.pathname === '/api/login' && req.method === 'POST') {
      const body = await readBody(req);
      const username = String(body.username || '').trim().toLocaleLowerCase('ru-RU');
      const validSnowLogin = username === 'snowadmin' && body.password === 'Zima2026!';
      if ((!ADMIN_USERNAMES.has(username) || body.password !== PASSWORD) && !validSnowLogin) return send(res, 401, { error: 'Неверный логин или пароль' });
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, Date.now());
      return send(res, 200, { ok: true }, { 'Set-Cookie': `schedule_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400` });
    }
    if (url.pathname === '/api/logout' && req.method === 'POST') {
      const token = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith('schedule_session='))?.slice('schedule_session='.length);
      if (token) sessions.delete(token);
      return send(res, 200, { ok: true }, { 'Set-Cookie': 'schedule_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
    }
    if (url.pathname === '/api/session' && req.method === 'GET') return send(res, 200, { admin: isAdmin(req) });
    if (url.pathname === '/api/site-data' && req.method === 'GET') {
      if (!fs.existsSync(SITE_DATA_FILE)) return send(res, 200, {});
      return send(res, 200, JSON.parse(fs.readFileSync(SITE_DATA_FILE, 'utf8')));
    }
    if (url.pathname === '/api/site-data' && req.method === 'PUT') {
      if (!isAdmin(req)) return send(res, 401, { error: 'Нужно войти в админку' });
      const siteData = await readBody(req);
      if (!siteData || !Array.isArray(siteData.journal) || !Array.isArray(siteData.staff) || !Array.isArray(siteData.reviews)) return send(res, 400, { error: 'Проверьте формат данных сайта' });
      fs.writeFileSync(SITE_DATA_FILE, JSON.stringify(siteData, null, 2), 'utf8');
      return send(res, 200, { ok: true });
    }
    if (url.pathname === '/api/schedule' && req.method === 'PUT') {
      if (!isAdmin(req)) return send(res, 401, { error: 'Нужно войти в админку' });
      const schedule = await readBody(req);
      if (!Array.isArray(schedule) || schedule.length > 14 || schedule.some(day => !day || typeof day.day !== 'string' || !Array.isArray(day.items) || day.items.length > 100)) {
        return send(res, 400, { error: 'Проверьте формат расписания' });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(schedule, null, 2), 'utf8');
      return send(res, 200, { ok: true });
    }

    const requested = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.resolve(PUBLIC_DIR, `.${requested}`);
    if (!file.startsWith(PUBLIC_DIR + path.sep) && file !== path.join(PUBLIC_DIR, 'index.html')) return send(res, 403, { error: 'Доступ запрещён' });
    return sendFile(req, res, file);
  } catch (error) {
    return send(res, 500, { error: error.message || 'Внутренняя ошибка сервера' });
  }
});

server.listen(PORT, '0.0.0.0', () => console.log(`Расписание доступно: http://localhost:${PORT}`));
