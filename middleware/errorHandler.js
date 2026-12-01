/**
 * Centralized error handling middleware.
 * Formats all errors into a consistent JSON response.
 */

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;

  const response = {
    success: false,
    message: err.message || 'Internal Server Error',
  };

  // Include validation errors if present (express-validator)
  if (err.errors) {
    response.errors = err.errors;
  }

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  // Log error details server-side (avoid leaking to client in production)
  console.error(`[${new Date().toISOString()}] ERROR ${statusCode}:`, err.message);
  if (process.env.NODE_ENV === 'development' && err.stack) {
    console.error(err.stack);
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
