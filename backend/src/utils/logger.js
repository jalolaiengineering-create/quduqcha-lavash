const fs = require('fs');
const path = require('path');

const LOG_DIR = path.resolve(__dirname, '../../logs');
const ERROR_FILE = path.join(LOG_DIR, 'error.log');

let dirReady = false;

const timestamp = () => new Date().toISOString();

function serialize(meta) {
  if (meta === undefined || meta === null) return '';
  if (meta instanceof Error) {
    const description = meta.description ? ` (${meta.description})` : '';
    return `${description}\n${meta.stack || meta.message}`;
  }
  try {
    return ` ${JSON.stringify(meta)}`;
  } catch {
    return ` ${String(meta)}`;
  }
}

// Xatoliklar logs/error.log fayliga ham yoziladi
function writeToFile(line) {
  try {
    if (!dirReady) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
      dirReady = true;
    }
    fs.appendFile(ERROR_FILE, `${line}\n`, () => {});
  } catch {
    // faylga yozib bo'lmasa, konsol yetarli
  }
}

const logger = {
  info(message, meta) {
    console.log(`[${timestamp()}] INFO  ${message}${serialize(meta)}`);
  },
  warn(message, meta) {
    console.warn(`[${timestamp()}] WARN  ${message}${serialize(meta)}`);
  },
  error(message, meta) {
    const line = `[${timestamp()}] ERROR ${message}${serialize(meta)}`;
    console.error(line);
    writeToFile(line);
  },
};

module.exports = logger;
