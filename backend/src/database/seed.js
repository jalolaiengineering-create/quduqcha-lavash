const { query } = require('./connection');
const Product = require('../models/Product');
const logger = require('../utils/logger');
const MENU_DETAILS = require('./menuDetails');

// ─────────────────────────────────────────────────────────────────────────────
// QUDUQCHA LAVASH menyusi (bosma menyu: "Old tomon" va "Orqa tomon", 2027).
// Bu fayl faqat products jadvali bo'sh bo'lganda bir marta ishlaydi.
// Keyingi o'zgarishlarni (narx, yangi taom, rasm) bazada tahrirlang.
// Rasmlar: frontend/public/images/menu/<slug>.webp
//
// TASDIQLASH KERAK (bosma menyuda yozilmagan, taxminiy nomlangan):
//  - Pitsa o'lchamlari: "O'rta" / "Katta"
//  - Tovuqli lavash: "Mini" / "Oddiy" / "Big"
//  - Qiyma va Tovuq kuska: "Oddiy" / "Katta" six
// ─────────────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { slug: 'pizza', name: 'Pitsalar', emoji: '🍕' },
  { slug: 'pide', name: 'Pide', emoji: '🥙' },
  { slug: 'lavash', name: 'Lavash', emoji: '🌯' },
  { slug: 'burger', name: 'Burgerlar', emoji: '🍔' },
  { slug: 'hotdog', name: 'Hot-dog', emoji: '🌭' },
  { slug: 'fastfood', name: 'KFC va fri', emoji: '🍗' },
  { slug: 'soup', name: "Sho'rvalar", emoji: '🍲' },
  { slug: 'main', name: 'Taomlar', emoji: '🍛' },
  { slug: 'kebab', name: 'Kuskalar', emoji: '🍢' },
  { slug: 'salad', name: 'Salatlar', emoji: '🥗' },
  { slug: 'tea', name: 'Choylar', emoji: '🍵' },
  { slug: 'mojito', name: 'Moxito', emoji: '🍹' },
];

const v = (id, name, price, isDefault = false) => ({ id, name, price, ...(isDefault ? { default: true } : {}) });
const pizza = (medium, large) => [v('orta', "O'rta", medium, true), v('katta', 'Katta', large)];
const mojitoSizes = () => [v('05', '0,5 L', 15000, true), v('07', '0,7 L', 20000), v('1', '1 L', 25000)];

// [slug, kategoriya, nomi, narx yoki variantlar, qo'shimcha]
const ITEMS = [
  // Pitsalar
  ['assorti-pizza', 'pizza', 'Assorti Pizza', pizza(100000, 130000)],
  ['goshtli-pizza', 'pizza', 'Go‘shtli Pizza', pizza(100000, 130000)],
  ['tushonka-pizza', 'pizza', 'Tushonka Pizza', pizza(110000, 130000)],
  ['tovuqli-pizza', 'pizza', 'Tovuqli Pizza', pizza(90000, 120000)],
  ['pepperoni-pizza', 'pizza', 'Pepperoni Pizza', pizza(75000, 85000)],
  ['kombi-pizza', 'pizza', 'Kombi Pizza', pizza(80000, 100000)],
  ['maxsus-pizza', 'pizza', 'Maxsus Pizza', pizza(120000, 140000)],
  ['qazili-pizza', 'pizza', 'Qazili Pizza', pizza(100000, 130000)],

  // Pide
  ['goshtli-pide', 'pide', 'Go‘shtli pide', 45000],
  ['sirli-pide', 'pide', 'Sirli pide', 40000],
  ['xachapuri', 'pide', 'Xachapuri', 35000],

  // Lavash va kabob
  ['mini-lavash', 'lavash', 'Mini lavash', 30000],
  ['lavash', 'lavash', 'Lavash', 35000],
  ['big-lavash', 'lavash', 'Big lavash', 41000],
  ['sirli-lavash', 'lavash', 'Sirli lavash', 43000],
  ['tandir-lavash', 'lavash', 'Tandir lavash', 41000],
  ['boritto-lavash', 'lavash', 'Boritto lavash', 49000],
  ['tovuqli-lavash', 'lavash', 'Tovuqli lavash', [v('mini', 'Mini', 28000), v('oddiy', 'Oddiy', 31000, true), v('big', 'Big', 37000)]],
  ['non-burger', 'lavash', 'Non burger', 33000],
  ['big-non-burger', 'lavash', 'Big non burger', 43000],
  ['turk-kabob', 'lavash', 'Turk kabob', 40000],

  // Burgerlar
  ['gamburger', 'burger', 'Gamburger', 35000],
  ['chizburger', 'burger', 'Chizburger', 38000],
  ['dabl-burger', 'burger', 'Dabl burger', 40000],
  ['chiz-dablburger', 'burger', 'Chiz Dablburger', 45000],

  // Hot-dog
  ['hot-dog', 'hotdog', 'Hot-dog', 20000],
  ['korolevskiy', 'hotdog', 'Korolevskiy', 23000],
  ['talaba-hot-dog', 'hotdog', 'Talaba Hot Dog', 33000],
  ['sirniy-hot-dog', 'hotdog', 'Sirniy Hot Dog', 38000],
  ['mesnoy-sir', 'hotdog', 'Mesnoy sir', 48000],
  ['legenda-dog', 'hotdog', 'Legenda', 28000],
  ['assorti-dog', 'hotdog', 'Assorti', 33000],
  ['byd-dog', 'hotdog', 'BYD DOG', 35000],
  ['k5-dog', 'hotdog', 'K5 Dog', 35000],
  ['gentra-dog', 'hotdog', 'Gentra', 38000],
  ['jetour-dog', 'hotdog', 'Jetour', 38000],
  ['lamborghini-dog', 'hotdog', 'Lamborghini', 43000],

  // KFC va fri
  ['kfc', 'fastfood', 'KFC', [v('05kg', '0,5 kg', 45000, true), v('1kg', '1 kg', 90000)]],
  ['kartoshka-fri', 'fastfood', 'Kartoshka fri', 15000, { bump: true }],

  // Sho'rvalar
  ['shorva', 'soup', 'Sho‘rva', 38000],
  ['teftel-shorva', 'soup', 'Teftel sho‘rva', 38000],
  ['pelmen', 'soup', 'Pelmen', 35000],
  ['xarcho', 'soup', 'Xarcho', 35000],
  ['lagmon', 'soup', 'Lag‘mon', 35000],

  // Taomlar
  ['bishteks', 'main', 'Bishteks', 35000],
  ['qovurma-lagmon', 'main', 'Qovurma lag‘mon', 35000],
  ['porsiviy-osh', 'main', 'Porsiviy osh', 35000],
  ['somsa-katta', 'main', 'Somsa katta', 42000],
  ['somsa-kichkina', 'main', 'Somsa kichkina', 32000],
  ['katlet', 'main', 'Katlet', 40000],
  ['jiz-pors', 'main', 'Jiz (porsiya)', 78000],
  ['kilogramlik-jiz', 'main', 'Kilogramlik jiz', [v('05kg', '0,5 kg', 125000), v('1kg', '1 kg', 230000, true)]],
  ['tushonka', 'main', 'Tushonka', [v('porsiya', 'Porsiya', 78000, true), v('05kg', '0,5 kg', 125000), v('1kg', '1 kg', 230000)]],
  ['tabaka', 'main', 'Tabaka', [v('yarim', 'Yarim (0,5 ta)', 45000, true), v('butun', 'Butun (1 ta)', 80000)]],
  ['baliq', 'main', 'Baliq', 120000],

  // Kuskalar (shashlik)
  ['mol-kuska', 'kebab', 'Mol kuska', 48000],
  ['qoy-kuska', 'kebab', 'Qo‘y kuska', 48000],
  ['qiyma', 'kebab', 'Qiyma', [v('oddiy', 'Oddiy', 25000, true), v('katta', 'Katta', 35000), v('1kg', '1 kg', 180000)]],
  ['tovuq-kuska', 'kebab', 'Tovuq kuska', [v('oddiy', 'Oddiy', 22000, true), v('katta', 'Katta', 32000), v('1kg', '1 kg', 80000)]],
  ['tovuq-qanot', 'kebab', 'Tovuq qanot', 23000],
  ['tovuq-qiyma', 'kebab', 'Tovuq qiyma', [v('1six', '1 six', 12000, true), v('1kg', '1 kg', 80000)]],
  ['jigar', 'kebab', 'Jigar', 23000],

  // Salatlar
  ['nejniy', 'salad', 'Nejniy', 35000],
  ['oliviya', 'salad', 'Oliviya', 37000],
  ['sezar', 'salad', 'Sezar', 35000],
  ['mujskoy-kapriz', 'salad', 'Mujskoy kapriz', 43000],
  ['smak', 'salad', 'Smak', 37000],
  ['yaponskiy', 'salad', 'Yaponskiy', 35000],
  ['orzu', 'salad', 'Orzu', 41000],
  ['grecheskiy', 'salad', 'Grecheskiy', 35000],
  ['qush-uyasi', 'salad', 'Qush uyasi', 37000],
  ['gribi', 'salad', 'Gribi', 35000],
  ['afsona', 'salad', 'Afsona', 43000],
  ['marokko', 'salad', 'Marokko', 50000],
  ['quduqcha-salat', 'salad', 'Quduqcha', 40000],
  ['myasnoy-assorti', 'salad', 'Myasnoy assorti', 90000],

  // Choylar
  ['choy-assorti', 'tea', 'Assorti choy', 25000],
  ['choy-behili', 'tea', 'Behili choy', 25000],
  ['choy-kivili', 'tea', 'Kivili choy', 25000],
  ['choy-qulupnayli', 'tea', 'Qulupnayli choy', 25000],
  ['choy-malinali', 'tea', 'Malinali choy', 25000],
  ['choy-ananasli', 'tea', 'Ananasli choy', 25000],

  // Moxito
  ['moxito-mango', 'mojito', 'Moxito Mango-marakuya', mojitoSizes()],
  ['moxito-kivi', 'mojito', 'Moxito Kivi', mojitoSizes()],
  ['moxito-apelsin', 'mojito', 'Moxito Apelsin', mojitoSizes()],
  ['moxito-gilos', 'mojito', 'Moxito Gilos', mojitoSizes()],
  ['moxito-tarxun', 'mojito', 'Moxito Tarxun-bazilik', mojitoSizes()],
  ['moxito-blueberry', 'mojito', 'Moxito Blue Berry', mojitoSizes()],
  ['moxito-klassik', 'mojito', 'Moxito Klassik', mojitoSizes()],
  ['moxito-qulupnay', 'mojito', 'Moxito Qulupnay', mojitoSizes()],
];

async function seedMenu() {
  for (const [index, c] of CATEGORIES.entries()) {
    await query(
      `INSERT INTO categories (slug, name, emoji, sort_order) VALUES ($1, $2, $3, $4)
       ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.name, c.emoji, index]
    );
  }

  if ((await Product.count()) > 0) return;

  for (const [index, [slug, category, name, priceOrVariants, extra = {}]] of ITEMS.entries()) {
    const variants = Array.isArray(priceOrVariants) ? priceOrVariants : [];
    const basePrice = variants.length
      ? (variants.find((x) => x.default) || variants[0]).price
      : priceOrVariants;
    const detail = MENU_DETAILS[slug] || { description: '', ingredients: [], preparation: '' };
    await query(
      `INSERT INTO products
         (slug, category, name, description, image_url, price, variants, ingredients, preparation, is_recommended, is_bump, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false, $10, $11)
       ON CONFLICT (slug) DO NOTHING`,
      [
        slug,
        category,
        name,
        detail.description,
        `/images/menu/${slug}.webp`,
        basePrice,
        JSON.stringify(variants),
        JSON.stringify(detail.ingredients),
        detail.preparation,
        Boolean(extra.bump),
        index,
      ]
    );
  }
  logger.info(`Menyu bazaga yozildi (${ITEMS.length} ta taom)`);
}

// Boshlang'ich storislar (faqat stories jadvali birinchi marta yaratilganda yoziladi).
// Keyin admin Mini App'dagi panel orqali qo'shadi / o'chiradi.
const STORIES = [
  {
    title: 'Yangi yil',
    imageUrl: '/images/brand/badge-sm.webp',
    color: '#C62828',
    slides: [
      {
        title: 'Yangi yil muborak! 2027',
        text: 'Bayram dasturxoningiz uchun pitsa, kuskalar va salatlar — Quduqcha Lavash’dan.',
      },
    ],
  },
  {
    title: 'Dostavka',
    imageUrl: '/images/brand/truck.png',
    coverFit: 'contain',
    color: '#138D73',
    slides: [
      { title: "Shahar bo'ylab — bepul", text: 'Buyurtmangizni shahar bo‘ylab bepul yetkazib beramiz.' },
      { title: 'Savol bormi?', text: 'Qo‘ng‘iroq qiling: +998 (91) 944-01-11' },
    ],
  },
  {
    title: 'Qanday?',
    imageUrl: '/images/menu/lavash.webp',
    color: '#0D6E5A',
    slides: [
      { title: '1. Tanlang', text: "Menyudan taom va o'lchamni tanlang" },
      { title: '2. Manzil', text: 'Telefon va manzilni kiriting' },
      { title: '3. Kuting', text: 'Buyurtma holati haqida botda xabar beramiz' },
    ],
  },
];

async function seedStories() {
  const Story = require('../models/Story');
  // Ro'yxatdagi birinchisi eng oldinda ko'rinishi uchun teskari tartibda yoziladi
  for (const story of [...STORIES].reverse()) {
    await Story.create(story);
  }
  logger.info(`Storislar bazaga yozildi (${STORIES.length} ta)`);
}

module.exports = { seedMenu, seedStories, CATEGORIES, ITEMS };
