const { Pool, types } = require('pg');
const config = require('../config/default');
const logger = require('../utils/logger');

// BIGINT (Telegram ID) ni raqam sifatida qaytarish: Telegram ID lar 2^53 dan kichik
types.setTypeParser(20, (value) => Number(value));

// pg hozir sslmode=require ni verify-full deb tushunadi; aniq yozib, ogohlantirishni o'chiramiz
const connectionString = config.databaseUrl.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full');

const pool = new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => logger.error('PostgreSQL pool xatosi', err));

const query = (text, params) => pool.query(text, params);

async function initDatabase() {
  // Modellar shu fayldan `query` ni oladi, shuning uchun bu yerda yuklanadi
  const User = require('../models/User');
  const Product = require('../models/Product');
  const Order = require('../models/Order');
  const Image = require('../models/Image');
  const Story = require('../models/Story');
  const { seedMenu, seedStories } = require('./seed');

  await query('SELECT 1');
  await User.createTable();
  await Product.createTables();
  await Order.createTable();
  await Image.createTable();
  const storiesCreated = await Story.createTable();
  await seedMenu();
  if (storiesCreated) await seedStories();
  logger.info('PostgreSQL (NeonDB) ulandi, jadvallar tayyor');
}

module.exports = { pool, query, initDatabase };
