const prisma = require("../lib/prisma")

const castVote = async (req, res, next) => {
  try {
    const { pollOptionId } = req.body
    const userId = req.user.id

    if (!pollOptionId) {
      return res.status(400).json({
        error: "Missing poll option",
        message: "Poll option ID is required",
      })
    }

    // Check if poll option exists
    const pollOption = await prisma.pollOption.findUnique({
      where: { id: pollOptionId },
      include: {
        poll: {
          select: {
            id: true,
            question: true,
            isPublished: true,
          },
        },
      },
    })

    if (!pollOption) {
      return res.status(404).json({
        error: "Poll option not found",
        message: "The selected poll option does not exist",
      })
    }

    if (!pollOption.poll.isPublished) {
      return res.status(400).json({
        error: "Poll not published",
        message: "You can only vote on published polls",
      })
    }

    // Check if user has already voted for any option in this poll
    const existingVote = await prisma.vote.findFirst({
      where: {
        userId,
        pollOption: {
          pollId: pollOption.poll.id,
        },
      },
    })

    if (existingVote) {
      return res.status(400).json({
        error: "Already voted",
        message: "You have already voted in this poll",
      })
    }

    // Cast the vote
    const vote = await prisma.vote.create({
      data: {
        userId,
        pollOptionId,
      },
      include: {
        pollOption: {
          include: {
            poll: {
              select: {
                id: true,
                question: true,
              },
            },
          },
        },
      },
    })

    // Get updated poll results for real-time update
    const updatedPoll = await prisma.poll.findUnique({
      where: { id: pollOption.poll.id },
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
      },
    })

    // Calculate total votes and percentages
    const totalVotes = updatedPoll.options.reduce((sum, option) => sum + option._count.votes, 0)
    const pollResults = {
      ...updatedPoll,
      options: updatedPoll.options.map((option) => ({
        ...option,
        votes: option._count.votes,
        percentage: totalVotes > 0 ? Math.round((option._count.votes / totalVotes) * 100) : 0,
      })),
      totalVotes,
    }

    // Emit real-time update to all clients in the poll room
    req.io.to(`poll_${pollOption.poll.id}`).emit("pollUpdated", {
      pollId: pollOption.poll.id,
      poll: pollResults,
    })

    res.status(201).json({
      message: "Vote cast successfully",
      vote: {
        id: vote.id,
        pollOptionId: vote.pollOptionId,
        createdAt: vote.createdAt,
      },
      poll: pollResults,
    })
  } catch (error) {
    next(error)
  }
}

const getUserVotes = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { page = 1, limit = 10 } = req.query
    const skip = (page - 1) * limit

    const [votes, total] = await Promise.all([
      prisma.vote.findMany({
        where: { userId },
        skip: Number.parseInt(skip),
        take: Number.parseInt(limit),
        include: {
          pollOption: {
            include: {
              poll: {
                select: {
                  id: true,
                  question: true,
                  createdAt: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.vote.count({ where: { userId } }),
    ])

    res.json({
      votes,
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

module.exports = {
  castVote,
  getUserVotes,
}
