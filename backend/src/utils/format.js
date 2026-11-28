// Matn va raqamlarni formatlash yordamchilari

const formatPrice = (amount) =>
  `${String(Math.round(Number(amount) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;

const escapeHtml = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function formatDate(value) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(value));
  const get = (type) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')} ${get('hour')}:${get('minute')}`;
}

// "+998 90 123-45-67", "901234567" -> "+998901234567"; noto'g'ri bo'lsa null
function normalizePhone(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 9) digits = `998${digits}`;
  if (digits.length < 9 || digits.length > 15) return null;
  return `+${digits}`;
}

const cleanText = (value, maxLength) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, maxLength) : '';

const fullNameOf = (tgUser = {}) =>
  [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ').trim();

module.exports = { formatPrice, escapeHtml, formatDate, normalizePhone, cleanText, fullNameOf };
