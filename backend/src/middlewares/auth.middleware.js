const crypto = require('crypto');
const config = require('../config/default');
const User = require('../models/User');
const HttpError = require('../utils/httpError');

/**
 * Telegram Mini App initData ni bot tokeni bilan HMAC-SHA256 orqali tekshiradi.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 * Muvaffaqiyatli bo'lsa Telegram foydalanuvchisini qaytaradi, aks holda xato tashlaydi.
 */
function validateInitData(initData, botToken, maxAgeSec) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) throw new Error('hash topilmadi');
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest();
  if (!crypto.timingSafeEqual(expected, Buffer.from(hash, 'hex'))) {
    throw new Error("imzo noto'g'ri");
  }

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > maxAgeSec) {
    throw new Error('initData eskirgan');
  }

  const user = JSON.parse(params.get('user') || 'null');
  if (!user || !Number.isInteger(user.id)) throw new Error('user maydoni yo\'q');
  return user;
}

// Lokal sinov uchun soxta foydalanuvchi (faqat ALLOW_DEV_AUTH=true va production emas)
const DEV_USER = { id: 1, first_name: 'Dev', last_name: 'Tester', username: 'dev_tester', language_code: 'uz' };

// Header: "Authorization: tma <initData>"
async function telegramAuth(req, res, next) {
  try {
    const header = req.get('authorization') || '';
    const [scheme, ...rest] = header.split(' ');
    const initData = rest.join(' ');
    if (scheme !== 'tma' || !initData) {
      throw new HttpError(401, 'Ilovani Telegram ichida oching');
    }

    let tgUser;
    if (initData === 'dev' && config.auth.allowDevAuth) {
      tgUser = DEV_USER;
    } else {
      try {
        tgUser = validateInitData(initData, config.bot.token, config.auth.initDataMaxAgeSec);
      } catch {
        throw new HttpError(401, 'Sessiya tasdiqlanmadi. Ilovani qayta oching');
      }
    }

    req.tgUser = tgUser;
    req.user = await User.upsertFromTelegram(tgUser);
    next();
  } catch (err) {
    next(err);
  }
}

/** telegramAuth dan keyin: faqat ADMIN_ID ro'yxatidagi foydalanuvchilar o'tadi */
function adminOnly(req, res, next) {
  if (req.tgUser && config.bot.adminIds.includes(req.tgUser.id)) return next();
  next(new HttpError(403, "Bu bo'lim faqat admin uchun"));
}

module.exports = { telegramAuth, adminOnly, validateInitData };
