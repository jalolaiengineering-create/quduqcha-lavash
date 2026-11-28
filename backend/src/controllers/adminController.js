const Product = require('../models/Product');
const Story = require('../models/Story');
const Image = require('../models/Image');
const HttpError = require('../utils/httpError');
const logger = require('../utils/logger');
const { cleanText } = require('../utils/format');
const { invalidateMenuCache } = require('./cartController');

/*
 * Admin panel (Mini App ichida). Barcha marshrutlar telegramAuth + adminOnly bilan himoyalangan:
 * faqat .env dagi ADMIN_ID ro'yxatidagi Telegram foydalanuvchilari kira oladi.
 * Har bir qiymat shu yerda tekshiriladi — frontendga ishonilmaydi.
 */

const MAX_PRICE = 10_000_000;
const MAX_VARIANTS = 8;
const MAX_INGREDIENTS = 20;
const STORY_COLORS = ['#138D73', '#0D6E5A', '#C62828', '#E3A512', '#6D28D9', '#0E7490', '#1F2937'];

// Rasm: telefonda kichraytirilgan WebP/JPEG/PNG. Katta nusxa 1,5 MB, kichigi 0,6 MB gacha
const IMAGE_LIMITS = { full: 1_500_000, sm: 600_000 };
const IMAGE_SIGNATURES = [
  { mime: 'image/webp', test: (b) => b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
  { mime: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/png', test: (b) => b.toString('hex', 0, 8) === '89504e470d0a1a0a' },
];

// ─────────────── Yordamchilar ───────────────

const CYRILLIC = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l',
  м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh',
  щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
};

/** "Tovuqli Lavash" -> "tovuqli-lavash", "Шаурма" -> "shaurma" */
function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[а-яёўқғҳ]/g, (ch) => CYRILLIC[ch] ?? '')
    .replace(/[‘’ʻʼ'`´]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

/** Ko'p qatorli matn: qatorlar saqlanadi, ortiqcha bo'shliqlar olib tashlanadi */
function cleanMultiline(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

/** "35 000", "35.000", 35000 -> 35000 */
function parsePrice(value, label) {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').replace(/[\s.,']/g, ''));
  if (!Number.isInteger(n) || n < 1 || n > MAX_PRICE) {
    throw new HttpError(400, `${label}: narxni to'g'ri kiriting (1 dan ${MAX_PRICE.toLocaleString('ru-RU')} gacha)`);
  }
  return n;
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Topilmadi');
  return id;
}

// Faqat o'zimizdagi rasmlar: admin yuklagani yoki ilovadagi tayyor rasm
function parseImageUrl(value) {
  if (value === null || value === '') return null;
  if (typeof value === 'string' && (Image.idFromUrl(value) || /^\/images\/[a-z0-9/_-]+\.(webp|png|jpe?g)$/.test(value))) {
    return value;
  }
  throw new HttpError(400, "Rasm noto'g'ri. Qaytadan yuklang");
}

/**
 * O'lchamlar: [{ id?, name, price, isDefault? }]. Mavjud o'lchamning id si saqlanadi —
 * mijozlar savatchasidagi taomlar narxi yangilanganda ham ishlayveradi.
 */
function parseVariants(raw) {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) throw new HttpError(400, "O'lchamlar noto'g'ri");
  if (raw.length > MAX_VARIANTS) throw new HttpError(400, `Ko'pi bilan ${MAX_VARIANTS} ta o'lcham`);

  const usedIds = new Set();
  const usedNames = new Set();
  const variants = raw.map((item, index) => {
    const name = cleanText(item?.name, 30);
    if (!name) throw new HttpError(400, `${index + 1}-o'lcham nomini yozing`);
    const key = name.toLowerCase();
    if (usedNames.has(key)) throw new HttpError(400, `"${name}" o'lchami ikki marta yozilgan`);
    usedNames.add(key);

    let id = typeof item?.id === 'string' && /^[a-z0-9_-]{1,24}$/i.test(item.id) ? item.id : slugify(name) || `v${index + 1}`;
    while (usedIds.has(id)) id = `${id}-${index + 1}`;
    usedIds.add(id);

    return { id, name, price: parsePrice(item?.price, name), default: Boolean(item?.isDefault) };
  });

  // Aynan bitta standart o'lcham (belgilanmagan bo'lsa — birinchisi)
  const defaultIndex = Math.max(0, variants.findIndex((v) => v.default));
  variants.forEach((v, i) => {
    v.default = i === defaultIndex;
  });
  return variants;
}

function parseIngredients(raw) {
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
  const seen = new Set();
  return list
    .map((item) => cleanText(item, 40))
    .filter((item) => item && !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase()))
    .slice(0, MAX_INGREDIENTS);
}

/** Taom formasidan kelgan ma'lumotni tekshiradi. partial=true — faqat yuborilgan maydonlar */
async function parseProductInput(body, { partial }) {
  const data = body && typeof body === 'object' ? body : {};
  const out = {};

  if (!partial || data.name !== undefined) {
    out.name = cleanText(data.name, 80);
    if (out.name.length < 2) throw new HttpError(400, 'Taom nomini yozing');
  }
  if (!partial || data.category !== undefined) {
    out.category = cleanText(data.category, 40);
    if (!(await Product.categoryExists(out.category))) throw new HttpError(400, 'Kategoriyani tanlang');
  }
  if (data.variants !== undefined) out.variants = parseVariants(data.variants);
  if (out.variants?.length) {
    // Narx — standart o'lcham narxi (kartada va savatchada shu ishlatiladi)
    out.price = out.variants.find((v) => v.default).price;
  } else if (!partial || data.price !== undefined || data.variants !== undefined) {
    out.price = parsePrice(data.price, 'Narx');
    if (!partial && !out.variants) out.variants = [];
  }
  if (!partial || data.description !== undefined) out.description = cleanText(data.description, 500);
  if (!partial || data.ingredients !== undefined) out.ingredients = parseIngredients(data.ingredients);
  if (!partial || data.preparation !== undefined) out.preparation = cleanMultiline(data.preparation, 1500);
  if (!partial || data.imageUrl !== undefined) out.imageUrl = parseImageUrl(data.imageUrl ?? null);
  if (!partial || data.isRecommended !== undefined) out.isRecommended = Boolean(data.isRecommended);
  if (!partial || data.isActive !== undefined) out.isActive = data.isActive === undefined ? true : Boolean(data.isActive);
  return out;
}

const adminName = (req) => `${req.tgUser.first_name || ''} (${req.tgUser.id})`.trim();

// ─────────────── Taomlar ───────────────

async function listProducts(req, res) {
  const [categories, products] = await Promise.all([Product.listCategories(), Product.listAll()]);
  res.json({ categories, products: products.map(Product.toAdmin) });
}

async function createProduct(req, res) {
  const input = await parseProductInput(req.body, { partial: false });
  input.slug = await Product.uniqueSlug(slugify(input.name));
  const product = await Product.create(input);
  invalidateMenuCache();
  logger.info(`Admin ${adminName(req)}: yangi taom #${product.id} "${product.name}"`);
  res.status(201).json({ product: Product.toAdmin(product) });
}

async function updateProduct(req, res) {
  const id = parseId(req.params.id);
  const existing = await Product.findById(id);
  if (!existing) throw new HttpError(404, 'Taom topilmadi');

  const patch = await parseProductInput(req.body, { partial: true });
  const hasVariants = Array.isArray(existing.variants) && existing.variants.length > 0;
  if (hasVariants && patch.variants === undefined && patch.price !== undefined) {
    throw new HttpError(400, "Bu taomning o'lchamlari bor: narxni o'lchamlar bo'yicha o'zgartiring");
  }
  const product = await Product.update(id, patch);
  invalidateMenuCache();
  if (patch.price !== undefined && patch.price !== existing.price) {
    logger.info(`Admin ${adminName(req)}: #${id} "${product.name}" narxi ${existing.price} -> ${product.price}`);
  }
  res.json({ product: Product.toAdmin(product) });
}

// ─────────────── Rasmlar ───────────────

function decodeImage(base64, limit) {
  if (typeof base64 !== 'string' || !base64) return null;
  const clean = base64.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(clean, 'base64');
  if (!buffer.length) return null;
  if (buffer.length > limit) throw new HttpError(413, 'Rasm juda katta. Boshqa rasm tanlang');
  const kind = IMAGE_SIGNATURES.find((s) => s.test(buffer));
  if (!kind) throw new HttpError(400, 'Faqat rasm yuklash mumkin (JPG, PNG yoki WebP)');
  return { buffer, mime: kind.mime };
}

async function uploadImage(req, res) {
  const full = decodeImage(req.body?.full, IMAGE_LIMITS.full);
  if (!full) throw new HttpError(400, 'Rasm tanlanmagan');
  const sm = decodeImage(req.body?.sm, IMAGE_LIMITS.sm);
  const id = await Image.create({ mime: full.mime, data: full.buffer, dataSm: sm?.buffer });
  res.status(201).json({ id, url: Image.urlOf(id) });
}

// Ochiq: Mini App'da rasm ko'rsatish. Rasm o'zgarmaydi (yangisi — yangi id), uzoq keshlanadi
async function getImage(req, res) {
  const id = parseId(req.params.id);
  const image = await Image.find(id, req.query.size === 'sm');
  if (!image) throw new HttpError(404, 'Rasm topilmadi');
  res.set('Content-Type', image.mime);
  res.set('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  res.send(image.body);
}

// ─────────────── Storislar ───────────────

async function listStories(req, res) {
  const stories = await Story.listAll();
  res.json({ stories: stories.map(Story.toPublic) });
}

async function createStory(req, res) {
  const data = req.body && typeof req.body === 'object' ? req.body : {};
  const title = cleanText(data.title, 40);
  if (!title) throw new HttpError(400, 'Storis sarlavhasini yozing');
  const text = cleanMultiline(data.text, 300);
  const imageUrl = parseImageUrl(data.imageUrl ?? null);
  if (!imageUrl) throw new HttpError(400, 'Storis uchun rasm yuklang');
  const color = STORY_COLORS.includes(data.color) ? data.color : STORY_COLORS[0];

  const story = await Story.create({
    title,
    imageUrl,
    color,
    slides: [{ title, text }],
    isActive: data.isActive === undefined ? true : Boolean(data.isActive),
  });
  invalidateMenuCache();
  logger.info(`Admin ${adminName(req)}: yangi storis #${story.id} "${title}"`);
  res.status(201).json({ story: Story.toPublic(story) });
}

async function deleteStory(req, res) {
  const id = parseId(req.params.id);
  const story = await Story.remove(id);
  if (!story) throw new HttpError(404, 'Storis topilmadi');
  await Image.removeIfUnused(Image.idFromUrl(story.image_url));
  invalidateMenuCache();
  logger.info(`Admin ${adminName(req)}: storis #${id} o'chirildi`);
  res.json({ ok: true });
}

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  uploadImage,
  getImage,
  listStories,
  createStory,
  deleteStory,
  STORY_COLORS,
  slugify,
};
