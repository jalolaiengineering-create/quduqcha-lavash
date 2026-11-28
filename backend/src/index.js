const express = require('express');
const cors = require('cors');
const { webhookCallback } = require('grammy');

const config = require('./config/default');
const bot = require('./core/bot');
const logger = require('./utils/logger');
const HttpError = require('./utils/httpError');
const { pool, initDatabase } = require('./database/connection');
const { registerBotRoutes, createApiRouter } = require('./routes/bot.routes');
const { setupBotProfile } = require('./controllers/startController');
const { warmMenuCache } = require('./controllers/cartController');

const WEBHOOK_PATH = '/telegram/webhook';
const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const allowed = new Set(config.cors.origins);
  app.use(
    cors({
      origin(origin, callback) {
        // origin yo'q (curl, server-server) yoki ruxsat etilgan manzil
        const ok = !origin || allowed.has(origin) || (!config.isProd && LOCALHOST.test(origin));
        callback(null, ok);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    })
  );

  if (config.bot.webhookUrl) {
    app.use(
      WEBHOOK_PATH,
      express.json(),
      webhookCallback(bot, 'express', { secretToken: config.bot.webhookSecret || undefined })
    );
  }

  // Admin panel rasm yuklaydi (telefonda kichraytirilgan, base64) — shu yo'l uchun katta limit
  app.use('/api/admin', express.json({ limit: '4mb' }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', createApiRouter());

  app.get('/', (req, res) => res.json({ name: config.shop.name, status: 'ok' }));
  app.use((req, res) => res.status(404).json({ error: 'Topilmadi' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) logger.error(`${req.method} ${req.originalUrl}`, err);
    let message = "Noto'g'ri so'rov";
    if (status >= 500) message = "Serverda xatolik. Birozdan so'ng qayta urinib ko'ring";
    else if (err instanceof HttpError) message = err.message;
    res.status(status).json({ error: message });
  });

  return app;
}

async function startBot() {
  await bot.init();
  logger.info(`Bot: @${bot.botInfo.username}`);

  // Himoya: bot allaqachon boshqa serverda (masalan Render) webhook bilan ishlayotgan bo'lsa,
  // lokal long polling uni o'chirib, botni o'sha serverdan tortib olardi. Shuning uchun botga
  // tegmaymiz — faqat HTTP API ishlaydi. Majburan polling: .env da FORCE_POLLING=true
  if (!config.bot.webhookUrl && process.env.FORCE_POLLING !== 'true') {
    const { url } = await bot.api.getWebhookInfo();
    if (url) {
      logger.warn(
        `Bot ${new URL(url).host} serverida webhook bilan ishlayapti — lokal polling yoqilmadi (faqat API ishlaydi). ` +
          "Botni shu kompyuterga olish kerak bo'lsa: FORCE_POLLING=true"
      );
      return;
    }
  }

  await setupBotProfile(bot);

  if (!config.bot.adminIds.length) {
    logger.warn("ADMIN_ID sozlanmagan: buyurtmalar adminga bormaydi. Botga /id yozib, ID ni .env ga qo'ying");
  }

  if (config.bot.webhookUrl) {
    await bot.api.setWebhook(`${config.bot.webhookUrl}${WEBHOOK_PATH}`, {
      secret_token: config.bot.webhookSecret || undefined,
      allowed_updates: ['message', 'callback_query', 'pre_checkout_query'],
    });
    logger.info('Bot webhook rejimida ishlayapti');
    return;
  }

  // Long polling (bot.start() bot to'xtaguncha davom etadi, shuning uchun await qilinmaydi)
  bot
    .start({
      allowed_updates: ['message', 'callback_query', 'pre_checkout_query'],
      onStart: () => logger.info('Bot long polling rejimida ishga tushdi'),
    })
    .catch((err) => logger.error("Bot polling to'xtadi", err));
}

async function main() {
  await initDatabase();
  await warmMenuCache();
  registerBotRoutes(bot);

  const app = createServer();
  const server = app.listen(config.port, () => {
    logger.info(`HTTP API: http://localhost:${config.port}/api (${config.env})`);
  });

  await startBot();

  let stopping = false;
  const shutdown = async (signal) => {
    if (stopping) return;
    stopping = true;
    logger.info(`${signal}: to'xtatilmoqda...`);
    try {
      if (!config.bot.webhookUrl && bot.isRunning()) await bot.stop();
    } catch (err) {
      logger.warn(`Botni to'xtatishda xato: ${err.message}`);
    }
    server.close(() => {
      pool.end().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => logger.error('Ushlanmagan promise xatosi', reason));

main().catch((err) => {
  logger.error('Ishga tushirishda xato', err);
  process.exit(1);
});
