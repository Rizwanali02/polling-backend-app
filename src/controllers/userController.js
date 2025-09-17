const prisma = require("../lib/prisma")

const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        polls: {
          select: {
            id: true,
            question: true,
            isPublished: true,
            createdAt: true,
            _count: {
              select: {
                options: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        _count: {
          select: {
            polls: true,
            votes: true,
          },
        },
      },
    })

    if (!user) {
      return res.status(404).json({
        error: "User not found",
        message: "The requested user does not exist",
      })
    }

    res.json({
      user,
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  getUserById,
}
