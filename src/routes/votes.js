const express = require("express")
const { castVote, getUserVotes } = require("../controllers/voteController")
const { authenticateToken } = require("../middleware/auth")
const { validateVote } = require("../middleware/validation")

const router = express.Router()

// All vote routes require authentication
router.post("/", authenticateToken, validateVote, castVote)
router.get("/my-votes", authenticateToken, getUserVotes)

module.exports = router
