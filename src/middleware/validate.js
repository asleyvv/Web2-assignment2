const HttpError = require('../utils/HttpError');

// The rules come from the model: validator(body, partial) returns { errors, values }.
function validate(validator, { partial = false } = {}) {
  return (req, res, next) => {
    const { errors, values } = validator(req.body, partial);
    if (errors.length > 0) {
      throw new HttpError(400, 'Validation failed', errors);
    }
    req.body = values;
    next();
  };
}

module.exports = validate;
