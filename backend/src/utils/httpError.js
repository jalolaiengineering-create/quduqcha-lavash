// API xatoligi: status kodi va foydalanuvchiga ko'rsatiladigan matn bilan
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = HttpError;
