const AppError = require("../utils/AppError");

// 404 handler for unmatched routes - must be registered after all routes
const notFound = (req, res, next) => {
  const error = new AppError(`Route not found - ${req.originalUrl}`, 404);
  next(error);
};

// Central error handler - must be registered last, after notFound
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Mongoose bad ObjectId (CastError)
  if (err.name === "CastError") {
    error = new AppError(`Resource not found with id of ${err.value}`, 404);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(", ");
    error = new AppError(`Duplicate value entered for field: ${field}`, 400);
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    error = new AppError(message, 400);
  }

  res.status(error.statusCode || 500).json({
    status: "error",
    message: error.message || "Server Error",
  });
};

module.exports = { notFound, errorHandler };
