const jwt = require("jsonwebtoken")
const prisma = require("../lib/prisma")

const socketHandler = (io) => {
  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token

      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { id: true, name: true, email: true },
        })

        if (user) {
          socket.userId = user.id
          socket.user = user
        }
      }

      next()
    } catch (error) {
      // Allow connection even without valid token (for anonymous viewing)
      next()
    }
  })

  io.on("connection", (socket) => {
    const userInfo = socket.user ? `${socket.user.name} (${socket.userId})` : "Anonymous"
    console.log(`🔌 User connected: ${userInfo} - Socket: ${socket.id}`)

    // Join a poll room for real-time updates
    socket.on("joinPoll", async (pollId) => {
      try {
        // Verify poll exists
        const poll = await prisma.poll.findUnique({
          where: { id: pollId },
          select: { id: true, question: true, isPublished: true },
        })

        if (!poll) {
          socket.emit("error", { message: "Poll not found" })
          return
        }

        socket.join(`poll_${pollId}`)
        console.log(`📊 User ${userInfo} joined poll ${pollId}`)

        // Send current poll data to the user
        const pollData = await prisma.poll.findUnique({
          where: { id: pollId },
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

        const totalVotes = pollData.options.reduce((sum, option) => sum + option._count.votes, 0)
        const pollWithPercentages = {
          ...pollData,
          options: pollData.options.map((option) => ({
            ...option,
            votes: option._count.votes,
            percentage: totalVotes > 0 ? Math.round((option._count.votes / totalVotes) * 100) : 0,
          })),
          totalVotes,
        }

        socket.emit("pollData", { poll: pollWithPercentages })

        // Notify others in the room about new viewer
        socket.to(`poll_${pollId}`).emit("viewerJoined", {
          pollId,
          viewerCount: io.sockets.adapter.rooms.get(`poll_${pollId}`)?.size || 0,
        })
      } catch (error) {
        console.error("Error joining poll:", error)
        socket.emit("error", { message: "Failed to join poll" })
      }
    })

    // Leave a poll room
    socket.on("leavePoll", (pollId) => {
      socket.leave(`poll_${pollId}`)
      console.log(`📊 User ${userInfo} left poll ${pollId}`)

      // Notify others about viewer leaving
      socket.to(`poll_${pollId}`).emit("viewerLeft", {
        pollId,
        viewerCount: Math.max(0, (io.sockets.adapter.rooms.get(`poll_${pollId}`)?.size || 1) - 1),
      })
    })

    // Handle real-time poll creation notifications
    socket.on("subscribeToPollUpdates", () => {
      socket.join("poll_updates")
      console.log(`📢 User ${userInfo} subscribed to poll updates`)
    })

    socket.on("unsubscribeFromPollUpdates", () => {
      socket.leave("poll_updates")
      console.log(`📢 User ${userInfo} unsubscribed from poll updates`)
    })

    // Handle typing indicators for poll comments (future feature)
    socket.on("typing", ({ pollId, isTyping }) => {
      if (socket.user) {
        socket.to(`poll_${pollId}`).emit("userTyping", {
          userId: socket.userId,
          userName: socket.user.name,
          isTyping,
        })
      }
    })

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`🔌 User disconnected: ${userInfo} - Socket: ${socket.id}`)
    })

    // Handle connection errors
    socket.on("error", (error) => {
      console.error(`Socket error for user ${userInfo}:`, error)
    })
  })

  // Helper function to broadcast poll creation to subscribers
  const broadcastNewPoll = (poll) => {
    io.to("poll_updates").emit("newPoll", { poll })
  }

  // Helper function to broadcast poll updates
  const broadcastPollUpdate = (pollId, poll) => {
    io.to(`poll_${pollId}`).emit("pollUpdated", { pollId, poll })
  }

  // Helper function to broadcast poll deletion
  const broadcastPollDeleted = (pollId) => {
    io.to(`poll_${pollId}`).emit("pollDeleted", { pollId })
    io.to("poll_updates").emit("pollDeleted", { pollId })
  }

  // Make broadcast functions available to controllers
  io.broadcastNewPoll = broadcastNewPoll
  io.broadcastPollUpdate = broadcastPollUpdate
  io.broadcastPollDeleted = broadcastPollDeleted
}

module.exports = socketHandler
