import jwt from 'jsonwebtoken'

const authUser = async (req, res, next) => {
  try {
    const { token } = req.headers

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorised. Please sign in.',
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId = decoded.id
    next()
  } catch (error) {
    console.error('Auth middleware error:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please sign in again.',
    })
  }
}

export default authUser