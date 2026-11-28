const { InlineKeyboard, Keyboard } = require('grammy');
const { NEXT_STATUSES } = require('../models/Order');

const BUTTONS = {
  menu: '🍕 Menyu',
  orders: '📦 Buyurtmalarim',
  contact: '☎️ Aloqa',
  sharePhone: '📱 Raqamni yuborish',
};

const STATUS_BUTTONS = {
  accepted: '✅ Qabul qilish',
  delivering: "🚚 Yo'lga chiqdi",
  delivered: '📦 Yetkazildi',
  cancelled: '❌ Bekor qilish',
};

// Pastki (reply) menyu
function mainMenu({ webAppUrl, askPhone }) {
  const kb = new Keyboard();
  if (webAppUrl) kb.webApp(BUTTONS.menu, webAppUrl).row();
  kb.text(BUTTONS.orders).text(BUTTONS.contact);
  if (askPhone) kb.row().requestContact(BUTTONS.sharePhone);
  return kb.resized().persistent();
}

// Xabar ostidagi Mini App tugmasi
const openAppInline = (webAppUrl, text = '🍕 Menyuni ochish') => new InlineKeyboard().webApp(text, webAppUrl);

// Admin uchun: Mini App to'g'ridan-to'g'ri admin panelda ochiladi
const adminPanelInline = (webAppUrl) => {
  const url = new URL(webAppUrl);
  url.searchParams.set('panel', 'admin');
  return new InlineKeyboard().webApp('⚙️ Admin panel', url.toString());
};

// Admin uchun buyurtma holatini boshqarish tugmalari
function adminOrderActions(order) {
  const next = NEXT_STATUSES[order.status] || [];
  if (!next.length) return undefined;
  const kb = new InlineKeyboard();
  next.forEach((status) => kb.text(STATUS_BUTTONS[status], `order:${order.id}:${status}`));
  return kb;
}

module.exports = { BUTTONS, mainMenu, openAppInline, adminPanelInline, adminOrderActions };
