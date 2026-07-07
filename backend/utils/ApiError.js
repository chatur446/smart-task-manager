// Custom error class so controllers can throw errors with a clear
// HTTP status code, and the central error handler formats them consistently.
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
