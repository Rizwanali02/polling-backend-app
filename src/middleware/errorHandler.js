const errorHandler = (err, req, res, next) => {
  console.error("Error:", err)

  // Prisma errors
  if (err.code === "P2002") {
    return res.status(400).json({
      error: "Unique constraint violation",
      message: "This record already exists",
    })
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      error: "Record not found",
      message: "The requested resource was not found",
    })
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      error: "Invalid token",
      message: "Please provide a valid authentication token",
    })
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      error: "Token expired",
      message: "Your session has expired, please login again",
    })
  }

  // Default error
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.stack : "Something went wrong",
  })
}

module.exports = errorHandler
