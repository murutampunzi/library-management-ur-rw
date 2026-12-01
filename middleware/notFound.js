/**
 * 404 Not Found middleware for API routes.
 */

function notFound(req, res, next) {
  // If it's an API request, return JSON
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      message: 'API endpoint not found: ' + req.originalUrl
    });
  }
  // Otherwise pass to Express default handling (will serve HTML views via routes)
  next();
}

module.exports = notFound;
