const express = require("express")
const { getUserById } = require("../controllers/userController")
const { authenticateToken } = require("../middleware/auth")

const router = express.Router()

// Get user by ID
router.get("/:id", authenticateToken, getUserById)

module.exports = router
