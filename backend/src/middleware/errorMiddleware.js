// Handle routes that do not exist
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);

  res.status(404);
  next(error);
};

// Handle application errors
const errorHandler = (err, req, res, next) => {
  const statusCode =
    res.statusCode && res.statusCode !== 200
      ? res.statusCode
      : 500;

  console.error("Backend error:", err.message);

  res.status(statusCode).json({
    success: false,
    message: err.message || "An unexpected server error occurred.",
  });
};

module.exports = {
  notFound,
  errorHandler,
};