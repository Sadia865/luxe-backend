import orderModel   from '../models/orderModel.js'
import userModel    from '../models/userModel.js'
import Stripe       from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

const DELIVERY_FEE     = 10
const FREE_SHIP_AMOUNT = 99

// ── Place order (Cash on Delivery) ────────────────────────
const placeOrder = async (req, res) => {
  try {
    const { address, items, amount } = req.body

    if (!address || !items || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Address, items and amount are required',
      })
    }

    const orderData = {
      userId:        req.userId,
      items,
      address,
      amount,
      paymentMethod: 'COD',
      payment:       false,
      date:          Date.now(),
    }

    const newOrder = new orderModel(orderData)
    await newOrder.save()

    // Clear user's cart
    await userModel.findByIdAndUpdate(req.userId, { cartData: {} })

    res.json({
      success: true,
      message: 'Order placed successfully',
      orderId: newOrder._id,
    })
  } catch (error) {
    console.error('Place order error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Place order (Stripe) ──────────────────────────────────
const placeOrderStripe = async (req, res) => {
  try {
    const { address, items, amount } = req.body
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'

    if (!address || !items || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Address, items and amount are required',
      })
    }

    const orderData = {
      userId:        req.userId,
      items,
      address,
      amount,
      paymentMethod: 'Stripe',
      payment:       false,
      date:          Date.now(),
    }

    const newOrder = new orderModel(orderData)
    await newOrder.save()

    // Build Stripe line items
    const line_items = items.map((item) => {
      const imageUrl = item.image?.[0]
      const validImage = imageUrl && imageUrl.startsWith('http') ? [imageUrl] : []

      return {
        price_data: {
          currency:     'usd',
          product_data: {
            name:   item.name,
            images: validImage, // ✅ only valid http URLs passed to Stripe
          },
          unit_amount: Math.round(item.price * 100), // cents
        },
        quantity: item.quantity,
      }
    })

    // Add delivery fee if applicable
    if (amount < FREE_SHIP_AMOUNT) {
      line_items.push({
        price_data: {
          currency:     'usd',
          product_data: { name: 'Delivery Fee' },
          unit_amount:  DELIVERY_FEE * 100,
        },
        quantity: 1,
      })
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      success_url: `${frontendUrl}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url:  `${frontendUrl}/verify?success=false&orderId=${newOrder._id}`,
      line_items,
      mode: 'payment',
    })

    res.json({ success: true, session_url: session.url })
  } catch (error) {
    console.error('Stripe order error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Verify Stripe payment ─────────────────────────────────
const verifyStripe = async (req, res) => {
  try {
    const { orderId, success } = req.body

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' })
    }

    if (success === 'true') {
      await orderModel.findByIdAndUpdate(orderId, { payment: true })
      await userModel.findByIdAndUpdate(req.userId, { cartData: {} })
      res.json({ success: true, message: 'Payment verified' })
    } else {
      await orderModel.findByIdAndDelete(orderId)
      res.json({ success: false, message: 'Payment cancelled' })
    }
  } catch (error) {
    console.error('Verify stripe error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get user orders ───────────────────────────────────────
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find({ userId: req.userId })
      .sort({ createdAt: -1 })

    res.json({ success: true, orders })
  } catch (error) {
    console.error('User orders error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

export { placeOrder, placeOrderStripe, verifyStripe, userOrders }