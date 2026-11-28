const express = require('express');
const config = require('../config/default');
const logger = require('../utils/logger');
const startController = require('../controllers/startController');
const cartController = require('../controllers/cartController');
const adminController = require('../controllers/adminController');
const { telegramAuth, adminOnly } = require('../middlewares/auth.middleware');
const { BUTTONS } = require('../utils/keyboards');

// ─────────────── Bot handlerlari ───────────────
function registerBotRoutes(bot) {
  // Kelgan har bir xabarni logga yozish (nosozlikni topish uchun; production'da o'chiq)
  if (!config.isProd) {
    bot.use(async (ctx, next) => {
      const text = ctx.message?.text;
      const kind = text ? JSON.stringify(text.slice(0, 40)) : Object.keys(ctx.update).filter((k) => k !== 'update_id').join(',');
      logger.info(`<- ${ctx.chat?.type || '-'} ${ctx.from?.id || '-'} ${kind}`);
      await next();
    });
  }

  /*
   * TARTIB MUHIM: grammY'da handlerlar ro'yxatdagi tartibda tekshiriladi.
   * bot.chatType('private') o'zi chaqirilgan joyga o'rnatiladi, shuning uchun uning ichidagi
   * "tushunarsiz xabar" (fallback) handleri eng oxirida, alohida qo'shiladi.
   */

  // ID — shaxsiy chatda ham, guruhda ham (admin guruh ID si uchun)
  bot.command(['id', 'myid'], startController.myId);
  // "/" siz yozilsa ham: id, ID, Id, my id, айди
  bot.hears(/^\s*(my\s*)?id\s*$|^\s*айди\s*$/i, startController.myId);

  // Telegram Payments (Click / Payme) — to'lov xabari fallback'ga tushib qolmasin
  bot.on('pre_checkout_query', cartController.preCheckout);
  bot.on('message:successful_payment', cartController.successfulPayment);

  // Admin: buyurtma holatini o'zgartirish
  bot.callbackQuery(/^order:(\d+):([a-z_]+)$/, cartController.handleStatusCallback);

  const privateChat = bot.chatType('private');
  privateChat.command('start', startController.start);
  privateChat.command('help', startController.help);
  privateChat.command('orders', startController.myOrders);
  privateChat.command('admin', startController.admin);
  privateChat.hears(BUTTONS.orders, startController.myOrders);
  privateChat.hears(BUTTONS.contact, startController.support);
  privateChat.on('message:contact', startController.contact);

  // Eng oxirida: yuqoridagilarga tushmagan shaxsiy xabarlar
  bot.chatType('private').on('message', startController.fallback);
}

// ─────────────── Mini App uchun HTTP API (/api/...) ───────────────
function createApiRouter() {
  const router = express.Router();

  router.get('/health', (req, res) => res.json({ ok: true }));

  // Ochiq: menyu, storislar, rasmlar va do'kon sozlamalari
  router.get('/config', cartController.getConfig);
  router.get('/products', cartController.getMenu);
  router.get('/stories', cartController.getStories);
  router.get('/images/:id', adminController.getImage);

  // Telegram initData bilan himoyalangan
  router.get('/me', telegramAuth, cartController.getMe);
  router.put('/me', telegramAuth, cartController.updateMe);
  router.get('/orders', telegramAuth, cartController.listMyOrders);
  router.post('/order', telegramAuth, cartController.createOrder);

  // Admin panel: faqat ADMIN_ID dagi foydalanuvchilar
  const admin = [telegramAuth, adminOnly];
  router.get('/admin/products', ...admin, adminController.listProducts);
  router.post('/admin/products', ...admin, adminController.createProduct);
  router.put('/admin/products/:id', ...admin, adminController.updateProduct);
  router.post('/admin/images', ...admin, adminController.uploadImage);
  router.get('/admin/stories', ...admin, adminController.listStories);
  router.post('/admin/stories', ...admin, adminController.createStory);
  router.delete('/admin/stories/:id', ...admin, adminController.deleteStory);

  return router;
}

module.exports = { registerBotRoutes, createApiRouter };
