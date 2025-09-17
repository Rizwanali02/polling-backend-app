const express = require("express")
const { register, login, getProfile } = require("../controllers/authController")
const { authenticateToken } = require("../middleware/auth")
const { validateRegistration, validateLogin } = require("../middleware/validation")

const router = express.Router()

// Public routes
router.post("/register", validateRegistration, register)
router.post("/login", validateLogin, login)

// Protected routes
router.get("/profile", authenticateToken, getProfile)

module.exports = router
