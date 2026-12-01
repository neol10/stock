/**
 * Wraps an async route handler to catch errors and forward them to next()
 * @param {Function} fn
 * @returns {Function}
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = catchAsync;
