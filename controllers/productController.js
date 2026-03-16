import productModel from '../models/productModel.js'

// ── Get all products ──────────────────────────────────────
const listProducts = async (req, res) => {
  try {
    const products = await productModel.find({})
    res.json({ success: true, products })
  } catch (error) {
    console.error('List products error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── Get single product ────────────────────────────────────
const getProduct = async (req, res) => {
  try {
    const { productId } = req.params
    const product = await productModel.findById(productId)
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' })
    }
    res.json({ success: true, product })
  } catch (error) {
    console.error('Get product error:', error.message)
    res.status(500).json({ success: false, message: error.message })
  }
}

export { listProducts, getProduct }