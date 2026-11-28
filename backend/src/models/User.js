const { query } = require('../database/connection');
const { fullNameOf } = require('../utils/format');

// Foydalanuvchi sxemasi: telegram_id, full_name, phone, address
async function createTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      telegram_id   BIGINT UNIQUE NOT NULL,
      full_name     TEXT NOT NULL DEFAULT '',
      username      TEXT,
      phone         TEXT,
      address       TEXT,
      language_code TEXT,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

async function findByTelegramId(telegramId) {
  const { rows } = await query('SELECT * FROM users WHERE telegram_id = $1', [telegramId]);
  return rows[0] || null;
}

// Telegram ma'lumoti bo'yicha topadi yoki yaratadi; ism/username o'zgargan bo'lsa yangilaydi
async function upsertFromTelegram(tgUser) {
  const fullName = fullNameOf(tgUser);
  const username = tgUser.username || null;

  const existing = await findByTelegramId(tgUser.id);
  if (existing && existing.full_name === fullName && existing.username === username) {
    return existing;
  }

  const { rows } = await query(
    `INSERT INTO users (telegram_id, full_name, username, language_code)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (telegram_id) DO UPDATE
       SET full_name = EXCLUDED.full_name,
           username = EXCLUDED.username,
           language_code = COALESCE(EXCLUDED.language_code, users.language_code),
           updated_at = now()
     RETURNING *`,
    [tgUser.id, fullName, username, tgUser.language_code || null]
  );
  return rows[0];
}

// Faqat berilgan maydonlarni yangilaydi (undefined/null bo'lsa eski qiymat qoladi)
async function updateContact(telegramId, { phone, address } = {}) {
  const { rows } = await query(
    `UPDATE users
        SET phone = COALESCE($2, phone),
            address = COALESCE($3, address),
            updated_at = now()
      WHERE telegram_id = $1
      RETURNING *`,
    [telegramId, phone || null, address || null]
  );
  return rows[0] || null;
}

const toPublic = (user) => ({
  telegramId: user.telegram_id,
  fullName: user.full_name,
  username: user.username,
  phone: user.phone,
  address: user.address,
});

module.exports = { createTable, findByTelegramId, upsertFromTelegram, updateContact, toPublic };
