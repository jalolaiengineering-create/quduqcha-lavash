const { query } = require('../database/connection');

/*
 * Admin yuklagan rasmlar (yangi taom, storis) bazada saqlanadi.
 * Render'ning bepul serverida disk vaqtinchalik — qayta ishga tushganda fayllar o'chadi,
 * baza esa saqlanib qoladi. Rasm telefonda kichraytirib yuboriladi: data (1024 px) va data_sm (512 px).
 */
async function createTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS images (
      id         SERIAL PRIMARY KEY,
      mime       TEXT NOT NULL,
      data       BYTEA NOT NULL,
      data_sm    BYTEA,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

async function create({ mime, data, dataSm }) {
  const { rows } = await query('INSERT INTO images (mime, data, data_sm) VALUES ($1, $2, $3) RETURNING id', [
    mime,
    data,
    dataSm || null,
  ]);
  return rows[0].id;
}

async function find(id, small) {
  const { rows } = await query(
    `SELECT mime, CASE WHEN $2 AND data_sm IS NOT NULL THEN data_sm ELSE data END AS body
       FROM images WHERE id = $1`,
    [id, Boolean(small)]
  );
  return rows[0] || null;
}

const urlOf = (id) => `/api/images/${id}`;

function idFromUrl(url) {
  const match = /^\/api\/images\/(\d+)$/.exec(url || '');
  return match ? Number(match[1]) : null;
}

// Hech qayerda ishlatilmayotgan rasmni o'chirish (storis o'chirilganda)
async function removeIfUnused(id) {
  if (!id) return;
  const url = urlOf(id);
  await query(
    `DELETE FROM images
      WHERE id = $1
        AND NOT EXISTS (SELECT 1 FROM products WHERE image_url = $2)
        AND NOT EXISTS (SELECT 1 FROM stories WHERE image_url = $2)`,
    [id, url]
  );
}

module.exports = { createTable, create, find, urlOf, idFromUrl, removeIfUnused };
