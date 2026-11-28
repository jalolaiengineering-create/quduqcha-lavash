const { Bot } = require('grammy');
const config = require('../config/default');
const logger = require('../utils/logger');

const bot = new Bot(config.bot.token);

bot.catch((err) => {
  logger.error(`Bot xatosi (update_id: ${err.ctx?.update?.update_id})`, err.error);
});

// bot.init() dan keyin bot username ma'lum bo'ladi
function getBotUsername() {
  try {
    return bot.botInfo.username;
  } catch {
    return null;
  }
}

module.exports = bot;
module.exports.getBotUsername = getBotUsername;
