const express = require("express")
const http = require("http")
const socketIo = require("socket.io")
const cors = require("cors")
const cookieParser = require("cookie-parser");

require("dotenv").config()

const authRoutes = require("./routes/auth")
const userRoutes = require("./routes/users")
const pollRoutes = require("./routes/polls")
const voteRoutes = require("./routes/votes")
const errorHandler = require("./middleware/errorHandler")
const socketHandler = require("./socket/socketHandler")

const app = express()
app.use(cookieParser());

const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
})

// Middleware
app.use(cors())
app.use(express.json())

// Make io available to routes
app.use((req, res, next) => {
  req.io = io
  next()
})

// Routes
app.use("/auth", authRoutes)
app.use("/users", userRoutes)
app.use("/polls", pollRoutes)
app.use("/votes", voteRoutes)

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Polling API is running" })
})

// Socket handling
socketHandler(io)

// Error handling middleware
app.use(errorHandler)

const PORT = process.env.PORT || 3011

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📊 Polling API available at http://localhost:${PORT}`)
  console.log(`🔌 WebSocket server ready for real-time updates`)
})
