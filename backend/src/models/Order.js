const { query } = require('../database/connection');

const STATUS_LABELS = {
  awaiting_payment: "To'lov kutilmoqda",
  new: 'Yangi',
  accepted: 'Tayyorlanmoqda',
  delivering: "Yo'lda",
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

// Admin qaysi holatdan qaysi holatga o'tkaza oladi
const NEXT_STATUSES = {
  new: ['accepted', 'cancelled'],
  accepted: ['delivering', 'cancelled'],
  delivering: ['delivered'],
  delivered: [],
  cancelled: [],
  awaiting_payment: [],
};

// Buyurtma sxemasi: items, total_price, customer_info, status
async function createTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS orders (
      id                         SERIAL PRIMARY KEY,
      user_id                    INTEGER REFERENCES users(id) ON DELETE SET NULL,
      telegram_id                BIGINT NOT NULL,
      items                      JSONB NOT NULL,
      subtotal                   INTEGER NOT NULL,
      service_fee                INTEGER NOT NULL DEFAULT 0,
      delivery_fee               INTEGER NOT NULL DEFAULT 0,
      total_price                INTEGER NOT NULL,
      customer_info              JSONB NOT NULL,
      payment_method             TEXT NOT NULL DEFAULT 'cash',
      payment_status             TEXT NOT NULL DEFAULT 'pending',
      status                     TEXT NOT NULL DEFAULT 'new',
      admin_messages             JSONB NOT NULL DEFAULT '[]'::jsonb,
      telegram_payment_charge_id TEXT,
      provider_payment_charge_id TEXT,
      created_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at                 TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  await query('CREATE INDEX IF NOT EXISTS orders_telegram_id_idx ON orders (telegram_id, created_at DESC)');
}

async function create(order) {
  const { rows } = await query(
    `INSERT INTO orders
       (user_id, telegram_id, items, subtotal, service_fee, delivery_fee, total_price, customer_info, payment_method, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      order.userId,
      order.telegramId,
      JSON.stringify(order.items),
      order.subtotal,
      order.serviceFee,
      order.deliveryFee,
      order.totalPrice,
      JSON.stringify(order.customerInfo),
      order.paymentMethod,
      order.status,
    ]
  );
  return rows[0];
}

async function findById(id) {
  const { rows } = await query('SELECT * FROM orders WHERE id = $1', [id]);
  return rows[0] || null;
}

async function listByTelegramId(telegramId, limit = 20) {
  const { rows } = await query(
    `SELECT * FROM orders
      WHERE telegram_id = $1 AND status <> 'awaiting_payment'
      ORDER BY created_at DESC
      LIMIT $2`,
    [telegramId, limit]
  );
  return rows;
}

async function countRecent(telegramId, seconds) {
  const { rows } = await query(
    `SELECT count(*)::int AS n FROM orders
      WHERE telegram_id = $1 AND created_at > now() - make_interval(secs => $2)`,
    [telegramId, seconds]
  );
  return rows[0].n;
}

// Holatni atomik o'zgartirish: faqat ruxsat etilgan holatdan o'tadi
async function updateStatus(id, nextStatus) {
  const allowedFrom = Object.keys(NEXT_STATUSES).filter((from) => NEXT_STATUSES[from].includes(nextStatus));
  const { rows } = await query(
    `UPDATE orders SET status = $2, updated_at = now()
      WHERE id = $1 AND status = ANY($3::text[])
      RETURNING *`,
    [id, nextStatus, allowedFrom]
  );
  return rows[0] || null;
}

async function setAdminMessages(id, messages) {
  await query('UPDATE orders SET admin_messages = $2 WHERE id = $1', [id, JSON.stringify(messages)]);
}

async function markPaid(id, telegramChargeId, providerChargeId) {
  const { rows } = await query(
    `UPDATE orders
        SET payment_status = 'paid',
            status = 'new',
            telegram_payment_charge_id = $2,
            provider_payment_charge_id = $3,
            updated_at = now()
      WHERE id = $1 AND status = 'awaiting_payment'
      RETURNING *`,
    [id, telegramChargeId, providerChargeId]
  );
  return rows[0] || null;
}

async function cancelUnpaid(id) {
  await query(`UPDATE orders SET status = 'cancelled', updated_at = now() WHERE id = $1 AND status = 'awaiting_payment'`, [id]);
}

const toPublic = (o) => ({
  id: o.id,
  status: o.status,
  statusLabel: STATUS_LABELS[o.status] || o.status,
  paymentMethod: o.payment_method,
  paymentStatus: o.payment_status,
  items: o.items,
  subtotal: o.subtotal,
  serviceFee: o.service_fee,
  deliveryFee: o.delivery_fee,
  totalPrice: o.total_price,
  customer: {
    name: o.customer_info.name,
    phone: o.customer_info.phone,
    address: o.customer_info.address,
    comment: o.customer_info.comment,
  },
  createdAt: o.created_at,
});

module.exports = {
  STATUS_LABELS,
  NEXT_STATUSES,
  createTable,
  create,
  findById,
  listByTelegramId,
  countRecent,
  updateStatus,
  setAdminMessages,
  markPaid,
  cancelUnpaid,
  toPublic,
};
