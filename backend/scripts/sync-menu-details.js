/*
 * src/database/menuDetails.js dagi tavsif, tarkib va tayyorlanish matnlarini bazaga yozadi.
 * Ishga tushirish:  npm run menu:details
 * Faqat shu uch maydon yangilanadi (narx, rasm va boshqalar o'zgarmaydi).
 */
const { pool, query } = require('../src/database/connection');
const Product = require('../src/models/Product');
const MENU_DETAILS = require('../src/database/menuDetails');

(async () => {
  await Product.createTables(); // preparation ustuni yo'q bo'lsa qo'shiladi
  let updated = 0;
  const missing = [];
  for (const [slug, detail] of Object.entries(MENU_DETAILS)) {
    const { rowCount } = await query(
      `UPDATE products SET description = $2, ingredients = $3, preparation = $4 WHERE slug = $1`,
      [slug, detail.description, JSON.stringify(detail.ingredients), detail.preparation]
    );
    if (rowCount) updated += 1;
    else missing.push(slug);
  }
  const { rows } = await query(
    `SELECT slug FROM products WHERE preparation = '' OR jsonb_array_length(ingredients) = 0 ORDER BY sort_order`
  );
  console.log(`Yangilandi: ${updated} ta taom`);
  if (missing.length) console.log(`Bazada topilmadi: ${missing.join(', ')}`);
  if (rows.length) console.log(`Matni yo'q taomlar: ${rows.map((r) => r.slug).join(', ')}`);
  console.log("Bot menyuni 1 daqiqa ichida yangilaydi (yoki botni qayta ishga tushiring).");
  await pool.end();
})().catch(async (err) => {
  console.error('Xato:', err.message);
  await pool.end();
  process.exit(1);
});
