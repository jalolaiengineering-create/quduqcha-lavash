const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function required(name) {
  const value = (process.env[name] || '').trim();
  if (!value) {
    throw new Error(`.env faylida ${name} ko'rsatilmagan`);
  }
  return value;
}

const str = (name, fallback = '') => (process.env[name] || fallback).trim();

const int = (name, fallback) => {
  const n = Number.parseInt(process.env[name], 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const list = (value) =>
  (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const originOf = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

const env = str('NODE_ENV', 'development');
const isProd = env === 'production';

// ADMIN_ID: bitta yoki vergul bilan bir nechta raqam (guruh ID si manfiy bo'ladi)
const adminIds = list(process.env.ADMIN_ID)
  .filter((id) => /^-?\d+$/.test(id))
  .map(Number);

const webAppUrl = str('WEBAPP_URL').replace(/\/+$/, '');
const providerToken = str('PAYMENT_PROVIDER_TOKEN');

const DELIVERY_METHODS = ['cash', 'card_on_delivery'];
const deliveryMethods = list(str('PAYMENT_METHODS', 'cash')).filter((m) => DELIVERY_METHODS.includes(m));
const paymentMethods = [
  ...(deliveryMethods.length ? deliveryMethods : ['cash']),
  ...(providerToken ? ['online'] : []),
];

const corsOrigins = [...new Set([originOf(webAppUrl), ...list(process.env.CORS_ORIGINS).map(originOf)].filter(Boolean))];

module.exports = {
  env,
  isProd,
  port: int('PORT', 4000),
  databaseUrl: required('DATABASE_URL'),

  bot: {
    token: required('BOT_TOKEN'),
    adminIds,
    webhookUrl: str('WEBHOOK_URL').replace(/\/+$/, ''),
    webhookSecret: str('WEBHOOK_SECRET'),
  },

  webApp: {
    url: webAppUrl,
    // Telegram Mini App tugmalari faqat https manzil bilan ishlaydi
    isHttps: webAppUrl.startsWith('https://'),
  },

  cors: { origins: corsOrigins },

  shop: {
    name: str('SHOP_NAME', 'Quduqcha Lavash'),
    deliveryFee: int('DELIVERY_FEE', 0),
    // Mahsulotlar summasiga qo'shiladigan xizmat haqi (foizda). 0 = yo'q
    serviceFeePercent: Math.min(int('SERVICE_FEE_PERCENT', 0), 100),
    minOrderAmount: int('MIN_ORDER_AMOUNT', 0),
    supportUsername: str('SUPPORT_USERNAME').replace(/^@/, '') || null,
    supportPhone: str('SUPPORT_PHONE') || null,
  },

  payment: {
    providerToken,
    currency: str('CURRENCY', 'UZS').toUpperCase(),
    methods: paymentMethods,
  },

  auth: {
    // initData shu muddatdan eski bo'lsa rad etiladi (soniya)
    initDataMaxAgeSec: 24 * 60 * 60,
    allowDevAuth: !isProd && str('ALLOW_DEV_AUTH') === 'true',
  },

  order: {
    maxLines: 30,
    maxQuantity: 50,
    maxPerMinute: 3,
  },
};
