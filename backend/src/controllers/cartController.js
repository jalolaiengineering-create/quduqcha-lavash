const config = require('../config/default');
const bot = require('../core/bot');
const { getBotUsername } = require('../core/bot');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Story = require('../models/Story');
const HttpError = require('../utils/httpError');
const logger = require('../utils/logger');
const { adminOrderActions } = require('../utils/keyboards');
const { formatPrice, escapeHtml, formatDate, normalizePhone, cleanText, fullNameOf } = require('../utils/format');

const PAYMENT_LABELS = {
  cash: 'Naqd pul (kuryerga)',
  card_on_delivery: 'Karta / Click / Payme (kuryerga)',
  online: "Onlayn to'lov",
};

// Mijozga: taomlar, xizmat haqi (bo'lsa) va jami summa
function totalsText(o) {
  const lines = [];
  if (o.service_fee > 0) {
    lines.push(`Taomlar: ${formatPrice(o.subtotal)}`);
    lines.push(`Xizmat haqi (${config.shop.serviceFeePercent}%): ${formatPrice(o.service_fee)}`);
  }
  if (o.delivery_fee > 0) lines.push(`Yetkazib berish: ${formatPrice(o.delivery_fee)}`);
  lines.push(`Jami: <b>${formatPrice(o.total_price)}</b>`);
  return lines.join('\n');
}

const CUSTOMER_MESSAGES = {
  created: (o) =>
    `✅ <b>Buyurtmangiz qabul qilindi!</b> #${o.id}\n\n${totalsText(o)}\n\n` +
    "Buyurtma holati o'zgarganda shu yerda xabar beramiz.",
  paid: (o) =>
    `✅ <b>To'lov qabul qilindi!</b> #${o.id}\n\n${totalsText(o)}\n\n` +
    "Buyurtma holati o'zgarganda shu yerda xabar beramiz.",
  accepted: (o) => `👨‍🍳 #${o.id} buyurtmangiz qabul qilindi va tayyorlanmoqda.`,
  delivering: (o) => `🚚 #${o.id} buyurtmangiz yo'lda! Kuryer tez orada yetib boradi.`,
  delivered: (o) => `😋 #${o.id} buyurtmangiz yetkazildi. Yoqimli ishtaha!`,
  cancelled: (o) => `❌ #${o.id} buyurtmangiz bekor qilindi. Savollar bo'lsa, biz bilan bog'laning.`,
};

// ─────────────────────────── HTTP: menyu va sozlamalar ───────────────────────────

/*
 * Menyu va sozlamalar xotirada saqlanadi: baza (Neon, AQSh) har so'rovga ~0,5 s qo'shardi.
 * 60 soniyadan eski bo'lsa, eski javob darhol qaytariladi va fonda yangilanadi
 * (bazadagi narx o'zgarishi 1 daqiqa ichida ko'rinadi). Buyurtma narxi baribir bazadan olinadi.
 */
const MENU_TTL_MS = 60_000;
const menuCache = new Map();

async function cached(key, loader) {
  const hit = menuCache.get(key);
  if (hit) {
    if (Date.now() - hit.at > MENU_TTL_MS && !hit.refreshing) {
      hit.refreshing = true;
      loader()
        .then((value) => menuCache.set(key, { value, at: Date.now() }))
        .catch((err) => {
          hit.refreshing = false;
          logger.warn(`Kesh (${key}) yangilanmadi: ${err.message}`);
        });
    }
    return hit.value;
  }
  const value = await loader();
  menuCache.set(key, { value, at: Date.now() });
  return value;
}

/** Admin menyu yoki storisni o'zgartirganda: keyingi so'rov bazadan yangisini oladi */
function invalidateMenuCache() {
  menuCache.clear();
}

const loadMenu = async () => {
  const [categories, products] = await Promise.all([Product.listCategories(), Product.listActive()]);
  return { categories, products: products.map(Product.toPublic) };
};

const loadBump = async () => {
  const bump = await Product.findBump();
  return bump ? Product.toPublic(bump) : null;
};

/** Ishga tushganda keshni to'ldirish: birinchi mijoz kutib qolmasin */
async function warmMenuCache() {
  await Promise.all([cached('menu', loadMenu), cached('bump', loadBump), cached('stories', loadStories)]);
}

async function getConfig(req, res) {
  const orderBump = await cached('bump', loadBump);
  res.json({
    shopName: config.shop.name,
    currency: config.payment.currency,
    deliveryFee: config.shop.deliveryFee,
    serviceFeePercent: config.shop.serviceFeePercent,
    minOrderAmount: config.shop.minOrderAmount,
    supportUsername: config.shop.supportUsername,
    supportPhone: config.shop.supportPhone,
    botUsername: getBotUsername(),
    paymentMethods: config.payment.methods.map((id) => ({ id, label: PAYMENT_LABELS[id] })),
    orderBump,
  });
}

async function getMenu(req, res) {
  res.json(await cached('menu', loadMenu));
}

const loadStories = async () => ({ stories: (await Story.listActive()).map(Story.toPublic) });

async function getStories(req, res) {
  res.json(await cached('stories', loadStories));
}

// ─────────────────────────── HTTP: profil ───────────────────────────

async function getMe(req, res) {
  res.json({ user: User.toPublic(req.user), isAdmin: config.bot.adminIds.includes(req.tgUser.id) });
}

async function updateMe(req, res) {
  const body = req.body || {};
  const update = {};
  if (body.phone !== undefined) {
    update.phone = normalizePhone(body.phone);
    if (!update.phone) throw new HttpError(400, "Telefon raqamni to'g'ri kiriting");
  }
  if (body.address !== undefined) {
    update.address = cleanText(body.address, 300);
    if (update.address.length < 5) throw new HttpError(400, "Manzilni to'liqroq yozing");
  }
  const user = await User.updateContact(req.user.telegram_id, update);
  res.json({ user: User.toPublic(user) });
}

async function listMyOrders(req, res) {
  const orders = await Order.listByTelegramId(req.user.telegram_id);
  res.json({ orders: orders.map(Order.toPublic) });
}

// ─────────────────────────── HTTP: buyurtma yaratish ───────────────────────────

function validateCustomer(raw, tgUser) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const name = cleanText(data.name, 80) || fullNameOf(tgUser) || 'Mijoz';
  const phone = normalizePhone(data.phone);
  if (!phone) throw new HttpError(400, "Telefon raqamni to'g'ri kiriting");
  const address = cleanText(data.address, 300);
  if (address.length < 5) throw new HttpError(400, 'Yetkazib berish manzilini kiriting');
  const comment = cleanText(data.comment, 500);

  let location = null;
  const lat = Number(data.location?.lat);
  const lng = Number(data.location?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    location = { lat, lng };
  }

  return { name, phone, address, comment, location, username: tgUser.username || null };
}

/**
 * Savatchadagi mahsulotlar narxi bazadan qayta hisoblanadi.
 * Frontend yuborgan narx yoki summa umuman ishlatilmaydi.
 */
async function buildOrderLines(rawItems, withBump) {
  if (!Array.isArray(rawItems) || !rawItems.length) throw new HttpError(400, "Savatcha bo'sh");
  if (rawItems.length > config.order.maxLines) throw new HttpError(400, "Savatchada mahsulot juda ko'p");

  const bump = withBump ? await Product.findBump() : null;
  const ids = [...new Set(rawItems.map((i) => Number(i?.productId)).filter(Number.isInteger))];
  if (bump) ids.push(bump.id);
  const products = new Map((await Product.findActiveByIds(ids)).map((p) => [p.id, p]));

  const lines = new Map();
  const addLine = (product, variantId, quantity, isBump = false) => {
    const resolved = Product.resolvePrice(product, variantId);
    if (!resolved) throw new HttpError(400, `"${product.name}" uchun tanlangan o'lcham topilmadi`);
    const key = `${product.id}:${resolved.variant?.id ?? ''}:${isBump ? 'bump' : ''}`;
    const line = lines.get(key) || {
      productId: product.id,
      variantId: resolved.variant ? String(resolved.variant.id) : null,
      name: product.name,
      variantName: resolved.variant?.name ?? null,
      price: resolved.price,
      quantity: 0,
      ...(isBump ? { isBump: true } : {}),
    };
    line.quantity += quantity;
    if (line.quantity > config.order.maxQuantity) throw new HttpError(400, `"${product.name}" soni juda ko'p`);
    lines.set(key, line);
  };

  for (const raw of rawItems) {
    const product = products.get(Number(raw?.productId));
    if (!product) throw new HttpError(409, "Ba'zi mahsulotlar menyuda yo'q. Savatchani yangilang");
    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "Mahsulot soni noto'g'ri");
    addLine(product, raw.variantId ?? null, quantity);
  }
  if (bump) addLine(bump, null, 1, true);

  return [...lines.values()];
}

async function createOrder(req, res) {
  const body = req.body || {};
  const user = req.user;

  if ((await Order.countRecent(user.telegram_id, 60)) >= config.order.maxPerMinute) {
    throw new HttpError(429, "Juda tez-tez buyurtma berilyapti. Bir daqiqadan so'ng urinib ko'ring");
  }

  const items = await buildOrderLines(body.items, Boolean(body.orderBump));
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  if (subtotal < config.shop.minOrderAmount) {
    throw new HttpError(400, `Minimal buyurtma summasi: ${formatPrice(config.shop.minOrderAmount)}`);
  }
  const serviceFee = Math.round((subtotal * config.shop.serviceFeePercent) / 100);
  const deliveryFee = config.shop.deliveryFee;
  const totalPrice = subtotal + serviceFee + deliveryFee;

  const paymentMethod = String(body.paymentMethod || 'cash');
  if (!config.payment.methods.includes(paymentMethod)) throw new HttpError(400, "To'lov usuli mavjud emas");
  const isOnline = paymentMethod === 'online';

  const customerInfo = validateCustomer(body.customer, req.tgUser);
  await User.updateContact(user.telegram_id, { phone: customerInfo.phone, address: customerInfo.address });

  const order = await Order.create({
    userId: user.id,
    telegramId: user.telegram_id,
    items,
    subtotal,
    serviceFee,
    deliveryFee,
    totalPrice,
    customerInfo,
    paymentMethod,
    status: isOnline ? 'awaiting_payment' : 'new',
  });
  logger.info(`Yangi buyurtma #${order.id}: ${formatPrice(totalPrice)} (${paymentMethod})`);

  if (isOnline) {
    try {
      const invoiceLink = await createInvoiceLink(order);
      return res.status(201).json({ order: Order.toPublic(order), invoiceLink });
    } catch (err) {
      logger.error(`#${order.id} uchun invoice yaratilmadi`, err);
      await Order.cancelUnpaid(order.id);
      throw new HttpError(502, "To'lov oynasini ochib bo'lmadi. Boshqa to'lov usulini tanlang");
    }
  }

  // Xabar yuborishdagi xato buyurtmani bekor qilmaydi
  await notifyAdmins(order);
  await notifyCustomer(order, 'created');
  res.status(201).json({ order: Order.toPublic(order) });
}

// ─────────────────────────── Telegram to'lovlari ───────────────────────────

// Telegram valyutalarida summa eng kichik birlikda beriladi (UZS uchun tiyin)
const toMinorUnits = (amount) => Math.round(amount * 100);

function createInvoiceLink(order) {
  const prices = order.items.map((i) => ({
    label: `${i.name}${i.variantName ? ` (${i.variantName})` : ''} × ${i.quantity}`.slice(0, 64),
    amount: toMinorUnits(i.price * i.quantity),
  }));
  if (order.service_fee > 0) prices.push({ label: 'Xizmat haqi', amount: toMinorUnits(order.service_fee) });
  if (order.delivery_fee > 0) prices.push({ label: 'Yetkazib berish', amount: toMinorUnits(order.delivery_fee) });

  const description = order.items
    .map((i) => `${i.name}${i.variantName ? ` ${i.variantName}` : ''} × ${i.quantity}`)
    .join(', ')
    .slice(0, 255);

  return bot.api.raw.createInvoiceLink({
    title: `Buyurtma #${order.id}`,
    description,
    payload: `order:${order.id}`,
    provider_token: config.payment.providerToken,
    currency: config.payment.currency,
    prices,
  });
}

const orderIdFromPayload = (payload) => {
  const match = /^order:(\d+)$/.exec(payload || '');
  return match ? Number(match[1]) : null;
};

async function preCheckout(ctx) {
  const q = ctx.preCheckoutQuery;
  const id = orderIdFromPayload(q.invoice_payload);
  const order = id ? await Order.findById(id) : null;

  const valid =
    order &&
    order.status === 'awaiting_payment' &&
    order.telegram_id === q.from.id &&
    q.currency === config.payment.currency &&
    q.total_amount === toMinorUnits(order.total_price);

  if (!valid) {
    await ctx.api.raw.answerPreCheckoutQuery({
      pre_checkout_query_id: q.id,
      ok: false,
      error_message: 'Buyurtma eskirgan. Iltimos, Mini App orqali qaytadan buyurtma bering.',
    });
    return;
  }
  await ctx.api.raw.answerPreCheckoutQuery({ pre_checkout_query_id: q.id, ok: true });
}

async function successfulPayment(ctx) {
  const payment = ctx.message.successful_payment;
  const id = orderIdFromPayload(payment.invoice_payload);
  const order = id
    ? await Order.markPaid(id, payment.telegram_payment_charge_id, payment.provider_payment_charge_id)
    : null;
  if (!order) {
    logger.warn(`To'lov keldi, lekin buyurtma topilmadi yoki allaqachon to'langan: ${payment.invoice_payload}`);
    return;
  }
  logger.info(`#${order.id} buyurtma to'landi`);
  await notifyAdmins(order);
  await notifyCustomer(order, 'paid');
}

// ─────────────────────────── Xabarlar ───────────────────────────

function adminOrderText(order) {
  const c = order.customer_info;
  const divider = '━━━━━━━━━━━━━━';
  const customer = c.username
    ? `<a href="tg://user?id=${order.telegram_id}">${escapeHtml(c.name)}</a> (@${escapeHtml(c.username)})`
    : `<a href="tg://user?id=${order.telegram_id}">${escapeHtml(c.name)}</a>`;

  const items = order.items.map((i) => {
    const title = `${escapeHtml(i.name)}${i.variantName ? ` (${escapeHtml(i.variantName)})` : ''}`;
    return `${i.isBump ? '➕' : '•'} ${title} × ${i.quantity} — ${formatPrice(i.price * i.quantity)}`;
  });

  const payment =
    `${PAYMENT_LABELS[order.payment_method] || order.payment_method}` +
    (order.payment_status === 'paid' ? ' · ✅ To\'langan' : '');

  return [
    `${order.status === 'new' ? '🆕' : '📋'} <b>Buyurtma #${order.id}</b>`,
    divider,
    `👤 ${customer}`,
    `📞 ${escapeHtml(c.phone)}`,
    `📍 ${escapeHtml(c.address)}`,
    c.location ? `🗺 <a href="https://maps.google.com/?q=${c.location.lat},${c.location.lng}">Xaritada ko'rish</a>` : null,
    c.comment ? `💬 ${escapeHtml(c.comment)}` : null,
    divider,
    ...items,
    divider,
    order.service_fee > 0 || order.delivery_fee > 0 ? `Taomlar: ${formatPrice(order.subtotal)}` : null,
    order.service_fee > 0 ? `Xizmat haqi (${config.shop.serviceFeePercent}%): ${formatPrice(order.service_fee)}` : null,
    order.delivery_fee > 0 ? `Yetkazib berish: ${formatPrice(order.delivery_fee)}` : null,
    `💰 <b>Jami: ${formatPrice(order.total_price)}</b>`,
    `💳 ${payment}`,
    `📌 Holat: <b>${Order.STATUS_LABELS[order.status]}</b>`,
    `🕒 ${formatDate(order.created_at)}`,
  ]
    .filter(Boolean)
    .join('\n');
}

async function notifyAdmins(order) {
  if (!config.bot.adminIds.length) {
    logger.warn(`ADMIN_ID sozlanmagan — #${order.id} buyurtma adminga yuborilmadi`);
    return;
  }
  const sent = [];
  for (const chatId of config.bot.adminIds) {
    try {
      const msg = await bot.api.sendMessage(chatId, adminOrderText(order), {
        parse_mode: 'HTML',
        reply_markup: adminOrderActions(order),
        link_preview_options: { is_disabled: true },
      });
      sent.push({ chatId, messageId: msg.message_id });
      const loc = order.customer_info.location;
      if (loc) {
        await bot.api.sendLocation(chatId, loc.lat, loc.lng, { reply_parameters: { message_id: msg.message_id } });
      }
    } catch (err) {
      logger.error(`Adminga (${chatId}) #${order.id} buyurtma yuborilmadi`, err);
    }
  }
  if (sent.length) await Order.setAdminMessages(order.id, sent);
}

async function notifyCustomer(order, event) {
  const text = CUSTOMER_MESSAGES[event]?.(order);
  if (!text) return;
  try {
    await bot.api.sendMessage(order.telegram_id, text, { parse_mode: 'HTML' });
  } catch (err) {
    logger.warn(`Mijozga (${order.telegram_id}) #${order.id} haqida xabar yuborilmadi: ${err.description || err.message}`);
  }
}

// Barcha adminlardagi buyurtma xabarini yangi holat bilan yangilash
async function refreshAdminMessages(order, clicked) {
  const messages = Array.isArray(order.admin_messages) ? [...order.admin_messages] : [];
  if (clicked && !messages.some((m) => m.chatId === clicked.chatId && m.messageId === clicked.messageId)) {
    messages.push(clicked);
  }
  for (const { chatId, messageId } of messages) {
    try {
      await bot.api.editMessageText(chatId, messageId, adminOrderText(order), {
        parse_mode: 'HTML',
        reply_markup: adminOrderActions(order),
        link_preview_options: { is_disabled: true },
      });
    } catch (err) {
      if (!String(err.description || '').includes('message is not modified')) {
        logger.warn(`Admin xabari (${chatId}/${messageId}) yangilanmadi: ${err.description || err.message}`);
      }
    }
  }
}

const isAdmin = (ctx) =>
  config.bot.adminIds.includes(ctx.from?.id) || config.bot.adminIds.includes(ctx.chat?.id);

// Callback: "order:<id>:<status>"
async function handleStatusCallback(ctx) {
  if (!isAdmin(ctx)) {
    await ctx.answerCallbackQuery({ text: "Bu amal faqat admin uchun", show_alert: true });
    return;
  }
  const id = Number(ctx.match[1]);
  const nextStatus = ctx.match[2];
  const message = ctx.callbackQuery.message;
  const clicked = message ? { chatId: message.chat.id, messageId: message.message_id } : null;
  if (!Order.STATUS_LABELS[nextStatus]) {
    await ctx.answerCallbackQuery({ text: "Noma'lum holat" });
    return;
  }

  const updated = await Order.updateStatus(id, nextStatus);
  if (!updated) {
    const current = await Order.findById(id);
    await ctx.answerCallbackQuery({
      text: current ? `Holat allaqachon: ${Order.STATUS_LABELS[current.status]}` : 'Buyurtma topilmadi',
      show_alert: true,
    });
    if (current) await refreshAdminMessages(current, clicked);
    return;
  }

  logger.info(`#${id} buyurtma holati: ${nextStatus} (admin ${ctx.from.id})`);
  await ctx.answerCallbackQuery({ text: `Holat: ${Order.STATUS_LABELS[nextStatus]}` });
  await refreshAdminMessages(updated, clicked);
  await notifyCustomer(updated, nextStatus);
}

module.exports = {
  PAYMENT_LABELS,
  warmMenuCache,
  invalidateMenuCache,
  getConfig,
  getMenu,
  getStories,
  getMe,
  updateMe,
  listMyOrders,
  createOrder,
  preCheckout,
  successfulPayment,
  handleStatusCallback,
};
