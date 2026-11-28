const { query } = require('../database/connection');

// Kategoriyalar va mahsulotlar (menyu) sxemasi
async function createTables() {
  await query(`
    CREATE TABLE IF NOT EXISTS categories (
      id         SERIAL PRIMARY KEY,
      slug       TEXT UNIQUE NOT NULL,
      name       TEXT NOT NULL,
      emoji      TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `);

  // variants: [{ "id": "30", "name": "30 sm", "price": 79000, "default": true }]
  // price: standart o'lcham narxi (variant bo'lmasa — mahsulot narxi)
  // old_price: faqat haqiqiy avvalgi narx bo'lsa to'ldiriladi
  await query(`
    CREATE TABLE IF NOT EXISTS products (
      id             SERIAL PRIMARY KEY,
      slug           TEXT UNIQUE NOT NULL,
      category       TEXT NOT NULL REFERENCES categories(slug) ON UPDATE CASCADE,
      name           TEXT NOT NULL,
      description    TEXT NOT NULL DEFAULT '',
      image_url      TEXT,
      price          INTEGER NOT NULL CHECK (price >= 0),
      old_price      INTEGER CHECK (old_price IS NULL OR old_price >= 0),
      variants       JSONB NOT NULL DEFAULT '[]'::jsonb,
      ingredients    JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_recommended BOOLEAN NOT NULL DEFAULT false,
      is_bump        BOOLEAN NOT NULL DEFAULT false,
      is_active      BOOLEAN NOT NULL DEFAULT true,
      sort_order     INTEGER NOT NULL DEFAULT 0,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  // "Qanday tayyorlanadi" matni (keyinroq qo'shilgan ustun — mavjud bazaga ham qo'shiladi)
  await query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS preparation TEXT NOT NULL DEFAULT ''`);
}

async function count() {
  const { rows } = await query('SELECT count(*)::int AS n FROM products');
  return rows[0].n;
}

async function listCategories() {
  const { rows } = await query('SELECT slug, name, emoji FROM categories ORDER BY sort_order, id');
  return rows;
}

async function listActive() {
  const { rows } = await query('SELECT * FROM products WHERE is_active ORDER BY sort_order, id');
  return rows;
}

// ─────────────── Admin panel ───────────────

async function listAll() {
  const { rows } = await query('SELECT * FROM products ORDER BY sort_order, id');
  return rows;
}

async function findById(id) {
  const { rows } = await query('SELECT * FROM products WHERE id = $1', [id]);
  return rows[0] || null;
}

async function categoryExists(slug) {
  const { rows } = await query('SELECT 1 FROM categories WHERE slug = $1', [slug]);
  return rows.length > 0;
}

// "Tovuqli lavash" -> "tovuqli-lavash"; band bo'lsa "-2", "-3" ...
async function uniqueSlug(base) {
  const root = base || 'taom';
  const { rows } = await query('SELECT slug FROM products WHERE slug = $1 OR slug LIKE $2', [root, `${root}-%`]);
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

// Yangi taom kategoriyasining oxiriga qo'shiladi
async function create(p) {
  const { rows } = await query(
    `INSERT INTO products
       (slug, category, name, description, image_url, price, variants, ingredients, preparation,
        is_recommended, is_active, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
             (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM products WHERE category = $2))
     RETURNING *`,
    [
      p.slug,
      p.category,
      p.name,
      p.description,
      p.imageUrl,
      p.price,
      JSON.stringify(p.variants),
      JSON.stringify(p.ingredients),
      p.preparation,
      p.isRecommended,
      p.isActive,
    ]
  );
  return rows[0];
}

const UPDATABLE = {
  category: 'category',
  name: 'name',
  description: 'description',
  imageUrl: 'image_url',
  price: 'price',
  variants: 'variants',
  ingredients: 'ingredients',
  preparation: 'preparation',
  isRecommended: 'is_recommended',
  isActive: 'is_active',
};

// Faqat berilgan maydonlar yangilanadi
async function update(id, patch) {
  const sets = [];
  const values = [];
  for (const [key, column] of Object.entries(UPDATABLE)) {
    if (patch[key] === undefined) continue;
    const value = key === 'variants' || key === 'ingredients' ? JSON.stringify(patch[key]) : patch[key];
    values.push(value);
    sets.push(`${column} = $${values.length}`);
  }
  if (!sets.length) return findById(id);
  values.push(id);
  const { rows } = await query(`UPDATE products SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING *`, values);
  return rows[0] || null;
}

async function findActiveByIds(ids) {
  if (!ids.length) return [];
  const { rows } = await query('SELECT * FROM products WHERE is_active AND id = ANY($1::int[])', [ids]);
  return rows;
}

// Savatchadagi "Order bump" taklifi uchun mahsulot
async function findBump() {
  const { rows } = await query('SELECT * FROM products WHERE is_active AND is_bump ORDER BY sort_order, id LIMIT 1');
  return rows[0] || null;
}

const variantsOf = (product) => (Array.isArray(product.variants) ? product.variants : []);

function defaultVariant(product) {
  const variants = variantsOf(product);
  return variants.find((v) => v.default) || variants[0] || null;
}

// Narx faqat bazadagi qiymatdan olinadi. Variant topilmasa null.
function resolvePrice(product, variantId) {
  const variants = variantsOf(product);
  if (!variants.length) {
    return variantId ? null : { variant: null, price: product.price };
  }
  const variant = variantId ? variants.find((v) => String(v.id) === String(variantId)) : defaultVariant(product);
  return variant ? { variant, price: Number(variant.price) } : null;
}

const toPublic = (p) => ({
  id: p.id,
  name: p.name,
  description: p.description,
  category: p.category,
  imageUrl: p.image_url,
  price: p.price,
  oldPrice: p.old_price,
  variants: variantsOf(p).map((v) => ({
    id: String(v.id),
    name: v.name,
    price: Number(v.price),
    oldPrice: v.old_price ?? null,
    isDefault: Boolean(v.default),
  })),
  ingredients: Array.isArray(p.ingredients) ? p.ingredients : [],
  preparation: p.preparation || '',
  isRecommended: p.is_recommended,
});

// Admin panel uchun: yashirin taomlar va xizmat maydonlari ham
const toAdmin = (p) => ({
  ...toPublic(p),
  slug: p.slug,
  isActive: p.is_active,
  isBump: p.is_bump,
});

module.exports = {
  createTables,
  count,
  listCategories,
  listActive,
  listAll,
  findById,
  categoryExists,
  uniqueSlug,
  create,
  update,
  toAdmin,
  findActiveByIds,
  findBump,
  defaultVariant,
  resolvePrice,
  toPublic,
};
