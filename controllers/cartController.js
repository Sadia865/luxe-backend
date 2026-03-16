import userModel from '../models/userModel.js'

// ── Add item to cart ──────────────────────────────────────
const addToCart = async (req, res) => {
  try {
    const { itemId, size } = req.body

    if (!itemId || !size) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and size are required',
      })
    }

    const userData = await userModel.findById(req.userId)
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    let cartData = userData.cartData || {}

    if (cartData[itemId]) {
      cartData[itemId][size] = (cartData[itemId][size] || 0) + 1
    } else {
      cartData[itemId] = { [size]: 1 }
    }

    await userModel.findByIdAndUpdate(req.userId, { cartData })

    res.json({ success: true, message: 'Item added to cart' })
  } catch (error) {
    console.error('Add to cart error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Update cart item quantity ─────────────────────────────
const updateCart = async (req, res) => {
  try {
    const { itemId, size, quantity } = req.body

    if (!itemId || !size || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Item ID, size, and quantity are required',
      })
    }

    const userData = await userModel.findById(req.userId)
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    let cartData = userData.cartData || {}

    if (quantity <= 0) {
      // Remove item
      if (cartData[itemId]) {
        delete cartData[itemId][size]
        if (Object.keys(cartData[itemId]).length === 0) {
          delete cartData[itemId]
        }
      }
    } else {
      if (!cartData[itemId]) cartData[itemId] = {}
      cartData[itemId][size] = quantity
    }

    await userModel.findByIdAndUpdate(req.userId, { cartData })

    res.json({ success: true, message: 'Cart updated' })
  } catch (error) {
    console.error('Update cart error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get user cart ─────────────────────────────────────────
const getCart = async (req, res) => {
  try {
    const userData = await userModel.findById(req.userId)
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    res.json({
      success: true,
      cartData: userData.cartData || {},
    })
  } catch (error) {
    console.error('Get cart error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

export { addToCart, updateCart, getCart }