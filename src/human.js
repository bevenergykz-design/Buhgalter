// Проверка «Я не робот»: по нажатию кнопки сервер выдаёт подписанную метку, заявка без неё не принимается.
// Метка одноразовая и действует 2 часа. Внешние сервисы не используются.
const crypto = require('crypto');

const SECRET = crypto.randomBytes(32); // после перезапуска сервера посетитель просто нажмёт кнопку ещё раз
const TTL = 2 * 3600 * 1000;
const used = new Map();

const sign = (body) => crypto.createHmac('sha256', SECRET).update(body).digest('hex');

function issue() {
  const body = `${Date.now()}.${crypto.randomBytes(12).toString('hex')}`;
  return `${body}.${sign(body)}`;
}
function valid(token) {
  const m = /^(\d{13}\.[a-f0-9]{24})\.([a-f0-9]{64})$/.exec(typeof token === 'string' ? token : '');
  if (!m || used.has(token)) return false;
  if (!crypto.timingSafeEqual(Buffer.from(m[2]), Buffer.from(sign(m[1])))) return false;
  return Date.now() - Number(m[1].split('.')[0]) < TTL;
}
function consume(token) { used.set(token, Date.now() + TTL); }
setInterval(() => { const t = Date.now(); for (const [k, exp] of used) if (exp < t) used.delete(k); }, 10 * 60 * 1000).unref();

module.exports = { issue, valid, consume };
