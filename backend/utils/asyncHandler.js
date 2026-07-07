// Wraps an async route handler so any rejected promise / thrown error
// is forwarded to Express's centralized error handler via next(err),
// instead of needing try/catch in every controller.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
