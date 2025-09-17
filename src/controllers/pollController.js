const prisma = require("../lib/prisma")

const createPoll = async (req, res, next) => {
  try {
    const { question, options, isPublished = false } = req.body
    const userId = req.user.id

    // Validation
    if (!question || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        error: "Invalid poll data",
        message: "Question and at least 2 options are required",
      })
    }

    if (options.length > 10) {
      return res.status(400).json({
        error: "Too many options",
        message: "Maximum 10 options allowed per poll",
      })
    }

    // Create poll with options
    const poll = await prisma.poll.create({
      data: {
        question,
        isPublished,
        userId,
        options: {
          create: options.map((option) => ({
            text: option.trim(),
          })),
        },
      },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (isPublished && req.io && req.io.broadcastNewPoll) {
      req.io.broadcastNewPoll(poll)
    }

    res.status(201).json({
      message: "Poll created successfully",
      poll,
    })
  } catch (error) {
    next(error)
  }
}

const getAllPolls = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, published } = req.query
    const skip = (page - 1) * limit

    const where = {}
    if (published !== undefined) {
      where.isPublished = published === "true"
    }

    const [polls, total] = await Promise.all([
      prisma.poll.findMany({
        where,
        skip: Number.parseInt(skip),
        take: Number.parseInt(limit),
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          options: {
            select: {
              id: true,
              text: true,
              _count: {
                select: {
                  votes: true,
                },
              },
            },
          },
          _count: {
            select: {
              options: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.poll.count({ where }),
    ])

    res.json({
      polls,
      pagination: {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    next(error)
  }
}

const getPollById = async (req, res, next) => {
  try {
    const { id } = req.params

    const poll = await prisma.poll.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        options: {
          select: {
            id: true,
            text: true,
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
      },
    })

    if (!poll) {
      return res.status(404).json({
        error: "Poll not found",
        message: "The requested poll does not exist",
      })
    }

    // Calculate total votes
    const totalVotes = poll.options.reduce((sum, option) => sum + option._count.votes, 0)

    // Add percentage to each option
    const pollWithPercentages = {
      ...poll,
      options: poll.options.map((option) => ({
        ...option,
        votes: option._count.votes,
        percentage: totalVotes > 0 ? Math.round((option._count.votes / totalVotes) * 100) : 0,
      })),
      totalVotes,
    }

    res.json({
      poll: pollWithPercentages,
    })
  } catch (error) {
    next(error)
  }
}

const updatePoll = async (req, res, next) => {
  try {
    const { id } = req.params
    const { question, isPublished } = req.body
    const userId = req.user.id

    // Check if poll exists and user owns it
    const existingPoll = await prisma.poll.findUnique({
      where: { id },
    })

    if (!existingPoll) {
      return res.status(404).json({
        error: "Poll not found",
        message: "The requested poll does not exist",
      })
    }

    if (existingPoll.userId !== userId) {
      return res.status(403).json({
        error: "Access denied",
        message: "You can only update your own polls",
      })
    }

    const updateData = {}
    if (question !== undefined) updateData.question = question
    if (isPublished !== undefined) updateData.isPublished = isPublished

    const poll = await prisma.poll.update({
      where: { id },
      data: updateData,
      include: {
        options: {
          select: {
            id: true,
            text: true,
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (req.io && req.io.broadcastPollUpdate) {
      const totalVotes = poll.options.reduce((sum, option) => sum + option._count.votes, 0)
      const pollWithPercentages = {
        ...poll,
        options: poll.options.map((option) => ({
          ...option,
          votes: option._count.votes,
          percentage: totalVotes > 0 ? Math.round((option._count.votes / totalVotes) * 100) : 0,
        })),
        totalVotes,
      }
      req.io.broadcastPollUpdate(id, pollWithPercentages)
    }

    res.json({
      message: "Poll updated successfully",
      poll,
    })
  } catch (error) {
    next(error)
  }
}

const deletePoll = async (req, res, next) => {
  try {
    const { id } = req.params
    const userId = req.user.id

    // Check if poll exists and user owns it
    const existingPoll = await prisma.poll.findUnique({
      where: { id },
    })

    if (!existingPoll) {
      return res.status(404).json({
        error: "Poll not found",
        message: "The requested poll does not exist",
      })
    }

    if (existingPoll.userId !== userId) {
      return res.status(403).json({
        error: "Access denied",
        message: "You can only delete your own polls",
      })
    }

    await prisma.poll.delete({
      where: { id },
    })

    if (req.io && req.io.broadcastPollDeleted) {
      req.io.broadcastPollDeleted(id)
    }

    res.json({
      message: "Poll deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}

module.exports = {
  createPoll,
  getAllPolls,
  getPollById,
  updatePoll,
  deletePoll,
}
