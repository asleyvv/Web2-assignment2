const HttpError = require('../utils/HttpError');

function toHttpError(err) {
  if (err instanceof HttpError) {
    return err;
  }
  if (err.type === 'entity.parse.failed') {
    return new HttpError(400, 'Invalid JSON in request body');
  }
  // A broken %-escape in the URL cannot match any record.
  if (err instanceof URIError) {
    return new HttpError(404, 'Route not found');
  }
  return null;
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const known = toHttpError(err);
  if (!known) {
    console.error(req.id, err);
    return res.status(500).json({
      error: { status: 500, message: 'Internal server error', requestId: req.id },
    });
  }

  const { status, message, details } = known;
  res.status(status).json({ error: { status, message, details } });
}

module.exports = errorHandler;
