const AppError = require("../utils/appError");

/**
 * Validates request data (body, query, or params) based on provided validation functions
 * @param {Function} validatorFn - Function receiving the target object and returning an array of errors
 * @param {'body'|'query'|'params'} source - Target property on the request object
 */
const validate = (validatorFn, source = "body") => {
  return (req, res, next) => {
    const data = req[source] || {};
    const errors = validatorFn(data);

    if (errors && errors.length > 0) {
      return next(
        new AppError(
          "Dados inválidos fornecidos na requisição.",
          400,
          errors
        )
      );
    }

    next();
  };
};

module.exports = validate;
