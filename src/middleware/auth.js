const jwt = require("jsonwebtoken")
const { PrismaClient } = require("@prisma/client")

const prisma = new PrismaClient()

const authenticateToken = async (req, res, next) => {
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      error: "Access denied",
      message: "No token provided",
    })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true },
    })

    if (!user) {
      return res.status(401).json({
        error: "Invalid token",
        message: "User not found",
      })
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

module.exports = { authenticateToken }
