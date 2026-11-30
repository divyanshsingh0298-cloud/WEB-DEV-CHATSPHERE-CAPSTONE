function errorMiddleware(err, req, res, next) {
  console.error("Server Error:", err.message);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal Server Error"
        : err.message,
  });
}

module.exports = errorMiddleware;