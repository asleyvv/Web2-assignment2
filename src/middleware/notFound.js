const HttpError = require('../utils/HttpError');

function notFound(req, res) {
  throw new HttpError(404, 'Route not found');
}

module.exports = notFound;
