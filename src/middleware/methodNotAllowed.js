const HttpError = require('../utils/HttpError');

function methodNotAllowed(allowed) {
  return (req, res) => {
    res.set('Allow', allowed.join(', '));
    throw new HttpError(405, 'Method not allowed');
  };
}

module.exports = methodNotAllowed;
