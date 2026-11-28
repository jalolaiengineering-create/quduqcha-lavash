const config = require('../config/default');
const User = require('../models/User');
const Order = require('../models/Order');
const logger = require('../utils/logger');
const { mainMenu, openAppInline, adminPanelInline } = require('../utils/keyboards');
const { escapeHtml, formatPrice, formatDate, normalizePhone } = require('../utils/format');

const webAppUrl = () => (config.webApp.isHttps ? config.webApp.url : null);

const menuFor = (user) => mainMenu({ webAppUrl: webAppUrl(), askPhone: !user?.phone });

// /start — salomlashish va Mini App tugmasi
async function start(ctx) {
  const user = await User.upsertFromTelegram(ctx.from);
  const name = escapeHtml(ctx.from.first_name || 'mehmon');

  const lines = [
    `Assalomu alaykum, <b>${name}</b>! 🍕`,
    '',
    `<b>${escapeHtml(config.shop.name)}</b> botiga xush kelibsiz.`,
    "Menyuni oching, sevimli taomingizni tanlang va buyurtma bering — buyurtma holati haqida shu yerda xabar beramiz.",
    "🚚 Shahar bo'ylab yetkazib berish — bepul.",
  ];
  if (!webAppUrl()) {
    lines.push('', "⚙️ Mini App hali ulanmagan: .env faylida WEBAPP_URL (https) ni to'ldiring.");
  }

  await ctx.reply(lines.join('\n'), {
    parse_mode: 'HTML',
    reply_markup: webAppUrl() ? openAppInline(webAppUrl()) : undefined,
  });

  await ctx.reply(
    user.phone
      ? 'Pastdagi menyudan foydalaning 👇'
      : 'Buyurtmani tezroq rasmiylashtirish uchun telefon raqamingizni yuboring 👇',
    { reply_markup: menuFor(user) }
  );

  if (isAdmin(ctx)) await sendAdminPanel(ctx);
}

const isAdmin = (ctx) => config.bot.adminIds.includes(ctx.from?.id);

async function sendAdminPanel(ctx) {
  if (!webAppUrl()) {
    await ctx.reply("⚙️ Admin panel Mini App ichida: avval .env dagi WEBAPP_URL (https) ni to'ldiring.");
    return;
  }
  await ctx.reply(
    "⚙️ <b>Admin panel</b>\nTaomlar narxini tahrirlash, yangi taom va storis qo'shish.",
    { parse_mode: 'HTML', reply_markup: adminPanelInline(webAppUrl()) }
  );
}

// /admin — faqat adminlar uchun
async function admin(ctx) {
  if (!isAdmin(ctx)) {
    await ctx.reply("Bu buyruq faqat admin uchun.");
    return;
  }
  await sendAdminPanel(ctx);
}

// Foydalanuvchi "Raqamni yuborish" tugmasini bosganda (yoki Mini App'dan requestContact)
async function contact(ctx) {
  const c = ctx.message.contact;
  if (c.user_id && c.user_id !== ctx.from.id) {
    await ctx.reply("Iltimos, o'zingizning raqamingizni yuboring.");
    return;
  }
  const phone = normalizePhone(c.phone_number);
  if (!phone) {
    await ctx.reply("Raqamni o'qib bo'lmadi, qaytadan urinib ko'ring.");
    return;
  }
  await User.upsertFromTelegram(ctx.from);
  const user = await User.updateContact(ctx.from.id, { phone });
  await ctx.reply(`✅ Raqamingiz saqlandi: ${phone}`, { reply_markup: menuFor(user) });
}

async function myOrders(ctx) {
  const orders = await Order.listByTelegramId(ctx.from.id, 5);
  if (!orders.length) {
    await ctx.reply("Sizda hali buyurtmalar yo'q. Menyuni oching va birinchi buyurtmani bering 🍕", {
      reply_markup: webAppUrl() ? openAppInline(webAppUrl()) : undefined,
    });
    return;
  }
  const text = orders
    .map(
      (o) =>
        `<b>#${o.id}</b> · ${formatDate(o.created_at)}\n` +
        `${o.items.map((i) => `${escapeHtml(i.name)} × ${i.quantity}`).join(', ')}\n` +
        `${formatPrice(o.total_price)} · <b>${Order.STATUS_LABELS[o.status]}</b>`
    )
    .join('\n\n');
  await ctx.reply(`📦 <b>Oxirgi buyurtmalaringiz</b>\n\n${text}`, { parse_mode: 'HTML' });
}

async function support(ctx) {
  const { supportPhone, supportUsername } = config.shop;
  const lines = [`☎️ <b>${escapeHtml(config.shop.name)}</b>`];
  if (supportPhone) lines.push(`Telefon: ${escapeHtml(supportPhone)}`);
  if (supportUsername) lines.push(`Telegram: @${escapeHtml(supportUsername)}`);
  if (!supportPhone && !supportUsername) lines.push(".env faylida SUPPORT_PHONE yoki SUPPORT_USERNAME ni to'ldiring");
  lines.push('', "🚚 Shahar bo'ylab yetkazib beramiz");
  await ctx.reply(lines.join('\n'), { parse_mode: 'HTML' });
}

// /id — ADMIN_ID ni bilish uchun
async function myId(ctx) {
  logger.info(`/id so'raldi: user ${ctx.from?.id}, chat ${ctx.chat?.id}`);
  await ctx.reply(
    `Sizning ID: <code>${ctx.from.id}</code>\nShu chat ID: <code>${ctx.chat.id}</code>\n\n` +
      "Buyurtmalar shu yerga kelishi uchun .env faylidagi ADMIN_ID ga shu raqamni yozing va botni qayta ishga tushiring.",
    { parse_mode: 'HTML' }
  );
}

async function help(ctx) {
  await ctx.reply(
    [
      '🌯 <b>Qanday buyurtma beriladi?</b>',
      '1. "Menyu" tugmasini bosing',
      '2. Taomlarni savatchaga qo\'shing',
      '3. Manzil va telefonni kiriting — tayyor!',
      '',
      '/start — bosh menyu',
      '/orders — buyurtmalarim',
    ].join('\n'),
    { parse_mode: 'HTML', reply_markup: webAppUrl() ? openAppInline(webAppUrl()) : undefined }
  );
}

// Tushunarsiz xabarlar uchun
async function fallback(ctx) {
  const user = await User.findByTelegramId(ctx.from.id);
  await ctx.reply('Buyurtma berish uchun menyuni oching 👇', {
    reply_markup: webAppUrl() ? openAppInline(webAppUrl()) : menuFor(user),
  });
}

// Bot buyruqlari va chat menyusidagi Mini App tugmasi
async function setupBotProfile(bot) {
  try {
    await bot.api.setMyCommands([
      { command: 'start', description: 'Bosh menyu' },
      { command: 'orders', description: 'Buyurtmalarim' },
      { command: 'help', description: 'Yordam' },
    ]);
    if (webAppUrl()) {
      await bot.api.setChatMenuButton({
        menu_button: { type: 'web_app', text: 'Menyu', web_app: { url: webAppUrl() } },
      });
    }
  } catch (err) {
    logger.warn(`Bot buyruqlari/menyu tugmasi sozlanmadi: ${err.description || err.message}`);
  }
}

module.exports = { start, admin, contact, myOrders, support, myId, help, fallback, setupBotProfile };
