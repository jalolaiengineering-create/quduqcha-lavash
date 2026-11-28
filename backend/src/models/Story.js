const { query } = require('../database/connection');

/*
 * Bosh sahifadagi storislar (Instagram uslubida). Admin Mini App'dagi panel orqali
 * qo'shadi va o'chiradi. slides: [{ "title": "...", "text": "..." }]
 */

/** Jadvalni yaratadi. Yangi yaratilgan bo'lsa true (boshlang'ich storislarni yozish uchun) */
async function createTable() {
  const { rows } = await query(`SELECT to_regclass('public.stories') IS NOT NULL AS existed`);
  await query(`
    CREATE TABLE IF NOT EXISTS stories (
      id         SERIAL PRIMARY KEY,
      title      TEXT NOT NULL,
      image_url  TEXT NOT NULL,
      cover_fit  TEXT NOT NULL DEFAULT 'cover',
      color      TEXT NOT NULL DEFAULT '#138D73',
      slides     JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_active  BOOLEAN NOT NULL DEFAULT true,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  return !rows[0].existed;
}

// Yangilari birinchi ko'rinadi
async function listActive() {
  const { rows } = await query('SELECT * FROM stories WHERE is_active ORDER BY sort_order DESC, id DESC');
  return rows;
}

async function listAll() {
  const { rows } = await query('SELECT * FROM stories ORDER BY sort_order DESC, id DESC');
  return rows;
}

async function create({ title, imageUrl, coverFit = 'cover', color, slides, isActive = true }) {
  const { rows } = await query(
    `INSERT INTO stories (title, image_url, cover_fit, color, slides, is_active, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM stories))
     RETURNING *`,
    [title, imageUrl, coverFit, color, JSON.stringify(slides), isActive]
  );
  return rows[0];
}

async function remove(id) {
  const { rows } = await query('DELETE FROM stories WHERE id = $1 RETURNING *', [id]);
  return rows[0] || null;
}

const toPublic = (s) => ({
  id: s.id,
  title: s.title,
  imageUrl: s.image_url,
  coverFit: s.cover_fit === 'contain' ? 'contain' : 'cover',
  color: s.color,
  slides: Array.isArray(s.slides) ? s.slides : [],
  isActive: s.is_active,
});

module.exports = { createTable, listActive, listAll, create, remove, toPublic };
