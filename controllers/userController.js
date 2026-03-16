import userModel from '../models/userModel.js'
import bcrypt    from 'bcrypt'
import jwt       from 'jsonwebtoken'
import validator from 'validator'

// ── Generate JWT token ────────────────────────────────────
const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

// ── Register ──────────────────────────────────────────────
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all fields',
      })
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address',
      })
    }
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      })
    }

    // Check if email already exists
    const exists = await userModel.findOne({ email: email.toLowerCase() })
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      })
    }

    // Hash password
    const salt     = await bcrypt.genSalt(10)
    const hashed   = await bcrypt.hash(password, salt)

    // Create user
    const newUser  = new userModel({
      name:     name.trim(),
      email:    email.toLowerCase().trim(),
      password: hashed,
    })
    const user = await newUser.save()

    const token = createToken(user._id)

    res.status(201).json({
      success: true,
      token,
      name: user.name,
      message: 'Account created successfully',
    })
  } catch (error) {
    console.error('Register error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Login ─────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email and password',
      })
    }

    // Find user
    const user = await userModel.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address',
      })
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Please try again.',
      })
    }

    const token = createToken(user._id)

    res.json({
      success: true,
      token,
      name: user.name,
      message: 'Logged in successfully',
    })
  } catch (error) {
    console.error('Login error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

export { registerUser, loginUser }