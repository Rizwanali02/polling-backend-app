const validatePollCreation = (req, res, next) => {
  const { question, options } = req.body

  if (!question || typeof question !== "string" || question.trim().length === 0) {
    return res.status(400).json({
      error: "Invalid question",
      message: "Question is required and must be a non-empty string",
    })
  }

  if (question.length > 500) {
    return res.status(400).json({
      error: "Question too long",
      message: "Question must be 500 characters or less",
    })
  }

  if (!options || !Array.isArray(options)) {
    return res.status(400).json({
      error: "Invalid options",
      message: "Options must be an array",
    })
  }

  if (options.length < 2) {
    return res.status(400).json({
      error: "Insufficient options",
      message: "At least 2 options are required",
    })
  }

  if (options.length > 10) {
    return res.status(400).json({
      error: "Too many options",
      message: "Maximum 10 options allowed",
    })
  }

  // Validate each option
  for (let i = 0; i < options.length; i++) {
    const option = options[i]

    if (!option || typeof option !== "string" || option.trim().length === 0) {
      return res.status(400).json({
        error: "Invalid option",
        message: `Option ${i + 1} must be a non-empty string`,
      })
    }

    if (option.length > 200) {
      return res.status(400).json({
        error: "Option too long",
        message: `Option ${i + 1} must be 200 characters or less`,
      })
    }
  }

  // Check for duplicate options
  const uniqueOptions = [...new Set(options.map((opt) => opt.trim().toLowerCase()))]
  if (uniqueOptions.length !== options.length) {
    return res.status(400).json({
      error: "Duplicate options",
      message: "All options must be unique",
    })
  }

  next()
}

const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return res.status(400).json({
      error: "Invalid name",
      message: "Name is required and must be a non-empty string",
    })
  }

  if (name.length > 100) {
    return res.status(400).json({
      error: "Name too long",
      message: "Name must be 100 characters or less",
    })
  }

  if (!email || typeof email !== "string") {
    return res.status(400).json({
      error: "Invalid email",
      message: "Email is required",
    })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: "Invalid email format",
      message: "Please provide a valid email address",
    })
  }

  if (!password || typeof password !== "string") {
    return res.status(400).json({
      error: "Invalid password",
      message: "Password is required",
    })
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: "Password too short",
      message: "Password must be at least 6 characters long",
    })
  }

  if (password.length > 128) {
    return res.status(400).json({
      error: "Password too long",
      message: "Password must be 128 characters or less",
    })
  }

  next()
}

const validateLogin = (req, res, next) => {
  const { email, password } = req.body

  if (!email || typeof email !== "string") {
    return res.status(400).json({
      error: "Invalid email",
      message: "Email is required",
    })
  }

  if (!password || typeof password !== "string") {
    return res.status(400).json({
      error: "Invalid password",
      message: "Password is required",
    })
  }

  next()
}

const validateVote = (req, res, next) => {
  const { pollOptionId } = req.body

  if (!pollOptionId || typeof pollOptionId !== "string") {
    return res.status(400).json({
      error: "Invalid poll option",
      message: "Poll option ID is required",
    })
  }

  next()
}

module.exports = {
  validatePollCreation,
  validateRegistration,
  validateLogin,
  validateVote,
}
